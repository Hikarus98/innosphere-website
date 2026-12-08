# ResearchVerse / InnoSphere Backend

Express API service and JSON-backed persistence for the ResearchVerse platform and UICSA InnoSphere membership workflow.

## Running & Testing

```bash
npm install
npm start       # Starts API on http://localhost:4000
npm test        # Runs automated Node.js integration tests
```

## API Endpoints

- `GET /api/health` — Service health check
- `GET /api/state` — Full platform state (`submissions`, `topics`, `questions`, `feedItems`, `discussions`, `events`, `analytics`)
- `POST /api/join` — Validate and persist membership application (`201`, returns `referenceId`)
- `GET /api/memberships` — *(Admin)* List submitted membership applications
- `POST /api/submissions` — Submit research paper, student project, or innovation
- `PATCH /api/submissions/:id/review` — *(Admin)* Approve or reject submission with feedback
- `POST /api/topics` / `DELETE /api/topics/:id` — *(Admin)* Manage research topics
- `POST /api/questions/:id/contributions` — Add contribution/answer to a research question
- `POST /api/feed/:id/like` / `bookmark` / `comments` — Feed interactions
- `POST /api/discussions` / `POST /api/discussions/:id/replies` / `DELETE /api/discussions/:id` — Community threads & *(Admin)* moderation
- `POST /api/events` / `DELETE /api/events/:id` — *(Admin)* Manage upcoming events
- `POST /api/auth/admin-verify` — Verify administrator token (`x-admin-token`)

## Environment Variables

Copy `.env.example` to `.env` (never commit `.env` to Git) and configure `PORT`, `CORS_ORIGIN`, and `ADMIN_TOKEN`.
