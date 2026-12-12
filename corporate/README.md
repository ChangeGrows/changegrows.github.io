# ChangeGrows Corporate Portals

Independent corporate operations for ChangeGrows Inc. GitHub Pages serves the static frontend; Supabase provides authentication, database and private file storage. No Base44 runtime dependency.

## Routes
- `/careers/`: public career landing page and published jobs only.
- `/careers/apply/`: applicant authentication, résumé upload, talent-network/application submission, submission statuses and interview details.
- `/investors/`: company and investor relations information.
- `/investors/portal/`: authenticated inquiries and approved private document access.
- `/corporate/admin/`: restricted founder/staff console for hiring, interviews, real job publishing, investor inquiries, document access decisions and PDF storage.

## Database
Project: `changegrows-core-staging` (`jfynoljufsdmkemvzovr`). Applied migrations:
- `corporate_careers_investor_portal_v1`: six `public.corporate_*` tables, a private staff table, RLS, signed-in user ownership, staff authorization and private storage buckets.
- `corporate_public_jobs_read_policy_v2`: distinct anon and authenticated published-job reading policies.
- `corporate_verified_staff_role_endpoint`: authenticated, own-account-only staff-role RPC.

Tables: `corporate_jobs`, `corporate_applications`, `corporate_interviews`, `corporate_investor_inquiries`, `corporate_investor_access`, `corporate_investor_documents`. Access roles are stored only in `corporate_private.staff` (not user-editable metadata).

Storage:
- `corporate-resumes` — private, 5 MB PDFs, authenticated owner-prefixed path uploads, owner/staff reads.
- `corporate-investor-docs` — private, 10 MB PDFs, staff uploads and access restricted to published documents for approved investors.

Each table has row-level security. A public publishable API key is embedded in the browser code; never embed secret/service-role keys.

## Founder/staff access
A confirmed, existing company-authenticated account has the founder role. Additional staff must be assigned by an authorized backend administrator and are not auto-promoted by public signup. Recruiting staff and investor-relations staff have separate permissions.

## Deployment validation
The GitHub Actions workflow `corporate-portals-qa.yml` checks JS syntax, page routing and accidental secret-key references. Validate the Supabase Auth redirect allowlist for the production portal URLs, complete browser email sign-in and upload tests with two separate accounts, and review privacy/retention before onboarding public applicants or sharing confidential materials.

No fictional job openings, compensation, financial statements or investor documents should be seeded. The founder publishes real job postings and explicitly chooses when to release any investor document.
