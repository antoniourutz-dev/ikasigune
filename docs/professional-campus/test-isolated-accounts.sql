\set ON_ERROR_STOP on
begin;
-- Real function/ACL checks with synthetic data; rollback on completion.
do $$
begin
 if has_schema_privilege('anon','ikasigune_accounts_private','usage') or has_schema_privilege('authenticated','ikasigune_accounts_private','usage') then raise exception 'private schema exposed'; end if;
 if exists(select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'ikasigune_account_%' and (has_function_privilege('anon',p.oid,'execute') or has_function_privilege('authenticated',p.oid,'execute'))) then raise exception 'RPC exposed'; end if;
 if exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='ikasigune_accounts_private' and c.relkind='r' and (not c.relrowsecurity or not c.relforcerowsecurity)) then raise exception 'RLS missing'; end if;
end $$;
set local role service_role;
do $$
declare u text:='ci_test_'||substr(replace(gen_random_uuid()::text,'-',''),1,12);
 salt text:=repeat('a',32); verifier text:=repeat('b',64); recovery text:=repeat('c',64);
 tok text:=repeat('d',64); tok2 text:=repeat('e',64); tok3 text:=repeat('f',64);
 v jsonb; uid uuid;
begin
 v:=public.ikasigune_account_prepare('register',u);
 if not (v->>'ok')::boolean or length(v->>'salt')<>32 then raise exception 'prepare failed'; end if;
 v:=public.ikasigune_account_finish('register',u,salt,verifier,tok,recovery,null,null);
 if not (v->>'ok')::boolean then raise exception 'registration failed'; end if;
 uid:=(v->'account'->>'id')::uuid;
 if not exists(select 1 from ikasigune_accounts_private.accounts where id=uid and email=u||'@hitzbira.app') then raise exception 'fixed identifier missing'; end if;
 v:=public.ikasigune_account_finish('register',u,salt,verifier,tok2,recovery,null,null);
 if (v->>'ok')::boolean then raise exception 'duplicate account accepted'; end if;
 v:=public.ikasigune_account_session('session',tok);
 if (v->'account'->>'id')::uuid is distinct from uid then raise exception 'session failed'; end if;
 v:=public.ikasigune_account_prepare('login',u);
 if v->>'salt' is distinct from salt then raise exception 'login salt wrong'; end if;
 v:=public.ikasigune_account_finish('login',u,salt,repeat('0',64),tok2,null,null,null);
 if (v->>'ok')::boolean then raise exception 'wrong password accepted'; end if;
 v:=public.ikasigune_account_finish('login',u,salt,verifier,tok2,null,null,tok);
 if not (v->>'ok')::boolean then raise exception 'login failed'; end if;
 if (public.ikasigune_account_session('session',tok)->>'ok')::boolean then raise exception 'prior session active'; end if;
 v:=public.ikasigune_account_finish('recover',u,repeat('1',32),repeat('2',64),tok3,repeat('3',64),repeat('0',64),null);
 if (v->>'ok')::boolean then raise exception 'wrong recovery accepted'; end if;
 v:=public.ikasigune_account_finish('recover',u,repeat('1',32),repeat('2',64),tok3,repeat('3',64),recovery,null);
 if not (v->>'ok')::boolean then raise exception 'recovery failed'; end if;
 if (public.ikasigune_account_session('session',tok2)->>'ok')::boolean then raise exception 'old session active'; end if;
 v:=public.ikasigune_account_finish('login',u,salt,verifier,tok2,null,null,null);
 if (v->>'ok')::boolean then raise exception 'old credentials accepted'; end if;
 v:=public.ikasigune_account_finish('delete',u,repeat('1',32),repeat('2',64),null,null,null,tok2);
 if (v->>'ok')::boolean then raise exception 'unverified deletion accepted'; end if;
 v:=public.ikasigune_account_session('logout',tok3);
 if not (v->>'ok')::boolean or (public.ikasigune_account_session('session',tok3)->>'ok')::boolean then raise exception 'logout failed'; end if;
 v:=public.ikasigune_account_finish('login',u,repeat('1',32),repeat('2',64),tok2,null,null,null);
 if not (v->>'ok')::boolean then raise exception 'new password rejected'; end if;
 v:=public.ikasigune_account_finish('delete',u,repeat('1',32),repeat('2',64),null,null,null,tok2);
 if not (v->>'ok')::boolean or exists(select 1 from ikasigune_accounts_private.accounts where id=uid) then raise exception 'delete failed'; end if;
 if exists(select 1 from ikasigune_accounts_private.sessions where account_id=uid) then raise exception 'orphan session'; end if;
 for i in 1..8 loop
  v:=public.ikasigune_account_prepare('login',u);
  if not (v->>'ok')::boolean then raise exception 'early throttle'; end if;
 end loop;
 v:=public.ikasigune_account_prepare('login',u);
 if not (v->>'limited')::boolean then raise exception 'throttle failed'; end if;
end $$;
reset role;
set local role authenticated;
do $$ begin
 begin perform public.ikasigune_account_prepare('register','unauthorized');raise exception 'authenticated RPC accessible';exception when insufficient_privilege then null;end;
 begin perform count(*) from ikasigune_accounts_private.accounts;raise exception 'private table accessible';exception when insufficient_privilege then null;end;
end $$;
reset role;
set local role anon;
do $$ begin
 begin perform public.ikasigune_account_session('session',repeat('0',64));raise exception 'anon RPC accessible';exception when insufficient_privilege then null;end;
end $$;
reset role;
rollback;
select 'isolated account contract passed' as result;
