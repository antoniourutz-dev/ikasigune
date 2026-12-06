/** Inactive-by-default Supabase Data API adapter. The caller must supply
 * an access token from an authenticated session and a dedicated campus project.
 * This module performs no sign-in, persistence, uploads or network calls on import.
 */
import { normalizeRemoteReport, type RemoteReport, type ReportTransport } from './professionalReport';
import type { ActiveSubjectId } from './studentAggregator';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fields='pupil_id,subject,revision,source_day,observed,initial,retained,due,long_verified,recurrent,with_trace,evidence_days';
export type ReportApiConfig={projectUrl:string;publishableKey:string;getAccessToken:()=>Promise<string|null>};
export type LinkedPupil={id:string;alias:string};
export type CampusReportApi=ReportTransport&{linkedPupils():Promise<LinkedPupil[]>};
export function createCampusReportApi(config:ReportApiConfig,request:typeof fetch=fetch):CampusReportApi{
 const origin=new URL(config.projectUrl);
 if(origin.protocol!=='https:'||!/^([a-z0-9]+)\.supabase\.co$/.test(origin.hostname)||origin.port||origin.username||origin.password||origin.pathname!=='/'||origin.search||origin.hash||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(config.publishableKey))throw Error('Dedicated project and publishable key required');
 async function send(table:'pupil'|'report',params:URLSearchParams,body?:RemoteReport){
  const token=await config.getAccessToken();
  if(!token||!/^[-\w]+\.[-\w]+\.[-\w]+$/.test(token))throw Error('Authenticated session required');
  const headers:Record<string,string>={apikey:config.publishableKey,Authorization:'Bearer '+token,'Accept-Profile':'campus_api',Accept:'application/json'};
  if(body){headers['Content-Profile']='campus_api';headers['Content-Type']='application/json';headers.Prefer='return=minimal';}
  return request(origin.origin+'/rest/v1/'+table+(params.size?'?'+params.toString():''),{method:body?'POST':'GET',headers,body:body?JSON.stringify(body):undefined,cache:'no-store',credentials:'omit',redirect:'error'});
 }
 return {
  async linkedPupils(){
   const r=await send('pupil',new URLSearchParams({select:'id,alias',order:'alias.asc',limit:'1000'}));if(!r.ok)throw Error('Unable to read assigned pupils');
   const data:unknown=await r.json();if(!Array.isArray(data))throw Error('Invalid pupil response');
   const pupils:LinkedPupil[]=[];
   for(const p of data){if(!p||typeof p.id!=='string'||!uuid.test(p.id)||typeof p.alias!=='string'||!p.alias.trim()||p.alias.length>32)throw Error('Invalid pupil response');pupils.push({id:p.id,alias:p.alias});}
   return pupils;
  },
  async latest(pupilId:string,subject:ActiveSubjectId){
   if(!uuid.test(pupilId)||!['matematicas','musica','euskara'].includes(subject))throw Error('Invalid report request');
   const r=await send('report',new URLSearchParams({select:fields,pupil_id:'eq.'+pupilId,subject:'eq.'+subject,order:'revision.desc',limit:'1'}));
   if(!r.ok)throw Error('Unable to read report');
   const data:unknown=await r.json();if(!Array.isArray(data)||data.length>1)throw Error('Invalid report response');
   if(!data.length)return null;
   const report=normalizeRemoteReport(data[0]);if(!report||report.pupil_id!==pupilId||report.subject!==subject)throw Error('Unexpected report identity');
   return report;
  },
  async append(raw:RemoteReport){
   const report=normalizeRemoteReport(raw);if(!report)throw Error('Invalid report');
   const r=await send('report',new URLSearchParams(),report);
   if(r.ok)return 'written';
   // PostgREST maps unique constraints to 409; a serialization error can have
   // another HTTP status, so use the SQLSTATE rather than retrying the write.
   let code='';try{const e=await r.json();if(typeof e?.code==='string')code=e.code;}catch{/* no details exposed */}
   if(code==='23505'||code==='40001')return 'conflict';
   throw Error('Unable to append report');
  }
 };
}
