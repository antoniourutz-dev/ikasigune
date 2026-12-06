-- Verify the candidate under real PostgreSQL grants and RLS.
-- Identity claims come from the disposable bootstrap; this is NOT a live Auth test.
\set ON_ERROR_STOP on
begin;
insert into auth.users(id) values
 ('00000000-0000-0000-0000-000000000001'),
 ('00000000-0000-0000-0000-000000000002'),
 ('00000000-0000-0000-0000-000000000003'),
 ('00000000-0000-0000-0000-000000000004'),
 ('00000000-0000-0000-0000-000000000005'),
 ('00000000-0000-0000-0000-000000000006');
insert into campus_api.pupil(id,alias) values
 ('10000000-0000-0000-0000-000000000001','Test A'),
 ('10000000-0000-0000-0000-000000000002','Test B');
insert into campus_api.membership(actor_id,pupil_id,role,revoked_at) values
 ('00000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','learner',null),
 ('00000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000002','learner',null),
 ('00000000-0000-0000-0000-000000000003','10000000-0000-0000-0000-000000000001','family',null),
 ('00000000-0000-0000-0000-000000000004','10000000-0000-0000-0000-000000000002','teacher',null),
 ('00000000-0000-0000-0000-000000000005','10000000-0000-0000-0000-000000000001','teacher',now());
insert into campus_api.report(pupil_id,subject,revision,source_day,observed,initial,retained,due,long_verified,recurrent,with_trace,evidence_days) values
 ('10000000-0000-0000-0000-000000000001','matematicas',1,current_date,6,4,2,2,1,1,5,4),
 ('10000000-0000-0000-0000-000000000002','matematicas',1,current_date,4,3,2,1,1,1,3,3);

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000001","is_anonymous":false}',true);
do $$
begin
 if (select count(*) from campus_api.pupil)<>1 or (select count(*) from campus_api.membership)<>1 or (select count(*) from campus_api.report)<>1 then raise exception 'learner isolation failed'; end if;
 insert into campus_api.report(pupil_id,subject,revision,source_day,observed,initial,retained,due,long_verified,recurrent,with_trace,evidence_days)
 values('10000000-0000-0000-0000-000000000001','matematicas',2,current_date,7,5,3,2,1,1,6,5);
 begin
  insert into campus_api.report(pupil_id,subject,revision,source_day,observed,initial,retained,due,long_verified,recurrent,with_trace,evidence_days)
  values('10000000-0000-0000-0000-000000000001','matematicas',2,current_date,7,5,3,2,1,1,6,5);
  raise exception 'stale revision accepted';
 exception when serialization_failure or unique_violation then null; end;
 begin
  insert into campus_api.report(pupil_id,subject,revision,source_day,observed,initial,retained,due,long_verified,recurrent,with_trace,evidence_days)
  values('10000000-0000-0000-0000-000000000001','matematicas',9,current_date,7,5,3,2,1,1,6,5);
  raise exception 'revision gap accepted';
 exception when serialization_failure then null; end;
 begin
  insert into campus_api.report(pupil_id,subject,revision,source_day,observed,initial,retained,due,long_verified,recurrent,with_trace,evidence_days)
  values('10000000-0000-0000-0000-000000000002','musica',1,current_date,1,1,0,1,0,0,1,1);
  raise exception 'cross pupil write accepted';
 exception when insufficient_privilege then null; end;
 begin
  insert into campus_api.report(pupil_id,subject,revision,source_day,observed,initial,retained,due,long_verified,recurrent,with_trace,evidence_days)
  values('10000000-0000-0000-0000-000000000001','musica',1,current_date,1,1,1,1,0,0,1,1);
  raise exception 'invalid counters accepted';
 exception when check_violation then null; end;
 begin
  update campus_api.report set observed=99;
  raise exception 'mutable reports accepted';
 exception when insufficient_privilege then null; end;
 begin
  delete from campus_api.report;
  raise exception 'deletion accepted';
 exception when insufficient_privilege then null; end;
 begin
  insert into campus_api.membership(actor_id,pupil_id,role) values('00000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000002','teacher');
  raise exception 'self-assignment accepted';
 exception when insufficient_privilege then null; end;
 begin
  update campus_api.membership set role='teacher';
  raise exception 'membership update accepted';
 exception when insufficient_privilege then null; end;
end $$;

select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000003","is_anonymous":false}',true);
do $$
begin
 if (select count(*) from campus_api.pupil)<>1 or (select count(*) from campus_api.report)<>2 then raise exception 'family read failed'; end if;
 if exists(select 1 from campus_api.report where pupil_id='10000000-0000-0000-0000-000000000002') then raise exception 'family cross pupil read'; end if;
 begin
  insert into campus_api.report(pupil_id,subject,revision,source_day,observed,initial,retained,due,long_verified,recurrent,with_trace,evidence_days)
  values('10000000-0000-0000-0000-000000000001','musica',1,current_date,1,1,0,1,0,0,1,1);
  raise exception 'family write accepted';
 exception when insufficient_privilege then null; end;
end $$;

select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000004","is_anonymous":false}',true);
do $$
begin
 if (select count(*) from campus_api.pupil)<>1 or (select count(*) from campus_api.report)<>1 then raise exception 'teacher read failed'; end if;
 if exists(select 1 from campus_api.report where pupil_id='10000000-0000-0000-0000-000000000001') then raise exception 'teacher cross pupil read'; end if;
 begin
  insert into campus_api.report(pupil_id,subject,revision,source_day,observed,initial,retained,due,long_verified,recurrent,with_trace,evidence_days)
  values('10000000-0000-0000-0000-000000000002','musica',1,current_date,1,1,0,1,0,0,1,1);
  raise exception 'teacher write accepted';
 exception when insufficient_privilege then null; end;
end $$;

select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000005","is_anonymous":false}',true);
do $$ begin if exists(select 1 from campus_api.pupil) or exists(select 1 from campus_api.report) then raise exception 'revoked membership leaked data'; end if; end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000006","is_anonymous":false}',true);
do $$ begin if exists(select 1 from campus_api.pupil) or exists(select 1 from campus_api.report) then raise exception 'unlinked account leaked data'; end if; end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000001","is_anonymous":true}',true);
do $$ begin if exists(select 1 from campus_api.pupil) or exists(select 1 from campus_api.report) then raise exception 'anonymous Auth account leaked data'; end if; end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000001"}',true);
do $$ begin if exists(select 1 from campus_api.report) then raise exception 'missing identity claim leaked data'; end if; end $$;
reset role;
set local role anon;
do $$ begin
 begin perform count(*) from campus_api.report; raise exception 'anon schema grant'; exception when insufficient_privilege then null; end;
end $$;
reset role;
update campus_api.membership set revoked_at=now() where role='family';
update campus_api.pupil set active=false where id='10000000-0000-0000-0000-000000000002';
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000003","is_anonymous":false}',true);
do $$ begin if exists(select 1 from campus_api.report) then raise exception 'revocation not immediate'; end if; end $$;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000004","is_anonymous":false}',true);
do $$ begin if exists(select 1 from campus_api.pupil) or exists(select 1 from campus_api.report) then raise exception 'disabled pupil leaked data'; end if; end $$;
reset role;
rollback;
select 'campus permission contract passed' as result;
