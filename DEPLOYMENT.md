# InnoSphere production backend and admin authentication

Vercel deploys the React/Vite frontend and serverless API from `frontend/` on the `main` branch. Production uses the existing Supabase project; SQLite and local uploads remain development-only.

## Configuration
1. Apply `supabase/migrations/20261219_innosphere_cloud_backend.sql` and `supabase/migrations/20261220_innosphere_admin_auth.sql` to the existing Supabase project. They preserve membership and research records.
2. Keep `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` as **server-only Production secrets** in Vercel. Never put them in Git, client JavaScript, or `VITE_*` variables.
3. Under Supabase Authentication > Users, create the authorized admin's email/password account. Only a user with a confirmed email and a matching UUID in the private `innosphere_admins` allowlist may sign in. Do not allowlist an unverified account. The administrator chooses and keeps their own password.
4. In the SQL editor, add the verified user's UUID and normalized email to `public.innosphere_admins`. Removing that allowlist row revokes sessions immediately. The old `ADMIN_TOKEN` is not used in production.
5. Redeploy the latest main commit. Open `/api/health`: expect `ok: true`, `adminAuth: supabase-email`, `adminConfigured: true`, and `adminConfigStatus: ready`. This does not substitute for a successful authorized sign-in.
6. Open the Research dashboard and choose Admin login, enter the account email and password, then sign out after testing.

## Tests
In `frontend/`, run `node --test server/research.test.js` and `npm run build`. The API tests mock Supabase and use no real credentials.

Production uses an HttpOnly, Secure, SameSite=Strict session cookie; provider tokens never reach the browser. Membership details and private submissions are not exposed publicly. Member accounts, browser-local likes/replies and automatic import of caches remain outside this update.
