create index if not exists corporate_applications_job_idx on public.corporate_applications(job_id) where job_id is not null;
create index if not exists corporate_applications_reviewer_idx on public.corporate_applications(reviewed_by) where reviewed_by is not null;
create index if not exists corporate_interviews_application_idx on public.corporate_interviews(application_id, scheduled_for);
create index if not exists corporate_interviews_created_by_idx on public.corporate_interviews(created_by);
create index if not exists corporate_investor_access_approved_by_idx on public.corporate_investor_access(approved_by);
create index if not exists corporate_inquiries_requester_idx on public.corporate_investor_inquiries(requester_id,created_at desc);
