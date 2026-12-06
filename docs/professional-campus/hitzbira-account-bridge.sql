-- Additive IkasiGune bridge for existing, enabled HitzBira identities.
-- No HitzBira account creation, modification, password copying or JWT grants.
begin;
alter table ikasigune_accounts_private.sessions alter column account_id drop not null;
alter table ikasigune_accounts_private.sessions add column hitzbira_user_id uuid;
alter table ikasigune_accounts_private.sessions add column hitzbira_username text;
alter table ikasigune_accounts_private.sessions add constraint ikasigune_session_identity check (
 (account_id is not null and hitzbira_user_id is null and hitzbira_username is null)
 or (account_id is null and hitzbira_user_id is not null and hitzbira_username is not null and hitzbira_username ~ '^[a-z0-9][a-z0-9._-]{2,23}$')
);
create index ikasigune_sessions_hitzbira on ikasigune_accounts_private.sessions(hitzbira_user_id,created_at desc) where hitzbira_user_id is not null;
-- Service-only: the gateway first validates credentials with Auth and
-- verifies the current administrative account state. The browser never
-- supplies the authenticated user id or invokes this RPC.
create function public.ikasigune_account_hitzbira(p_action text,p_username text,p_user_id uuid,p_token_hash text,p_current_hash text)
returns jsonb language plpgsql security invoker set search_path=pg_catalog as $$
declare u record;
begin
 if p_action='lookup' then
  if p_username is null or p_username !~ '^[a-z0-9][a-z0-9._-]{2,23}$' then return jsonb_build_object('ok',false);end if;
  return jsonb_build_object('ok',true,'reserved',exists(
   select 1 from public.hb_registered_accounts h where h.username=p_username or h.email=p_username||'@hitzbira.app'
  ));
 end if;
 if p_token_hash is null or p_token_hash !~ '^[0-9a-f]{64}$' then return jsonb_build_object('ok',false);end if;
 if p_action='session' then
  select h.user_id,h.username into u from ikasigune_accounts_private.sessions s join public.hb_registered_accounts h on h.user_id=s.hitzbira_user_id and h.username=s.hitzbira_username
  where s.token_hash=p_token_hash and s.expires_at>now() and h.enabled and h.email=h.username||'@hitzbira.app';
  if u.user_id is null then return jsonb_build_object('ok',false);end if;
  return jsonb_build_object('ok',true,'account',jsonb_build_object('id',u.user_id,'username',u.username,'provider','hitzbira'));
 end if;
 if p_action is distinct from 'open' or p_user_id is null or p_username is null or p_username !~ '^[a-z0-9][a-z0-9._-]{2,23}$' then return jsonb_build_object('ok',false);end if;
 perform pg_advisory_xact_lock(hashtextextended('ikasigune-hitzbira:'||p_user_id::text,0));
 if not exists(select 1 from public.hb_registered_accounts h where h.user_id=p_user_id and h.enabled and h.username=p_username and h.email=p_username||'@hitzbira.app') then return jsonb_build_object('ok',false);end if;
 delete from ikasigune_accounts_private.sessions where expires_at<=now() or token_hash=p_current_hash;
 delete from ikasigune_accounts_private.sessions where token_hash in(
  select token_hash from ikasigune_accounts_private.sessions where hitzbira_user_id=p_user_id order by created_at desc,token_hash offset 4
 );
 insert into ikasigune_accounts_private.sessions(token_hash,hitzbira_user_id,hitzbira_username,expires_at)
 values(p_token_hash,p_user_id,p_username,now()+interval '12 hours');
 return jsonb_build_object('ok',true,'account',jsonb_build_object('id',p_user_id,'username',p_username,'provider','hitzbira'));
end $$;
revoke all on function public.ikasigune_account_hitzbira(text,text,uuid,text,text) from public,anon,authenticated;
grant execute on function public.ikasigune_account_hitzbira(text,text,uuid,text,text) to service_role;
commit;
