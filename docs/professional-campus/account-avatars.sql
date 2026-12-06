-- IkasiGune avatar preferences, separate from learning history and HitzBira credentials.
-- Access only through an authenticated campus session and service-role RPC.
create table ikasigune_accounts_private.account_avatars (
  campus_account_id uuid unique references ikasigune_accounts_private.accounts(id) on delete cascade,
  hitzbira_user_id uuid unique references auth.users(id) on delete cascade,
  avatar_id smallint not null check (avatar_id between 1 and 16),
  constraint ikasigune_avatar_identity check (num_nonnulls(campus_account_id,hitzbira_user_id)=1)
);
alter table ikasigune_accounts_private.account_avatars enable row level security;
alter table ikasigune_accounts_private.account_avatars force row level security;
revoke all on ikasigune_accounts_private.account_avatars from public,anon,authenticated;
grant select,insert,update,delete on ikasigune_accounts_private.account_avatars to service_role;

create function public.ikasigune_account_avatar(p_action text,p_token_hash text,p_avatar_id integer)
returns jsonb language plpgsql security invoker set search_path=pg_catalog as $$
declare
  s record;
  v_avatar integer;
begin
  if p_action is null or p_action not in ('read','write') or
     p_token_hash is null or p_token_hash !~ '^[a-f0-9]{64}$' or
     (p_avatar_id is not null and p_avatar_id not between 1 and 16)
  then return jsonb_build_object('ok',false); end if;

  select sess.account_id,sess.hitzbira_user_id into s
  from ikasigune_accounts_private.sessions sess
  where sess.token_hash=p_token_hash and sess.expires_at>now() and
  (
    (sess.account_id is not null and exists (
      select 1 from ikasigune_accounts_private.accounts a where a.id=sess.account_id
    ))
    or
    (sess.hitzbira_user_id is not null and exists (
      select 1 from public.hb_registered_accounts h
      where h.user_id=sess.hitzbira_user_id and h.username=sess.hitzbira_username
      and h.enabled and h.email=h.username||'@hitzbira.app'
    ))
  );
  if not found then return jsonb_build_object('ok',false); end if;

  if p_action='write' then
    if p_avatar_id is null then
      delete from ikasigune_accounts_private.account_avatars
      where campus_account_id=s.account_id or hitzbira_user_id=s.hitzbira_user_id;
    elsif s.account_id is not null then
      insert into ikasigune_accounts_private.account_avatars(campus_account_id,avatar_id)
      values(s.account_id,p_avatar_id)
      on conflict(campus_account_id) do update set avatar_id=excluded.avatar_id;
    else
      insert into ikasigune_accounts_private.account_avatars(hitzbira_user_id,avatar_id)
      values(s.hitzbira_user_id,p_avatar_id)
      on conflict(hitzbira_user_id) do update set avatar_id=excluded.avatar_id;
    end if;
  end if;
  select a.avatar_id into v_avatar from ikasigune_accounts_private.account_avatars a
  where a.campus_account_id=s.account_id or a.hitzbira_user_id=s.hitzbira_user_id;
  return jsonb_build_object('ok',true,'avatarId',v_avatar);
end $$;
revoke all on function public.ikasigune_account_avatar(text,text,integer) from public,anon,authenticated;
grant execute on function public.ikasigune_account_avatar(text,text,integer) to service_role;
