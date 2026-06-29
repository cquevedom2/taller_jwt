# Implementation Plan: JWT Authentication Flow

**Branch**: `001-jwt-auth-flow` | **Date**: 2026-06-29 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/001-jwt-auth-flow/spec.md`

## Summary

Implement a complete JWT authentication flow for a university workshop project. The system consists of a React (Vite) frontend with registration and login forms, and a Node.js (Express) backend API that connects to MongoDB Atlas. Upon registration or login, the server generates a JWT token (1-hour expiration) which is displayed in the browser console. The token is then used to query a protected endpoint that returns user profile data from MongoDB. Sessions persist across page refreshes via localStorage.

## Technical Context

**Language/Version**: JavaScript (ES Modules) — Node.js 18+ for backend, React 19 with Vite 8 for frontend

**Primary Dependencies**:
- Frontend: React 19, Vite 8 (existing)
- Backend: Express 4, Mongoose 8, jsonwebtoken, bcryptjs, cors, dotenv

**Storage**: MongoDB Atlas (cloud-hosted, free tier M0) via Mongoose ODM

**Testing**: Manual testing — browser console verification + end-to-end flow validation

**Target Platform**: Local development (localhost) — desktop browsers

**Project Type**: Web application (frontend + backend API)

**Performance Goals**: Standard web app expectations — responses within 3 seconds (per SC-003)

**Constraints**: Cloud database only (no local MongoDB), single user role, no production deployment

**Scale/Scope**: Single developer, workshop demo, ~5 components frontend, ~3 API endpoints backend

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Evidence |
|-----------|--------|----------|
| I. Separation of Concerns | ✅ PASS | Frontend in `src/` (existing React app), Backend in `server/` (new Express API). Independent startup. Communication via HTTP REST only. |
| II. Security-First Auth | ✅ PASS | bcryptjs for password hashing, JWT signed with env secret, Bearer token validation on protected routes, CORS configured. |
| III. Environment-Based Config | ✅ PASS | `.env` file for MONGO_URI, JWT_SECRET, PORT. `.env.example` provided. `.gitignore` excludes `.env`. |
| IV. Didactic Clarity | ✅ PASS | `console.log` for token on receipt. Register → Token → Profile flow. Readable code, Spanish comments where helpful. |

**Gate Result**: ✅ ALL PASS — Proceeding to Phase 0.

## Project Structure

### Documentation (this feature)

```text
specs/001-jwt-auth-flow/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── api-endpoints.md
└── tasks.md             # Phase 2 output (/speckit-tasks)
```

### Source Code (repository root)

```text
# Frontend (existing React/Vite app — extended)
src/
├── components/
│   ├── Header.jsx          # Existing
│   ├── Hero.jsx            # Existing
│   ├── Features.jsx        # Existing
│   ├── Footer.jsx          # Existing
│   ├── AuthForm.jsx        # NEW — Registration/Login form with tab switching
│   └── ProfileCard.jsx     # NEW — Displays user profile data after auth
├── App.jsx                 # MODIFIED — Integrates AuthForm, manages auth state
├── App.css                 # MODIFIED — Auth form and profile card styles
├── index.css               # Existing
└── main.jsx                # Existing

# Backend (new Node.js/Express API)
server/
├── index.js                # NEW — Express server, routes, middleware, Mongoose connection
├── package.json            # NEW — Backend dependencies
├── .env.example            # NEW — Template for environment variables
└── .env                    # NEW — Actual env vars (gitignored)
```

**Structure Decision**: Web application layout with frontend at repo root (`src/`) using the existing Vite/React project, and backend in a dedicated `server/` directory. This follows Constitution Principle I (Separation of Concerns) while keeping the structure flat and simple per Principle IV (Didactic Clarity). All backend logic resides in a single `index.js` file to avoid unnecessary abstraction layers for a workshop project.

## Complexity Tracking

> No constitution violations. No complexity justifications needed.
