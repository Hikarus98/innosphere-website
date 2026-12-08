# InnoSphere Backend

Dedicated workspace for the InnoSphere backend service and database integration.

## Integration Contract with Frontend

The frontend calls `submitMembershipApplication(payload)` in `frontend/src/services/membershipService.js`.

### Expected Membership Endpoint

- **Method & Path**: `POST /api/join`
- **Request Body (JSON)**:
  ```json
  {
    "fullName": "string",
    "email": "string",
    "department": "string",
    "yearOfStudy": "string",
    "preferredDomain": "string",
    "skills": "string",
    "motivation": "string"
  }
  ```
- **Success Response (`201` / `200`)**:
  ```json
  {
    "ok": true,
    "referenceId": "INNO-123456",
    "submittedAt": "2026-12-08T00:00:00.000Z"
  }
  ```

## Environment Variables

Copy `.env.example` to `.env` (never commit `.env` to Git) and add your local configuration.
