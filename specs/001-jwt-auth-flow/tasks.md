# Tasks: JWT Authentication Flow

**Input**: Design documents from `specs/001-jwt-auth-flow/`

**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/api-endpoints.md, quickstart.md

**Tests**: No automated tests requested in feature specification. Manual verification via quickstart.md scenarios.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization — backend scaffolding and dependency configuration

- [x] T001 Create backend project directory and initialize `server/package.json` with dependencies: express, mongoose, jsonwebtoken, bcryptjs, cors, dotenv
- [x] T002 Create `server/.env.example` with placeholder variables: PORT, MONGO_URI, JWT_SECRET
- [x] T003 Create `server/.env` with actual environment values (gitignored)
- [x] T004 [P] Update root `.gitignore` to exclude `server/.env` and `server/node_modules/`
- [x] T005 Install backend dependencies by running `npm install` in `server/`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core backend infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T006 Create `server/index.js` with Express server setup: import dependencies, configure `express.json()` middleware, configure CORS for `http://localhost:5173`, connect to MongoDB Atlas via `mongoose.connect(process.env.MONGO_URI)`, and start server on `process.env.PORT`
- [x] T007 Define Mongoose User schema and model in `server/index.js`: fields `name` (String, required, minlength 3), `email` (String, required, unique, lowercase), `password` (String, required, minlength 6), `createdAt` (Date, default Date.now)
- [x] T008 Create JWT authentication middleware function in `server/index.js`: extract token from `Authorization: Bearer <token>` header, verify with `jwt.verify()`, attach `req.userId` from decoded payload, return 401 with Spanish error messages on failure

**Checkpoint**: Backend foundation ready — API endpoint implementation can now begin

---

## Phase 3: User Story 1 — User Registration with Token Generation (Priority: P1) 🎯 MVP

**Goal**: A new user registers via the form, the server creates the account with hashed password, generates a JWT token (1h expiration), and the frontend displays the token in the browser console and shows the user's profile data.

**Independent Test**: Fill registration form → verify token in console → verify profile displayed → verify user document in MongoDB Atlas

### Implementation for User Story 1

- [x] T009 [US1] Implement `POST /api/auth/register` route in `server/index.js`: validate required fields (name, email, password), check for existing email (return 400 if duplicate), hash password with `bcryptjs` (10 rounds), create User document, generate JWT with `{ id: user._id }` payload and 1h expiration, return `{ token, user: { _id, name, email, createdAt } }` (exclude password from response)
- [x] T010 [US1] Create `src/components/AuthForm.jsx`: build a form component with tabs to switch between "Registrarse" and "Iniciar Sesión" modes. Registration mode shows fields: name (text), email (email), password (password, min 6 chars). Include client-side validation (name ≥3 chars, valid email format, password ≥6 chars) with inline error messages matching existing app styling
- [x] T011 [US1] Implement registration submit handler in `src/components/AuthForm.jsx`: on form submit, POST to `http://localhost:5000/api/auth/register` with `{ name, email, password }`, on success: `console.log("Token JWT recibido:", data.token)`, store token in `localStorage`, call `onAuthSuccess(data)` callback prop with token and user data. Handle and display API error messages
- [x] T012 [US1] Create `src/components/ProfileCard.jsx`: display authenticated user's profile information (name, email, registration date formatted in Spanish locale) and a "Cerrar sesión" button. Accept `user` and `onLogout` as props
- [x] T013 [US1] Modify `src/App.jsx`: add auth state management (`token`, `user`, `isAuthenticated`). On mount, check `localStorage` for existing token — if found, call `GET /api/auth/profile` with Bearer token to restore session (FR-015). Render `AuthForm` when not authenticated, render `ProfileCard` when authenticated. Pass `onAuthSuccess` and `onLogout` handlers to child components
- [x] T014 [US1] Add CSS styles for AuthForm and ProfileCard in `src/App.css`: style tab switcher (active/inactive states), form inputs, submit button, error messages, profile card layout, and logout button. Match the existing Lumen design system (dark theme with gradient accents)

**Checkpoint**: At this point, User Story 1 should be fully functional — user can register, see token in console, and view profile

---

## Phase 4: User Story 2 — User Login with Token Generation (Priority: P2)

**Goal**: An existing user logs in with email and password, receives a new JWT token displayed in browser console, and sees their profile data.

**Independent Test**: Register a user first (US1), logout, then login with same credentials → verify new token in console → verify profile displayed

### Implementation for User Story 2

- [x] T015 [US2] Implement `POST /api/auth/login` route in `server/index.js`: validate required fields (email, password), find user by email, compare password with `bcrypt.compare()`, return 401 with generic "Credenciales inválidas" message on failure (never reveal which field is wrong), generate JWT with 1h expiration on success, return `{ token, user }` (exclude password)
- [x] T016 [US2] Implement login submit handler in `src/components/AuthForm.jsx`: when in "Iniciar Sesión" mode, POST to `http://localhost:5000/api/auth/login` with `{ email, password }`, on success: `console.log("Token JWT recibido:", data.token)`, store token in `localStorage`, call `onAuthSuccess(data)` callback. Handle and display API error messages

**Checkpoint**: User Stories 1 AND 2 should both work independently — register new users and login existing ones

---

## Phase 5: User Story 3 — Protected Data Query with Token (Priority: P2)

**Goal**: The JWT token is used to query a protected endpoint that returns the user's profile data from MongoDB, proving the token authorization works.

**Independent Test**: Obtain valid token (US1 or US2) → profile endpoint returns data. Try without token → 401 rejected.

### Implementation for User Story 3

- [x] T017 [US3] Implement `GET /api/auth/profile` protected route in `server/index.js`: apply JWT authentication middleware, query User by `req.userId` with `.select('-password')`, return `{ user }` with profile data. Return 404 if user not found

**Checkpoint**: Complete auth flow works — register/login generates token, token accesses protected profile data

---

## Phase 6: User Story 4 — Session Logout (Priority: P3)

**Goal**: User clicks "Cerrar sesión", the token is cleared from localStorage, and the authentication form reappears.

**Independent Test**: Authenticate → click logout → verify profile disappears → verify form reappears → verify protected requests fail

### Implementation for User Story 4

- [x] T018 [US4] Implement logout handler in `src/App.jsx`: clear token from `localStorage`, reset auth state (`token`, `user`, `isAuthenticated` to initial values), which triggers re-render showing `AuthForm` instead of `ProfileCard`

**Checkpoint**: Full lifecycle complete — Register → Token → Profile → Logout → Login → Token → Profile

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final adjustments and validation

- [x] T019 [P] Verify complete end-to-end flow following all 6 scenarios in `specs/001-jwt-auth-flow/quickstart.md`
- [x] T020 [P] Ensure all `console.log` statements for JWT tokens are clearly labeled (e.g., `"Token JWT recibido:"`, `"Perfil obtenido con token:"`) for educational visibility per Constitution Principle IV
- [x] T021 Add Spanish comments in `server/index.js` explaining each step of the JWT flow: token generation, middleware verification, and protected route access

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion — BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational phase — delivers MVP
- **User Story 2 (Phase 4)**: Depends on Foundational phase — can start after Phase 2, but logically builds on US1's AuthForm
- **User Story 3 (Phase 5)**: Depends on Foundational phase (middleware) — profile endpoint
- **User Story 4 (Phase 6)**: Depends on US1 (needs ProfileCard with logout button)
- **Polish (Phase 7)**: Depends on all user stories being complete

### Recommended Execution Order

```
Phase 1 (Setup) → Phase 2 (Foundation) → Phase 3 (US1/Register) → Phase 4 (US2/Login) → Phase 5 (US3/Profile) → Phase 6 (US4/Logout) → Phase 7 (Polish)
```

### Within Each User Story

- Backend routes before frontend integration
- Core implementation before error handling
- Story complete before moving to next priority

### Parallel Opportunities

- T003 and T004 can run in parallel (different files)
- T019, T020 can run in parallel (different concerns)

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks all stories)
3. Complete Phase 3: User Story 1 (Registration)
4. **STOP and VALIDATE**: Test registration flow end-to-end
5. Demo if ready — this alone satisfies the core workshop requirement

### Incremental Delivery

1. Setup + Foundational → Backend ready
2. Add User Story 1 → Registration works → **MVP!**
3. Add User Story 2 → Login works
4. Add User Story 3 → Protected endpoint verified
5. Add User Story 4 → Logout completes lifecycle
6. Polish → Console logs, comments, final validation

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- All backend logic in single `server/index.js` per Constitution Principle IV (Didactic Clarity)
