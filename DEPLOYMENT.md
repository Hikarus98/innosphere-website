# InnoSphere production backend and authentication

Vercel deploys the React/Vite frontend and serverless API from `frontend/` on the `main` branch. Production uses the existing Supabase project; SQLite and local uploads remain development-only.

## Configuration
1. Apply `supabase/migrations/20261219_innosphere_cloud_backend.sql`, `supabase/migrations/20261220_innosphere_admin_auth.sql`, `supabase/migrations/20261221_innosphere_redesign_v2.sql`, `supabase/migrations/20261221_innosphere_premium_remodel.sql`, and `supabase/migrations/20261231_student_email_password_auth.sql` to the existing Supabase project. They are additive and preserve all existing membership, research, admin, faculty, and verified student records.
2. Keep `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` as **server-only secrets** in Vercel. Never put them in Git, client JavaScript, or `VITE_*` variables. Keep `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` configured for client-side Supabase Auth sessions.
3. Keep global email confirmation ON; the server-only student registration path explicitly auto-confirms new students for password login but records their identity as unverified. Do not turn off global email confirmation. Under Supabase **Authentication > Hooks**, enable the **Before User Created** hook pointing to the Postgres function `public.hook_restrict_signup_by_email_domain` so direct calls to Supabase Auth are also restricted to `@gnuindia.org` on the backend.
4. Under Supabase **Authentication > URL Configuration**, add your production and Vercel preview URLs to **Redirect URLs** so password recovery links (`resetPasswordForEmail`) redirect back to the app.
5. Under Supabase **Authentication > Users**, manage authorized admin accounts. Only a user with a confirmed email, a matching UUID in the private `innosphere_admins` allowlist, and non-self-service-unverified status may sign in as administrator. Removing that allowlist row revokes sessions immediately.
6. Open `/api/health`: expect `ok: true`, `adminAuth: supabase-email`, `adminConfigured: true`, and `adminConfigStatus: ready`.

## Student Self-Service Registration & Impersonation Risk
- Students register with an `@gnuindia.org` email and create a new InnoSphere-specific password (never their college email password) via `/api/research?action=student-register`, which enforces `@gnuindia.org` domain rules, password policy, IP + email rate limiting, and duplicate-account protection on the backend.
- **Unverified account isolation**: When email verification is disabled for self-service students, newly registered accounts are marked `email_verified = false` (`verification_method = 'self_service_unverified'`) in both `auth.users.app_metadata` and `public.student_profiles` (protected by a Postgres `BEFORE INSERT OR UPDATE` trigger). Only pre-existing profiles matching a confirmed Auth user and not marked as self-service unverified receive `email_verified = true`. Profile writes are server-only, and unverified Auth metadata takes precedence over stale profile flags. Unverified accounts cannot claim existing records (queries scope by `user_id`/`owner_id`, never `email`), cannot overwrite verified profiles, and cannot obtain faculty (`innosphere_faculty`) or administrator (`innosphere_admins`) privileges.
- **Remaining impersonation risk**: Because email ownership is not verified by an inbox challenge during self-service registration when email verification is disabled, an unauthorized party who knows an *unregistered* `@gnuindia.org` address could pre-register that email as an unverified student account (name-squatting / denial of registration for that address). They still cannot access any existing user's records, verified identity, faculty privileges, or admin privileges. Enabling SMTP email confirmation in Supabase Auth and requiring `email_verified = true` eliminates this residual risk.

## Tests
In `frontend/`, run `node --test server/research.test.js`, `npm run lint`, and `npm run build`. The API tests mock Supabase and use no real credentials.

Production admin sessions use an `HttpOnly, Secure, SameSite=Strict` session cookie; service-role keys never reach the browser.
