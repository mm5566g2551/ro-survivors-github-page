create or replace function public.ro_login_email(login_name text) returns text
 language sql stable security definer set search_path to ''
as $$ select case when count(*)=1 then min(email) else null end from auth.users where lower(raw_user_meta_data->>'nickname')=lower(login_name) $$;

create or replace function public.private_ro_register_player(account_email text, auth_user uuid) returns boolean
 language sql security definer set search_path to ''
as $$
  insert into private_ro.seats (id, email, user_id)
  select nextval('private_ro.player_seat_id'), u.email, u.id
  from auth.users u
  where u.id = auth_user and u.email = account_email
    and account_email ~ '^[a-z][a-z0-9_]{2,23}@players[.]ro-survivor[.]invalid$'
  on conflict (email) do update set user_id = excluded.user_id
  where private_ro.seats.id > 2 and private_ro.seats.user_id = excluded.user_id
  returning true;
$$;

create or replace function public.private_ro_rpc(op text, seat integer, payload jsonb) returns jsonb
 language plpgsql security definer set search_path to ''
as $function$
declare
 account private_ro.seats%rowtype;
 current_data jsonb := '{}'::jsonb;
 current_rev integer := 0;
 backup_data jsonb;
 backup_id integer;
 updated_data jsonb;
begin
 if op='invite' then
  select * into account from private_ro.seats where invite_hash=payload->>'hash' and user_id is null;
  return case when found then jsonb_build_object('id',account.id,'email',account.email) else 'null'::jsonb end;
 elsif op='identity' then
  return coalesce((select jsonb_build_object('id',a.id,'name',a.email)
   from private_ro.sessions s join private_ro.seats a on a.id=s.uid
   where s.token=payload->>'token' and s.expires>now()),'null'::jsonb);
 elsif op='login' then
  select * into account from private_ro.seats where email=payload->>'email' for update;
  if not found then return 'null'::jsonb; end if;
  if account.user_id is null and account.invite_hash=payload->>'invite'
     and exists(select 1 from auth.users u where u.id=(payload->>'user')::uuid and lower(u.email)=account.email) then
   update private_ro.seats set user_id=(payload->>'user')::uuid, invite_hash=null where id=account.id;
   account.user_id:=(payload->>'user')::uuid;
  end if;
  if account.user_id is distinct from (payload->>'user')::uuid then return 'null'::jsonb; end if;
  delete from private_ro.sessions where expires<=now();
  insert into private_ro.sessions(token,uid,expires) values(payload->>'token',account.id,now()+interval '12 hours');
  return jsonb_build_object('id',account.id,'name',account.email);
 end if;
 select * into account from private_ro.seats where id=seat and user_id is not null for update;
 if not found then return jsonb_build_object('status',401); end if;
 if op='logout' then
  delete from private_ro.sessions where uid=seat and token=payload->>'token';
  return '{}'::jsonb;
 elsif op='revoke' then
  delete from private_ro.sessions where uid=seat;
  return '{}'::jsonb;
 elsif op='gm.get' then
  if seat<>1 then return jsonb_build_object('status',403); end if;
  return coalesce((select data from private_ro.gm where uid=1),'{}'::jsonb);
 elsif op='gm.put' then
  if seat<>1 then return jsonb_build_object('status',403); end if;
  insert into private_ro.gm(uid,data) values(1,payload) on conflict(uid) do update set data=excluded.data;
  return payload;
 elsif op='backups' then
  return coalesce((select jsonb_agg(jsonb_build_object('id',id,'stamp',(extract(epoch from stamp)*1000)::bigint) order by id desc)
   from private_ro.backups where uid=seat),'[]'::jsonb);
 end if;
 select coalesce(s.rev,0),coalesce(s.data,'{}'::jsonb) into current_rev,current_data
 from (select 1) a left join private_ro.saves s on s.uid=seat;
 if op='read' then return jsonb_build_object('rev',current_rev,'save',current_data); end if;
 if op in ('write','restore','import') and current_rev is distinct from (payload->>'rev')::integer then
  return jsonb_build_object('status',409);
 end if;
 if op='restore' then
  select data into backup_data from private_ro.backups where uid=seat and id=(payload->>'id')::integer;
  if not found then return jsonb_build_object('status',404); end if;
 end if;
 if op='import' and current_data<>'{}'::jsonb then return jsonb_build_object('status',409); end if;
 if op in ('backup','restore','import') then
  insert into private_ro.backups(uid,data) values (seat,current_data) returning id into backup_id;
  delete from private_ro.backups b where b.uid=seat and b.id not in
   (select id from private_ro.backups where uid=seat order by id desc limit 30);
  if op='backup' then return jsonb_build_object('id',backup_id); end if;
 end if;
 if op not in ('write','restore','import') then return jsonb_build_object('status',404); end if;
 updated_data:=case when op='restore' then backup_data else payload->'save' end;
 if updated_data is distinct from current_data then
  insert into private_ro.saves(uid,rev,data) values(seat,current_rev+1,updated_data)
   on conflict(uid) do update set rev=excluded.rev,data=excluded.data;
  current_rev:=current_rev+1;
 end if;
 return jsonb_build_object('rev',current_rev,'save',updated_data);
end;
$function$;
