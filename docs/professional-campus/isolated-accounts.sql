-- Isolated IkasiGune credentials: never create auth.users or issue shared JWTs.
-- Private schema, service-only RPCs; all operations use fixed SQL.
begin;
create schema ikasigune_accounts_private;
revoke all on schema ikasigune_accounts_private from public,anon,authenticated;
grant usage on schema ikasigune_accounts_private to service_role;
create table ikasigune_accounts_private.accounts(
 id uuid primary key default gen_random_uuid(),
 username text not null unique check(username ~ '^[a-z0-9][a-z0-9._-]{2,23}$'),
 email text generated always as (username||'@hitzbira.app') stored,
 salt text not null check(salt ~ '^[0-9a-f]{32}$'),
 verifier text not null check(verifier ~ '^[0-9a-f]{64}$'),
 recovery_hash text not null check(recovery_hash ~ '^[0-9a-f]{64}$'),
 created_at timestamptz not null default now()
);
create table ikasigune_accounts_private.sessions(
 token_hash text primary key check(token_hash ~ '^[0-9a-f]{64}$'),
 account_id uuid not null references ikasigune_accounts_private.accounts(id) on delete cascade,
 expires_at timestamptz not null,
 created_at timestamptz not null default now()
);
create index ikasigune_sessions_account on ikasigune_accounts_private.sessions(account_id,created_at desc);
create index ikasigune_sessions_expiry on ikasigune_accounts_private.sessions(expires_at);
create table ikasigune_accounts_private.throttle(
 bucket text not null,
 slot bigint not null,
 n integer not null check(n between 1 and 1000),
 primary key(bucket,slot)
);
alter table ikasigune_accounts_private.accounts enable row level security;
alter table ikasigune_accounts_private.accounts force row level security;
alter table ikasigune_accounts_private.sessions enable row level security;
alter table ikasigune_accounts_private.sessions force row level security;
alter table ikasigune_accounts_private.throttle enable row level security;
alter table ikasigune_accounts_private.throttle force row level security;
revoke all on all tables in schema ikasigune_accounts_private from public,anon,authenticated;
grant select,insert,update,delete on all tables in schema ikasigune_accounts_private to service_role;

create function ikasigune_accounts_private.take_slot(p_bucket text,p_slot bigint,p_limit integer)
returns boolean language plpgsql security invoker set search_path=pg_catalog as $$
declare v integer;
begin
 insert into ikasigune_accounts_private.throttle as t(bucket,slot,n) values(p_bucket,p_slot,1)
 on conflict(bucket,slot) do update set n=t.n+1 where t.n<p_limit
 returning n into v;
 return v is not null;
end $$;
revoke all on function ikasigune_accounts_private.take_slot(text,bigint,integer) from public,anon,authenticated;
grant execute on function ikasigune_accounts_private.take_slot(text,bigint,integer) to service_role;

-- Rate limit before expensive KDF; nonexistent accounts use dummy salts.
-- Global counters cap registration and password hashing abuse; no IP stored.
create function public.ikasigune_account_prepare(p_action text,p_username text)
returns jsonb language plpgsql security invoker set search_path=pg_catalog as $$
declare
 h bigint:=floor(extract(epoch from clock_timestamp())/3600)::bigint;
 q bigint:=floor(extract(epoch from clock_timestamp())/900)::bigint;
 v_salt text;
begin
 if p_username is null or p_username !~ '^[a-z0-9][a-z0-9._-]{2,23}$'
 or p_action is null or p_action not in ('register','login','recover','delete') then return jsonb_build_object('ok',false); end if;
 -- All rate slots use 15-minute units; old entries are bounded.
 delete from ikasigune_accounts_private.throttle where slot<q-100;
 if p_action='register' then
   if not ikasigune_accounts_private.take_slot('register:global',h*4,20) then return jsonb_build_object('ok',false,'limited',true); end if;
 else
   if not ikasigune_accounts_private.take_slot('password:global',q,160) then return jsonb_build_object('ok',false,'limited',true); end if;
 end if;
 if not ikasigune_accounts_private.take_slot('user:'||p_username,q,8) then return jsonb_build_object('ok',false,'limited',true); end if;
 if p_action in ('login','delete') then
   select salt into v_salt from ikasigune_accounts_private.accounts where username=p_username;
 end if;
 return jsonb_build_object('ok',true,'salt',coalesce(v_salt,encode(extensions.gen_random_bytes(16),'hex')));
end $$;
revoke all on function public.ikasigune_account_prepare(text,text) from public,anon,authenticated;
grant execute on function public.ikasigune_account_prepare(text,text) to service_role;

-- Only the gateway can call finish. It sends a PBKDF2 verifier, not the password.
create function public.ikasigune_account_finish(p_action text,p_username text,p_salt text,p_verifier text,p_token_hash text,p_recovery_hash text,p_recovery_proof text,p_current_hash text)
returns jsonb language plpgsql security invoker set search_path=pg_catalog as $$
declare a ikasigune_accounts_private.accounts%rowtype;
begin
 if p_action is null or p_action not in ('register','login','recover','delete')
 or p_username is null or p_username !~ '^[a-z0-9][a-z0-9._-]{2,23}$'
 or p_salt is null or p_salt !~ '^[0-9a-f]{32}$'
 or p_verifier is null or p_verifier !~ '^[0-9a-f]{64}$' then return jsonb_build_object('ok',false); end if;
 if p_action<>'delete' and (p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$') then return jsonb_build_object('ok',false); end if;
 if p_action in ('register','recover') and (p_recovery_hash is null or p_recovery_hash !~ '^[0-9a-f]{64}$') then return jsonb_build_object('ok',false); end if;
 if p_action='register' then
  -- Limit early pilot to 2000 accounts, serialized only for account creation.
  perform pg_advisory_xact_lock(706416907);
  if (select count(*) from ikasigune_accounts_private.accounts)>=2000 then return jsonb_build_object('ok',false,'limited',true); end if;
  insert into ikasigune_accounts_private.accounts(username,salt,verifier,recovery_hash)
   values(p_username,p_salt,p_verifier,p_recovery_hash)
   on conflict(username) do nothing returning * into a;
  if a.id is null then return jsonb_build_object('ok',false); end if;
 else
  select * into a from ikasigune_accounts_private.accounts where username=p_username for update;
  if a.id is null then return jsonb_build_object('ok',false); end if;
  if p_action='recover' then
   if p_recovery_proof is null or p_recovery_proof<>a.recovery_hash then return jsonb_build_object('ok',false); end if;
   update ikasigune_accounts_private.accounts set salt=p_salt,verifier=p_verifier,recovery_hash=p_recovery_hash where id=a.id;
   delete from ikasigune_accounts_private.sessions where account_id=a.id;
  else
   if a.salt<>p_salt or a.verifier<>p_verifier then return jsonb_build_object('ok',false); end if;
   if p_action='delete' then
    if not exists(select 1 from ikasigune_accounts_private.sessions where account_id=a.id and token_hash=p_current_hash and expires_at>now()) then return jsonb_build_object('ok',false); end if;
    delete from ikasigune_accounts_private.accounts where id=a.id;
    delete from ikasigune_accounts_private.throttle where bucket='user:'||p_username;
    return jsonb_build_object('ok',true);
   end if;
  end if;
 end if;
 delete from ikasigune_accounts_private.sessions where expires_at<=now() or token_hash=p_current_hash;
 -- Keep at most five sessions per account.
 delete from ikasigune_accounts_private.sessions where token_hash in(
  select token_hash from ikasigune_accounts_private.sessions where account_id=a.id order by created_at desc,token_hash offset 4
 );
 insert into ikasigune_accounts_private.sessions(token_hash,account_id,expires_at) values(p_token_hash,a.id,now()+interval '12 hours');
 return jsonb_build_object('ok',true,'account',jsonb_build_object('id',a.id,'username',a.username));
end $$;
revoke all on function public.ikasigune_account_finish(text,text,text,text,text,text,text,text) from public,anon,authenticated;
grant execute on function public.ikasigune_account_finish(text,text,text,text,text,text,text,text) to service_role;

create function public.ikasigune_account_session(p_action text,p_token_hash text)
returns jsonb language plpgsql security invoker set search_path=pg_catalog as $$
declare a record;
begin
 if p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$' then return jsonb_build_object('ok',false); end if;
 if p_action='logout' then
  delete from ikasigune_accounts_private.sessions where token_hash=p_token_hash;
  return jsonb_build_object('ok',true);
 end if;
 if p_action is distinct from 'session' then return jsonb_build_object('ok',false); end if;
 select u.id,u.username into a from ikasigune_accounts_private.sessions s join ikasigune_accounts_private.accounts u on u.id=s.account_id where s.token_hash=p_token_hash and s.expires_at>now();
 if a.id is null then return jsonb_build_object('ok',false); end if;
 return jsonb_build_object('ok',true,'account',jsonb_build_object('id',a.id,'username',a.username));
end $$;
revoke all on function public.ikasigune_account_session(text,text) from public,anon,authenticated;
grant execute on function public.ikasigune_account_session(text,text) to service_role;
commit;
