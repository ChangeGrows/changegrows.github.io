-- ChangeGrows corporate portal migration (applied to core staging)
create or replace function public.corporate_portal_role()
returns text language sql stable security definer set search_path = ''
as $$ select s.role from corporate_private.staff s where s.user_id=(select auth.uid()) limit 1 $$;
revoke all on function public.corporate_portal_role() from public;
grant execute on function public.corporate_portal_role() to authenticated;
create policy staff_read_self on corporate_private.staff for select to authenticated using (user_id=(select auth.uid()));

