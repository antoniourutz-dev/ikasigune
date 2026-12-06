\set ON_ERROR_STOP on
begin;
-- Fixture is created in the disposable CI database only.
insert into public.hb_registered_accounts(user_id,username,email,enabled) values
 ('10000000-0000-0000-0000-000000000001','ci_hb','ci_hb@hitzbira.app',true),
 ('10000000-0000-0000-0000-000000000002','ci_disabled','ci_disabled@hitzbira.app',false);
do $$ begin
 if has_function_privilege('anon','public.ikasigune_account_hitzbira(text,text,uuid,text,text)','execute') or has_function_privilege('authenticated','public.ikasigune_account_hitzbira(text,text,uuid,text,text)','execute') then raise exception 'bridge RPC exposed';end if;
end $$;
set local role service_role;
do $$
declare uid uuid:='10000000-0000-0000-0000-000000000001'; v jsonb; tok text:=repeat('a',64);
begin
 v:=public.ikasigune_account_hitzbira('lookup','ci_hb',null,null,null);
 if not (v->>'reserved')::boolean then raise exception 'existing username not reserved';end if;
 v:=public.ikasigune_account_hitzbira('lookup','ci_disabled',null,null,null);
 if not (v->>'reserved')::boolean then raise exception 'disabled username not reserved';end if;
 v:=public.ikasigune_account_hitzbira('open','ci_hb','10000000-0000-0000-0000-000000000002',tok,null);
 if (v->>'ok')::boolean then raise exception 'mismatched identity accepted';end if;
 v:=public.ikasigune_account_hitzbira('open','ci_disabled','10000000-0000-0000-0000-000000000002',tok,null);
 if (v->>'ok')::boolean then raise exception 'disabled identity accepted';end if;
 v:=public.ikasigune_account_hitzbira('open','ci_hb',uid,tok,null);
 if not (v->>'ok')::boolean or v->'account'->>'provider'<>'hitzbira' then raise exception 'linked session failed';end if;
 if exists(select 1 from ikasigune_accounts_private.accounts where username='ci_hb') then raise exception 'duplicate campus account';end if;
 v:=public.ikasigune_account_hitzbira('session',null,null,tok,null);
 if (v->'account'->>'id')::uuid is distinct from uid then raise exception 'linked session lookup failed';end if;
 if (public.ikasigune_account_session('session',tok)->>'ok')::boolean then raise exception 'local account confused with linked session';end if;
 perform public.ikasigune_account_session('logout',tok);
 if (public.ikasigune_account_hitzbira('session',null,null,tok,null)->>'ok')::boolean then raise exception 'logout failed';end if;
 v:=public.ikasigune_account_hitzbira('open','ci_hb',uid,tok,null);
 if not (v->>'ok')::boolean then raise exception 'reopen failed';end if;
end $$;
reset role;
update public.hb_registered_accounts set enabled=false where username='ci_hb';
set local role service_role;
do $$ begin
 if (public.ikasigune_account_hitzbira('session',null,null,repeat('a',64),null)->>'ok')::boolean then raise exception 'revoked account accepted';end if;
end $$;
reset role;
rollback;
select 'HitzBira bridge contract passed' as result;
