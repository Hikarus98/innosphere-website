# InnoSphere production backend

The existing Vercel project deploys the React/Vite frontend from `frontend/`.
PR #4's SQLite Express service is still usable for local development, but SQLite and local photo files are not used for production. The production functions use the existing Supabase project and existing server-only `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.

## Deployment
1. Run `supabase/migrations/20261219_innosphere_cloud_backend.sql` on the **existing** signup database (not a new project). It is additive and doesn't alter or delete `memberships` or `rate_limits`.
2. Set `ADMIN_TOKEN` in Vercel Production to a strong passcode (at least 16 characters). Never expose it as a `VITE_*` variable or commit it. Admin login fails closed until configured.
3. Build the frontend; the Git integration deploys on merge to main.
4. Check `/api/health`, `/api/state`, `/api/team` and admin login. Check that the membership table's count has not changed.

## Tests
From `frontend/`: `node --test server/research.test.js` uses an in-memory mock of the cloud API and no production credentials.
Use `npm run build` to verify frontend compilation.

Production names and photos are created only through the authenticated team manager. Public state excludes membership details and private submission records. A member's submission receipt is retained in their browser; full member account authentication is not implemented. Existing local-only likes, replies and contributions remain local. No existing browser cache is automatically imported into the database.
