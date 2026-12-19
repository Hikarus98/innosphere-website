# InnoSphere production deployment

The frontend and serverless API are deployed by Vercel from the `main` branch. The API uses the existing Supabase database and storage.

## Production environment variables

Configure these as server-only secrets in Vercel Project > Environment Variables for Production:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_TOKEN`: a privately chosen, unique passcode of at least 16 characters (24 or more recommended).

Never put these secret values in Git, client-side code, or a `VITE_` variable. After changing a production variable, redeploy the project so the new build receives it.

## Verification

Open `/api/health` on the live production hostname. Expect `ok: true` and `adminConfigured: true` with `adminConfigStatus: ready`. An `invalid` response indicates the configured value is too short; `missing` indicates it is not available in the server environment. This endpoint never returns the credential itself.

Finally, sign in through the website's Admin login using the privately configured passcode. Do not share it with developers or club members unless they are authorized administrators.
