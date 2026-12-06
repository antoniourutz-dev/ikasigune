/** Minimal report projection and optimistic synchronization contract.
 * No accounts, tokens, network or localStorage access here.
 * A future authenticated transport must enforce the database's RLS policies;
 * selecting a UI role is never authorization.
 */
import type { LearningProfile } from './learningProfile';
import type { ActiveSubjectId } from './studentAggregator';
import { evidenceDay } from './learningTrace';
export const REPORT_SUBJECTS=['matematicas','musica','euskara'] as const;
export type ReportPayload={subject:ActiveSubjectId;source_day:string;observed:number;initial:number;retained:number;due:number;long_verified:number;recurrent:number;with_trace:number;evidence_days:number};
export type RemoteReport=ReportPayload&{pupil_id:string;revision:number};
export type ReportTransport={
 latest(pupilId:string,subject:ActiveSubjectId):Promise<RemoteReport|null>;
 append(report:RemoteReport):Promise<'written'|'conflict'>;
};
export type SyncOutcome={status:'unchanged'|'written';revision:number}|{status:'conflict';remoteRevision:number|null};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const keys=['subject','source_day','observed','initial','retained','due','long_verified','recurrent','with_trace','evidence_days'] as const;
function n(x:unknown,max=10000):x is number{return typeof x==='number'&&Number.isInteger(x)&&x>=0&&x<=max;}
export function normalizeReport(raw:unknown):ReportPayload|null{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
 const r=raw as Record<string,unknown>;
 if(!REPORT_SUBJECTS.includes(r.subject as ActiveSubjectId)||!evidenceDay(r.source_day)||!n(r.observed)||!n(r.initial,r.observed)||!n(r.retained,r.initial)||!n(r.due,r.observed)||r.retained+r.due>r.observed||!n(r.long_verified,r.observed)||!n(r.recurrent,r.observed)||!n(r.with_trace,r.observed)||!n(r.evidence_days,180)||(r.with_trace===0)!==(r.evidence_days===0))return null;
 // Whitelist the aggregate fields; never copy an alias, raw response, IDs,
 // recordings, XP, session data or free-form notes into a remote payload.
 return {subject:r.subject as ActiveSubjectId,source_day:r.source_day,observed:r.observed,initial:r.initial,retained:r.retained,due:r.due,long_verified:r.long_verified,recurrent:r.recurrent,with_trace:r.with_trace,evidence_days:r.evidence_days};
}
export function normalizeRemoteReport(raw:unknown):RemoteReport|null{
 const data=normalizeReport(raw);if(!data)return null;
 const r=raw as Record<string,unknown>;
 if(typeof r.pupil_id!=='string'||!uuid.test(r.pupil_id)||!n(r.revision,10000)||r.revision===0)return null;
 return {...data,pupil_id:r.pupil_id,revision:r.revision};
}
export function buildProfessionalReports(profile:LearningProfile):ReportPayload[]{
 return REPORT_SUBJECTS.flatMap(subject=>{
  const s=profile.subjects.find(x=>x.subject===subject);if(!s)return [];
  const evidenceDays=new Set(s.objectives.flatMap(x=>x.checks.map(d=>d.day))).size;
  const r=normalizeReport({subject,source_day:profile.today,observed:s.objectives.length,initial:s.initial,retained:s.retained,due:s.due,long_verified:s.longVerified,recurrent:s.recurrent.length,with_trace:s.withTrace,evidence_days:evidenceDays});
  return r?[r]:[];
 });
}
export function equalReport(a:ReportPayload,b:ReportPayload){return keys.every(k=>a[k]===b[k]);}
/** One subject stream at a time; a stale client must never silently overwrite
 * another device. Retry requires explicit refresh/reconciliation by caller.
 * This synchronizes only report counters, not the tutor's full state.
 */
export async function syncProfessionalReport(transport:ReportTransport,pupilId:string,baseRevision:number,raw:unknown):Promise<SyncOutcome>{
 const payload=normalizeReport(raw);
 if(!payload||!uuid.test(pupilId)||!n(baseRevision,10000))throw Error('Invalid report request');
 const response=await transport.latest(pupilId,payload.subject);
 const remote=response===null?null:normalizeRemoteReport(response);
 if(response!==null&&(!remote||remote.pupil_id!==pupilId||remote.subject!==payload.subject))throw Error('Unexpected report identity');
 const revision=remote?.revision??0;
 if(remote&&equalReport(remote,payload))return {status:'unchanged',revision};
 if(revision!==baseRevision||revision>=10000)return {status:'conflict',remoteRevision:revision};
 const result=await transport.append({...payload,pupil_id:pupilId,revision:revision+1});
 return result==='written'?{status:'written',revision:revision+1}:{status:'conflict',remoteRevision:null};
}
