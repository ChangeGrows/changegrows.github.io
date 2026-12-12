-- ChangeGrows: public investor intake, private founder review and access audit.
-- Idempotent migration aligned to the corporate core Supabase project.
alter table public.corporate_investor_inquiries alter column requester_id drop not null;
alter table public.corporate_investor_inquiries
 add column if not exists investor_type text,
 add column if not exists reviewed_at timestamptz,
 add column if not exists reviewed_by uuid references auth.users(id),
 add column if not exists meeting_at timestamptz,
 add column if not exists meeting_url text;
alter table public.corporate_investor_inquiries drop constraint if exists corporate_investor_inquiries_status_check;
alter table public.corporate_investor_inquiries add constraint corporate_investor_inquiries_status_check check(status in ('received','reviewing','responded','closed','approved','declined'));
alter table public.corporate_investor_inquiries drop constraint if exists corporate_investor_inquiries_type_check;
alter table public.corporate_investor_inquiries add constraint corporate_investor_inquiries_type_check check(investor_type is null or investor_type in ('angel','venture_capital','institutional','strategic','other'));
create table if not exists public.corporate_investor_internal_notes (
 id uuid primary key default gen_random_uuid(),
 inquiry_id uuid not null references public.corporate_investor_inquiries(id) on delete cascade,
 author_id uuid not null references auth.users(id),
 body text not null check(length(body) between 1 and 3000),
 created_at timestamptz not null default now()
);
create table if not exists public.corporate_investor_audit (
 id uuid primary key default gen_random_uuid(),
 inquiry_id uuid references public.corporate_investor_inquiries(id) on delete set null,
 investor_id uuid references auth.users(id) on delete set null,
 actor_id uuid references auth.users(id) on delete set null,
 event text not null check(length(event) between 3 and 80),
 details jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
alter table public.corporate_investor_internal_notes enable row level security;
alter table public.corporate_investor_audit enable row level security;
revoke all on public.corporate_investor_internal_notes,public.corporate_investor_audit from anon,authenticated;
grant select,insert on public.corporate_investor_internal_notes,public.corporate_investor_audit to authenticated;
drop policy if exists investor_notes_staff_read on public.corporate_investor_internal_notes;
create policy investor_notes_staff_read on public.corporate_investor_internal_notes for select to authenticated using ((select corporate_private.can_manage_investors()));
drop policy if exists investor_notes_staff_insert on public.corporate_investor_internal_notes;
create policy investor_notes_staff_insert on public.corporate_investor_internal_notes for insert to authenticated with check ((select corporate_private.can_manage_investors()) and author_id=(select auth.uid()));
drop policy if exists investor_audit_staff_read on public.corporate_investor_audit;
create policy investor_audit_staff_read on public.corporate_investor_audit for select to authenticated using ((select corporate_private.can_manage_investors()));
drop policy if exists investor_audit_staff_insert on public.corporate_investor_audit;
create policy investor_audit_staff_insert on public.corporate_investor_audit for insert to authenticated with check ((select corporate_private.can_manage_investors()) and actor_id=(select auth.uid()));
-- Anonymous direct table writes are prohibited: public intake is RPC-only.
revoke insert on public.corporate_investor_inquiries from anon,authenticated;
drop policy if exists inquiries_public_submit on public.corporate_investor_inquiries;
create or replace function public.corporate_submit_investor_inquiry(
 p_full_name text,p_email text,p_organization text,p_investor_type text,p_message text,p_website text default ''
) returns boolean language plpgsql security definer set search_path='' as $$
declare normalized_email text:=lower(btrim(p_email)); now_utc timestamptz:=now();
begin
 if coalesce(btrim(p_website),'')<>'' then return true; end if;
 if length(btrim(coalesce(p_full_name,''))) not between 2 and 150
 or length(normalized_email) not between 6 and 320
 or normalized_email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
 or length(btrim(coalesce(p_message,''))) not between 10 and 5000
 or length(coalesce(p_organization,''))>200
 or p_investor_type not in ('angel','venture_capital','institutional','strategic','other')
 then raise exception 'Please check your inquiry details.' using errcode='22023'; end if;
 if (select count(*) from public.corporate_investor_inquiries i
     where lower(i.email)=normalized_email and i.created_at>now_utc-interval '1 hour')>=3
 then raise exception 'Too many inquiries from this address. Please try later.' using errcode='P0001'; end if;
 insert into public.corporate_investor_inquiries
 (requester_id,full_name,organization,email,investment_focus,investor_type,message,status)
 values (null,btrim(p_full_name),nullif(btrim(p_organization),''),normalized_email,null,p_investor_type,btrim(p_message),'received');
 return true;
end $$;
revoke all on function public.corporate_submit_investor_inquiry(text,text,text,text,text,text) from public;
grant execute on function public.corporate_submit_investor_inquiry(text,text,text,text,text,text) to anon,authenticated;
create or replace function public.corporate_claim_investor_inquiries()
returns integer language plpgsql security definer set search_path='' as $$
declare verified_email text; claimed integer;
begin
 if (select auth.uid()) is null then raise exception 'Authentication required.'; end if;
 select lower(email) into verified_email from auth.users
 where id=(select auth.uid()) and email_confirmed_at is not null;
 if verified_email is null then raise exception 'A verified email address is required.'; end if;
 update public.corporate_investor_inquiries i set requester_id=(select auth.uid())
 where i.requester_id is null and lower(i.email)=verified_email;
 get diagnostics claimed=row_count;
 return claimed;
end $$;
revoke all on function public.corporate_claim_investor_inquiries() from public;
grant execute on function public.corporate_claim_investor_inquiries() to authenticated;
create or replace function corporate_private.audit_investor_inquiry() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if old.status is distinct from new.status then
 insert into public.corporate_investor_audit(inquiry_id,investor_id,actor_id,event,details)
 values(new.id,new.requester_id,(select auth.uid()),'inquiry_status_changed',
 jsonb_build_object('from',old.status,'to',new.status));
 end if;
 if old.meeting_at is distinct from new.meeting_at or old.meeting_url is distinct from new.meeting_url then
 insert into public.corporate_investor_audit(inquiry_id,investor_id,actor_id,event)
 values(new.id,new.requester_id,(select auth.uid()),'meeting_updated');
 end if;
 return new;
end $$;
drop trigger if exists audit_investor_inquiry_update on public.corporate_investor_inquiries;
create trigger audit_investor_inquiry_update after update on public.corporate_investor_inquiries
for each row execute function corporate_private.audit_investor_inquiry();
create or replace function corporate_private.audit_investor_access() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 insert into public.corporate_investor_audit(investor_id,actor_id,event)
 values(new.investor_id,(select auth.uid()),
 case when new.revoked_at is null then 'investor_access_approved' else 'investor_access_revoked' end);
 return new;
end $$;
drop trigger if exists audit_investor_access_change on public.corporate_investor_access;
create trigger audit_investor_access_change after insert or update on public.corporate_investor_access
for each row execute function corporate_private.audit_investor_access();
create or replace function public.corporate_record_document_link(p_document_id uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare uid uuid:=(select auth.uid());
begin
 if uid is null or not exists (
 select 1 from public.corporate_investor_access a
 join public.corporate_investor_documents d on d.id=p_document_id
 where a.investor_id=uid and a.revoked_at is null and d.published and d.audience='approved_investors'
 ) then raise exception 'Document access is restricted.' using errcode='42501'; end if;
 insert into public.corporate_investor_audit(investor_id,actor_id,event,details)
 values(uid,uid,'document_link_requested',jsonb_build_object('document_id',p_document_id));
 return true;
end $$;
revoke all on function public.corporate_record_document_link(uuid) from public;
grant execute on function public.corporate_record_document_link(uuid) to authenticated;
create index if not exists corporate_inquiries_inbox_idx on public.corporate_investor_inquiries(created_at desc);