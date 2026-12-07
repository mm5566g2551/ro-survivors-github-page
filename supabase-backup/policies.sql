-- All policies are for role authenticated. uid = (select auth.uid())
create policy profile_read on public.ro_profiles for select to authenticated using (true);
create policy profile_insert on public.ro_profiles for insert to authenticated with check (user_id=(select auth.uid()));
create policy profile_update on public.ro_profiles for update to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));

create policy save_read on public.ro_saves for select to authenticated using (user_id=(select auth.uid()));
create policy save_insert on public.ro_saves for insert to authenticated with check (user_id=(select auth.uid()));
create policy save_update on public.ro_saves for update to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));

create policy friend_read on public.ro_friend_requests for select to authenticated using ((select auth.uid())=sender or (select auth.uid())=recipient);
create policy friend_insert on public.ro_friend_requests for insert to authenticated with check (sender=(select auth.uid()) and not accepted);
create policy friend_accept on public.ro_friend_requests for update to authenticated using (recipient=(select auth.uid())) with check (recipient=(select auth.uid()));
create policy friend_delete on public.ro_friend_requests for delete to authenticated using ((select auth.uid())=sender or (select auth.uid())=recipient);

create policy message_read on public.ro_messages for select to authenticated using (recipient is null or (select auth.uid())=sender or (select auth.uid())=recipient);
create policy message_insert on public.ro_messages for insert to authenticated with check (sender=(select auth.uid()));

create policy party_invite_read on public.ro_party_invites for select to authenticated using ((select auth.uid())=sender or (select auth.uid())=recipient);
create policy party_invite_send on public.ro_party_invites for insert to authenticated with check ((select auth.uid())=sender and status='pending' and created_at>=now()-interval '1 minute' and created_at<=now()+interval '1 minute');
create policy party_invite_reply on public.ro_party_invites for update to authenticated using ((select auth.uid())=recipient and status='pending' and created_at>now()-interval '5 minutes') with check ((select auth.uid())=recipient and status in ('accepted','declined'));
create policy party_member_leave on public.ro_party_invites for update to authenticated using (((select auth.uid())=sender or (select auth.uid())=recipient) and status='accepted') with check (((select auth.uid())=sender or (select auth.uid())=recipient) and status='closed');

create policy room_read on public.ro_party_rooms for select to authenticated using ((select auth.uid())=leader or (select auth.uid())=member);
create policy room_create on public.ro_party_rooms for insert to authenticated with check ((select auth.uid())=leader and state='waiting' and exists(select 1 from public.ro_party_invites i where i.id=ro_party_rooms.invite_id and i.sender=ro_party_rooms.leader and i.recipient=ro_party_rooms.member and i.status='accepted'));
create policy room_reply on public.ro_party_rooms for update to authenticated using (((select auth.uid())=leader or (select auth.uid())=member) and state='waiting' and created_at>now()-interval '2 minutes') with check (((select auth.uid())=member and state='ready') or (((select auth.uid())=leader or (select auth.uid())=member) and state='cancelled'));

create policy inspect_read on public.ro_inspect for select to authenticated using (true);
create policy inspect_insert on public.ro_inspect for insert to authenticated with check (user_id=(select auth.uid()));
create policy inspect_update on public.ro_inspect for update to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));

-- Grants (tables created via SQL get none by default here):
revoke all on public.ro_inspect from anon, authenticated;
grant select, insert, update on public.ro_inspect to authenticated;

create policy gm_read on public.ro_gm for select to authenticated using (true);
revoke all on public.ro_gm from anon, authenticated;
grant select on public.ro_gm to authenticated;
