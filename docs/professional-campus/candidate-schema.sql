-- CANDIDATE ONLY. Not a migration and not deployed.
-- CI: disposable database only. Selected future backend: shared Lexikoa project.
-- Do NOT apply live until the shared-project security and cost gates in README pass.
-- Do not expose schemas, provision accounts, or import real pupil data yet.
-- The provisioning service must be authenticated and verify adult relationships
-- before inserting or revoking a membership. No self-service role assignment.
begin;
create schema campus_api;
revoke all on schema campus_api from public, anon, authenticated;
grant usage on schema campus_api to authenticated, service_role;

create table campus_api.pupil (
 id uuid primary key default gen_random_uuid(),
 alias text not null check (char_length(btrim(alias)) between 1 and 32),
 active boolean not null default true
);
create table campus_api.membership (
 actor_id uuid not null references auth.users(id) on delete cascade,
 pupil_id uuid not null references campus_api.pupil(id) on delete cascade,
 role text not null check(role in ('learner','family','teacher')),
 revoked_at timestamptz,
 primary key(actor_id,pupil_id,role)
);
-- One current/previously provisioned pupil identity per learner account.
-- A family or teacher can be linked to more than one pupil by the trusted service.
create unique index campus_one_learner_identity on campus_api.membership(actor_id)
 where role='learner' and revoked_at is null;
create unique index campus_one_learner_per_pupil on campus_api.membership(pupil_id)
 where role='learner' and revoked_at is null;
create index campus_membership_pupil on campus_api.membership(pupil_id,actor_id) where revoked_at is null;

-- Minimal synchronized pedagogical report, not a backup or raw answer log.
-- Subject reports are independent append-only revision streams.
create table campus_api.report (
 pupil_id uuid not null references campus_api.pupil(id) on delete cascade,
 subject text not null check(subject in ('matematicas','musica','euskara')),
 revision integer not null check(revision between 1 and 10000),
 source_day date not null,
 observed integer not null check(observed between 0 and 10000),
 initial integer not null check(initial between 0 and observed),
 retained integer not null check(retained between 0 and initial),
 due integer not null check(due between 0 and observed),
 long_verified integer not null check(long_verified between 0 and observed),
 recurrent integer not null check(recurrent between 0 and observed),
 with_trace integer not null check(with_trace between 0 and observed),
 evidence_days integer not null check(evidence_days between 0 and 180),
 created_at timestamptz not null default now(),
 check(retained+due<=observed),
 check((with_trace=0 and evidence_days=0) or (with_trace>0 and evidence_days>0)),
 primary key(pupil_id,subject,revision)
);
alter table campus_api.pupil enable row level security;
alter table campus_api.membership enable row level security;
alter table campus_api.report enable row level security;
alter table campus_api.pupil force row level security;
alter table campus_api.membership force row level security;
alter table campus_api.report force row level security;
revoke all on all tables in schema campus_api from public, anon, authenticated;
grant select on campus_api.pupil, campus_api.membership, campus_api.report to authenticated;
grant insert (pupil_id,subject,revision,source_day,observed,initial,retained,due,long_verified,recurrent,with_trace,evidence_days) on campus_api.report to authenticated;
grant select,insert,update,delete on all tables in schema campus_api to service_role;

-- Anonymous Auth sessions and absent claims fail closed. No client-controlled
-- user_metadata or role selector is trusted.
create policy membership_own_active on campus_api.membership for select to authenticated
 using (actor_id=(select auth.uid()) and revoked_at is null
   and (select auth.jwt()->>'is_anonymous')='false');
create policy pupil_linked on campus_api.pupil for select to authenticated
 using (active and exists(select 1 from campus_api.membership m
    where m.pupil_id=pupil.id and m.actor_id=(select auth.uid()) and m.revoked_at is null));
create policy report_linked on campus_api.report for select to authenticated
 using (exists(select 1 from campus_api.pupil p where p.id=report.pupil_id and p.active)
    and exists(select 1 from campus_api.membership m
      where m.pupil_id=report.pupil_id and m.actor_id=(select auth.uid()) and m.revoked_at is null));
create policy report_learner_append on campus_api.report for insert to authenticated
 with check (exists(select 1 from campus_api.pupil p where p.id=report.pupil_id and p.active)
    and exists(select 1 from campus_api.membership m
      where m.pupil_id=report.pupil_id and m.actor_id=(select auth.uid())
        and m.role='learner' and m.revoked_at is null));

-- Non-exposed trigger function, SECURITY INVOKER, fixed search_path. It checks
-- against the rows visible to the caller. The PK also prevents concurrent
-- writers from committing the same revision. There is no client update/delete.
create schema campus_private;
revoke all on schema campus_private from public, anon, authenticated;
create function campus_private.check_report_revision() returns trigger
 language plpgsql security invoker set search_path=pg_catalog
 as $$
 declare last_revision integer;
 begin
   if new.source_day < current_date-180 or new.source_day > current_date+1 then
     raise exception 'source date outside pilot window' using errcode='23514';
   end if;
   select coalesce(max(r.revision),0) into last_revision
     from campus_api.report r where r.pupil_id=new.pupil_id and r.subject=new.subject;
   if new.revision<>last_revision+1 then
     raise exception 'report revision conflict' using errcode='40001';
   end if;
   return new;
 end;
 $$;
revoke all on function campus_private.check_report_revision() from public, anon, authenticated;
create trigger campus_report_revision before insert on campus_api.report
 for each row execute function campus_private.check_report_revision();
commit;
