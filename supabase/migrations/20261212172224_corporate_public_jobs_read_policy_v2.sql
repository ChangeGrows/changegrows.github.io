-- ChangeGrows corporate portal migration (applied to core staging)
drop policy if exists jobs_read on public.corporate_jobs; create policy jobs_public_read on public.corporate_jobs for select to anon using (published); create policy jobs_authenticated_read on public.corporate_jobs for select to authenticated using (published or (select corporate_private.can_manage_careers()));
