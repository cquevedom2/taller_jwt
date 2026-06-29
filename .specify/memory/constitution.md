<!--
Sync Impact Report
- Version change: N/A → 1.0.0
- Added principles:
  - I. Separation of Concerns (Frontend/Backend)
  - II. Security-First Authentication
  - III. Environment-Based Configuration
  - IV. Didactic Clarity
- Added sections:
  - Technology Stack
  - Development Workflow
- Templates requiring updates:
  - .specify/templates/plan-template.md ✅ no updates needed (generic)
  - .specify/templates/spec-template.md ✅ no updates needed (generic)
  - .specify/templates/tasks-template.md ✅ no updates needed (generic)
- Follow-up TODOs: None
-->

# TallerJWT Constitution

## Core Principles

### I. Separation of Concerns (Frontend/Backend)

The project MUST be split into two clearly separated layers:

- **Frontend**: React (Vite) application in the repository root (`src/`). Handles UI rendering, form validation, token storage, and API consumption.
- **Backend**: Node.js (Express) API server in a dedicated `server/` directory. Handles authentication logic, JWT generation/verification, database operations, and protected routes.

Each layer MUST be independently startable and MUST NOT share runtime code. Communication between them MUST happen exclusively via HTTP REST endpoints.

### II. Security-First Authentication

All authentication flows MUST follow industry-standard security practices:

- User passwords MUST be hashed with `bcryptjs` before storage. Raw passwords MUST NEVER be stored or logged.
- JWT tokens MUST be signed with a secret key stored exclusively in environment variables. Tokens MUST include an expiration time.
- Protected API routes MUST validate the JWT from the `Authorization: Bearer <token>` header before processing any request.
- CORS MUST be configured on the backend to only allow requests from the frontend origin.

### III. Environment-Based Configuration

All sensitive or environment-specific values MUST be stored in `.env` files and MUST NEVER be committed to version control:

- `MONGO_URI`: MongoDB Atlas connection string.
- `JWT_SECRET`: Secret key for signing JWT tokens.
- `PORT`: Server port number.

A `.env.example` file MUST be provided with placeholder values so any developer can clone and configure the project.

### IV. Didactic Clarity

This is a university workshop project whose primary goal is to **demonstrate the JWT authentication flow**. Therefore:

- The JWT token MUST be printed to the browser console (`console.log`) upon receipt so the student can observe it.
- The flow MUST be visually clear: Register → Receive Token → Use Token to Query Protected Data → Display Data.
- Code MUST favor readability and explicitness over abstraction. Avoid unnecessary layers of indirection.
- Comments in Spanish are acceptable and encouraged where they clarify the JWT flow for the student.

## Technology Stack

| Layer     | Technology           | Version/Notes                        |
|-----------|----------------------|--------------------------------------|
| Frontend  | React                | ^19.x with Vite ^8.x                |
| Backend   | Node.js + Express    | ES Modules (`"type": "module"`)      |
| Database  | MongoDB Atlas        | Cloud-hosted (free tier M0)          |
| ODM       | Mongoose             | Latest stable                        |
| Auth      | jsonwebtoken + bcryptjs | JWT signing + password hashing    |
| HTTP      | CORS + fetch API     | Cross-origin communication           |
| Styling   | Vanilla CSS          | Already in the existing project      |

## Development Workflow

1. **Backend first**: Create and test the Node.js API server with all endpoints before connecting the frontend.
2. **Frontend integration**: Connect React forms to the API endpoints using `fetch`.
3. **Console verification**: At every authentication step, the JWT token and API responses MUST be logged to the browser console for educational visibility.
4. **Manual testing**: Verify the complete flow (Register → Token → Protected Query) works end-to-end before considering the task complete.

## Governance

This constitution defines the technical and architectural boundaries for the TallerJWT project. All implementation decisions MUST comply with the principles above.

- Amendments require updating this file and incrementing the version.
- All code changes MUST be verified against Principle II (Security) and Principle III (Environment Configuration) before being considered complete.

**Version**: 1.0.0 | **Ratified**: 2026-06-29 | **Last Amended**: 2026-06-29
