-- ChangeGrows corporate portal migration (applied to core staging)
create schema if not exists corporate_private;
revoke all on schema corporate_private from public, anon, authenticated;
create table corporate_private.staff (
 user_id uuid primary key references auth.users(id) on delete cascade,
 role text not null check (role in ('founder','recruiter','investor_relations')),
 created_at timestamptz not null default now()
);
alter table corporate_private.staff enable row level security;
create or replace function corporate_private.can_manage_careers()
returns boolean language sql stable security definer set search_path = ''
as $$select exists(select 1 from corporate_private.staff s where s.user_id = (select auth.uid()) and s.role in ('founder','recruiter'))$$;
create or replace function corporate_private.can_manage_investors()
returns boolean language sql stable security definer set search_path = ''
as $$select exists(select 1 from corporate_private.staff s where s.user_id = (select auth.uid()) and s.role in ('founder','investor_relations'))$$;
revoke all on function corporate_private.can_manage_careers() from public;
revoke all on function corporate_private.can_manage_investors() from public;
grant usage on schema corporate_private to authenticated;
grant execute on function corporate_private.can_manage_careers() to authenticated;
grant execute on function corporate_private.can_manage_investors() to authenticated;

create table public.corporate_jobs (
 id uuid primary key default gen_random_uuid(),
 title text not null check(length(title) between 4 and 140),
 department text not null,
 location text not null,
 employment_type text not null check (employment_type in ('full_time','part_time','internship','contract')),
 compensation text not null,
 description text not null,
 qualifications text not null,
 published boolean not null default false,
 created_at timestamptz not null default now()
);
create table public.corporate_applications (
 id uuid primary key default gen_random_uuid(),
 applicant_id uuid not null references auth.users(id) on delete cascade,
 job_id uuid references public.corporate_jobs(id) on delete restrict,
 full_name text not null check (length(full_name) between 2 and 150),
 email text not null check (length(email) between 3 and 320),
 department text,
 portfolio_url text,
 cover_note text check (length(cover_note) <= 5000),
 resume_path text not null,
 status text not null default 'submitted' check (status in ('submitted','in_review','shortlisted','interview','declined','offer')),
 submitted_at timestamptz not null default now(),
 reviewed_at timestamptz,
 reviewed_by uuid references auth.users(id),
 constraint resume_owned check (split_part(resume_path,'/',1) = applicant_id::text)
);
create index corporate_applications_user_idx on public.corporate_applications(applicant_id,submitted_at desc);
create index corporate_applications_status_idx on public.corporate_applications(status,submitted_at desc);
create table public.corporate_investor_inquiries (
 id uuid primary key default gen_random_uuid(),
 requester_id uuid not null references auth.users(id) on delete cascade,
 full_name text not null check(length(full_name) between 2 and 150),
 organization text,
 email text not null,
 investment_focus text,
 message text not null check(length(message) between 10 and 5000),
 status text not null default 'received' check (status in ('received','reviewing','responded','closed')),
 created_at timestamptz not null default now()
);
create table public.corporate_investor_access (
 investor_id uuid primary key references auth.users(id) on delete cascade,
 approved_by uuid not null references auth.users(id),
 approved_at timestamptz not null default now(),
 revoked_at timestamptz
);
create table public.corporate_investor_documents (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 storage_path text not null unique,
 published boolean not null default false,
 audience text not null default 'internal' check (audience in ('internal','approved_investors')),
 created_at timestamptz not null default now()
);
create table public.corporate_interviews (
 id uuid primary key default gen_random_uuid(),
 application_id uuid not null references public.corporate_applications(id) on delete cascade,
 scheduled_for timestamptz not null,
 meeting_url text,
 note text,
 created_by uuid not null references auth.users(id),
 created_at timestamptz not null default now()
);
alter table public.corporate_jobs enable row level security;
alter table public.corporate_applications enable row level security;
alter table public.corporate_investor_inquiries enable row level security;
alter table public.corporate_investor_access enable row level security;
alter table public.corporate_investor_documents enable row level security;
alter table public.corporate_interviews enable row level security;
create policy jobs_read on public.corporate_jobs for select to anon,authenticated using (published or (select corporate_private.can_manage_careers()));
create policy jobs_staff_insert on public.corporate_jobs for insert to authenticated with check ((select corporate_private.can_manage_careers()));
create policy jobs_staff_update on public.corporate_jobs for update to authenticated using ((select corporate_private.can_manage_careers())) with check ((select corporate_private.can_manage_careers()));
create policy jobs_staff_delete on public.corporate_jobs for delete to authenticated using ((select corporate_private.can_manage_careers()));
create policy applications_read on public.corporate_applications for select to authenticated using (applicant_id=(select auth.uid()) or (select corporate_private.can_manage_careers()));
create policy applications_submit on public.corporate_applications for insert to authenticated with check (applicant_id=(select auth.uid()) and status='submitted' and reviewed_by is null and reviewed_at is null and (job_id is null or exists(select 1 from public.corporate_jobs j where j.id=job_id and j.published)));
create policy applications_staff_update on public.corporate_applications for update to authenticated using ((select corporate_private.can_manage_careers())) with check ((select corporate_private.can_manage_careers()));
create policy inquiries_read on public.corporate_investor_inquiries for select to authenticated using (requester_id=(select auth.uid()) or (select corporate_private.can_manage_investors()));
create policy inquiries_submit on public.corporate_investor_inquiries for insert to authenticated with check (requester_id=(select auth.uid()) and status='received');
create policy inquiries_staff_update on public.corporate_investor_inquiries for update to authenticated using ((select corporate_private.can_manage_investors())) with check ((select corporate_private.can_manage_investors()));
create policy access_read on public.corporate_investor_access for select to authenticated using (investor_id=(select auth.uid()) or (select corporate_private.can_manage_investors()));
create policy access_staff_insert on public.corporate_investor_access for insert to authenticated with check ((select corporate_private.can_manage_investors()) and approved_by=(select auth.uid()));
create policy access_staff_update on public.corporate_investor_access for update to authenticated using ((select corporate_private.can_manage_investors())) with check ((select corporate_private.can_manage_investors()));
create policy documents_read on public.corporate_investor_documents for select to authenticated using ((select corporate_private.can_manage_investors()) or (published and audience='approved_investors' and exists(select 1 from public.corporate_investor_access a where a.investor_id=(select auth.uid()) and a.revoked_at is null)));
create policy documents_staff_insert on public.corporate_investor_documents for insert to authenticated with check ((select corporate_private.can_manage_investors()));
create policy documents_staff_update on public.corporate_investor_documents for update to authenticated using ((select corporate_private.can_manage_investors())) with check ((select corporate_private.can_manage_investors()));
create policy documents_staff_delete on public.corporate_investor_documents for delete to authenticated using ((select corporate_private.can_manage_investors()));
create policy interviews_read on public.corporate_interviews for select to authenticated using ((select corporate_private.can_manage_careers()) or exists(select 1 from public.corporate_applications a where a.id=application_id and a.applicant_id=(select auth.uid())));
create policy interviews_staff_insert on public.corporate_interviews for insert to authenticated with check ((select corporate_private.can_manage_careers()) and created_by=(select auth.uid()));
create policy interviews_staff_update on public.corporate_interviews for update to authenticated using ((select corporate_private.can_manage_careers())) with check ((select corporate_private.can_manage_careers()));
grant select on public.corporate_jobs to anon;
grant select,insert,update,delete on public.corporate_jobs to authenticated;
grant select,insert,update on public.corporate_applications, public.corporate_investor_inquiries, public.corporate_investor_access, public.corporate_interviews to authenticated;
grant select,insert,update,delete on public.corporate_investor_documents to authenticated;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('corporate-resumes','corporate-resumes',false,5242880,array['application/pdf']),
       ('corporate-investor-docs','corporate-investor-docs',false,10485760,array['application/pdf'])
on conflict (id) do nothing;
create policy corporate_resume_upload on storage.objects for insert to authenticated with check (bucket_id='corporate-resumes' and split_part(name,'/',1)=(select auth.uid())::text and lower(right(name,4))='.pdf');
create policy corporate_resume_read on storage.objects for select to authenticated using (bucket_id='corporate-resumes' and (split_part(name,'/',1)=(select auth.uid())::text or (select corporate_private.can_manage_careers())));
create policy corporate_investor_doc_read on storage.objects for select to authenticated using (bucket_id='corporate-investor-docs' and ((select corporate_private.can_manage_investors()) or (exists (select 1 from public.corporate_investor_access a where a.investor_id=(select auth.uid()) and a.revoked_at is null) and exists (select 1 from public.corporate_investor_documents d where d.storage_path=storage.objects.name and d.published and d.audience='approved_investors'))));
create policy corporate_investor_doc_upload on storage.objects for insert to authenticated with check (bucket_id='corporate-investor-docs' and (select corporate_private.can_manage_investors()));
create policy corporate_investor_doc_update on storage.objects for update to authenticated using (bucket_id='corporate-investor-docs' and (select corporate_private.can_manage_investors())) with check (bucket_id='corporate-investor-docs' and (select corporate_private.can_manage_investors()));
create policy corporate_investor_doc_delete on storage.objects for delete to authenticated using (bucket_id='corporate-investor-docs' and (select corporate_private.can_manage_investors()));
