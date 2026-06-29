# Feature Specification: JWT Authentication Flow

**Feature Branch**: `001-jwt-auth-flow`

**Created**: 2026-06-29

**Status**: Draft

## Clarifications

### Session 2026-06-29

- Q: What should the token expiration time be? → A: 1 hour — balanced for workshop demo use
- Q: What happens when the user refreshes the page while authenticated? → A: Persist session — if the token in localStorage is still valid, the user remains authenticated
- Q: Should the registration form have a single password field or password + confirmation? → A: Single password field — simple and direct for the workshop

**Input**: User description: "Implementar flujo completo de autenticación JWT: formulario React con registro y login, backend Node.js/Express que genere tokens JWT, conexión a MongoDB Atlas para persistir usuarios, y endpoint protegido que use el token para consultar datos del usuario en la base de datos. El token debe mostrarse por consola del navegador."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - User Registration with Token Generation (Priority: P1)

A new user visits the application and fills out a registration form with their name, email, and password. Upon submitting the form, the system creates the user account, generates an authentication token, and displays the token in the browser console. The user is then automatically authenticated and can see their profile data retrieved from the database.

**Why this priority**: Registration is the entry point for the entire authentication flow. Without user creation, no other functionality can be demonstrated. This is the core deliverable of the workshop.

**Independent Test**: Can be fully tested by filling out the registration form and verifying: (1) the token appears in the browser console, (2) the user's profile data is displayed on screen, (3) the user record exists in the cloud database.

**Acceptance Scenarios**:

1. **Given** the registration form is displayed, **When** the user enters a valid name, email, and password and submits, **Then** the system creates the account, returns a token (visible in browser console), and displays the user's profile information.
2. **Given** a user tries to register with an email that already exists, **When** they submit the form, **Then** the system displays a clear error message indicating the email is already registered.
3. **Given** the user submits the form with invalid data (empty fields, email with wrong format, short password), **When** they submit, **Then** the system shows specific validation error messages for each invalid field.

---

### User Story 2 - User Login with Token Generation (Priority: P2)

An existing user visits the application and switches to the login form. They enter their email and password. The system verifies the credentials, generates a new authentication token, and displays it in the browser console. The user can then see their profile data retrieved using that token.

**Why this priority**: Login completes the authentication cycle and demonstrates that tokens can be issued for existing users, not just new ones. It proves the system can verify stored credentials.

**Independent Test**: Can be tested by first registering a user (US1), then logging in with the same credentials and verifying: (1) a new token appears in browser console, (2) profile data is displayed correctly.

**Acceptance Scenarios**:

1. **Given** the login form is displayed, **When** the user enters a valid email and password for an existing account, **Then** the system authenticates them, returns a token (visible in browser console), and displays their profile information.
2. **Given** a user enters an incorrect password, **When** they submit the login form, **Then** the system displays an error message indicating invalid credentials without revealing which field is wrong.
3. **Given** a user enters an email that does not exist, **When** they submit the login form, **Then** the system displays a generic "invalid credentials" error message.

---

### User Story 3 - Protected Data Query with Token (Priority: P2)

After registering or logging in, the authenticated user's token is automatically used to query a protected endpoint that returns their profile data from the database. The user sees their stored information (name, email, registration date) displayed on screen, proving the token successfully authorized the request.

**Why this priority**: This demonstrates the token verification step — the core value proposition of JWT. It proves the token is not just generated but actually used to access protected resources.

**Independent Test**: Can be tested by obtaining a valid token (via US1 or US2), then verifying: (1) the protected endpoint returns user data when the valid token is sent, (2) the endpoint rejects requests without a token or with an invalid/expired token.

**Acceptance Scenarios**:

1. **Given** an authenticated user with a valid token, **When** the system queries the protected profile endpoint, **Then** the user's name, email, and registration date are displayed on screen.
2. **Given** a request is made to the protected endpoint without a token, **When** the server processes the request, **Then** it returns an unauthorized error and no data is shown.
3. **Given** a request is made with a tampered or expired token, **When** the server processes the request, **Then** it returns an unauthorized error and no data is shown.

---

### User Story 4 - Session Logout (Priority: P3)

An authenticated user clicks a "Cerrar sesión" (Logout) button. The system clears the stored token and returns the user to the registration/login form, demonstrating the end of the authentication session.

**Why this priority**: Logout completes the full lifecycle of a session and provides a clean way to test the flow multiple times.

**Independent Test**: Can be tested by authenticating first (via US1 or US2), clicking logout, and verifying: (1) profile data disappears, (2) the form reappears, (3) subsequent protected requests fail without re-authenticating.

**Acceptance Scenarios**:

1. **Given** an authenticated user is viewing their profile, **When** they click the logout button, **Then** the token is cleared, the profile data disappears, and the registration/login form is shown again.

---

### Edge Cases

- What happens when the database connection fails during registration or login?
- How does the system handle a token that has expired after its 1-hour lifetime? The system MUST reject the request and prompt the user to log in again.
- What happens if the user refreshes the page while authenticated? The system MUST check localStorage for an existing valid token and automatically restore the authenticated session, displaying the user's profile without requiring re-login.
- How does the system respond to concurrent registration attempts with the same email?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow users to create an account by providing name, email, and a single password field (no confirmation field required).
- **FR-002**: System MUST validate that email addresses follow standard format before accepting registration.
- **FR-003**: System MUST enforce a minimum password length of 6 characters.
- **FR-004**: System MUST securely store user passwords using one-way hashing (never in plain text).
- **FR-005**: System MUST generate a signed authentication token with a 1-hour expiration upon successful registration.
- **FR-006**: System MUST generate a signed authentication token with a 1-hour expiration upon successful login with valid credentials.
- **FR-007**: System MUST display the authentication token in the browser developer console upon receipt.
- **FR-008**: System MUST provide a protected data endpoint that requires a valid token to access.
- **FR-009**: System MUST return user profile data (name, email, registration date) from the protected endpoint when a valid token is provided.
- **FR-010**: System MUST reject requests to the protected endpoint when no token, an invalid token, or an expired token is provided.
- **FR-011**: System MUST prevent duplicate user registration with the same email address.
- **FR-012**: System MUST allow users to switch between registration and login forms without page reload.
- **FR-013**: System MUST provide a logout mechanism that clears the stored token and returns to the authentication form.
- **FR-014**: System MUST persist user data in a cloud-hosted database accessible from any machine.
- **FR-015**: System MUST persist the authentication token in browser storage and automatically restore the authenticated session on page refresh if the token is still valid.

### Key Entities

- **User**: Represents a registered person in the system. Key attributes: name, email (unique identifier), hashed password, registration date.
- **Authentication Token**: A signed credential issued upon successful authentication. Contains user identification and expiration time. Used to authorize access to protected resources.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can complete the registration process and see their token in the browser console in under 30 seconds.
- **SC-002**: Users can log in with previously registered credentials and receive a new token in under 10 seconds.
- **SC-003**: After authentication, the user's profile data retrieved from the database is displayed on screen within 3 seconds.
- **SC-004**: 100% of requests to the protected endpoint without a valid token are rejected with an appropriate error.
- **SC-005**: The complete flow (Register → View Token → See Profile → Logout → Login → View Token → See Profile) can be demonstrated end-to-end successfully.
- **SC-006**: The project can be cloned to a different machine and run successfully after only configuring environment variables.

## Assumptions

- Users have a stable internet connection (required for cloud database access).
- The project will be evaluated in a local development environment (localhost), not deployed to a production server.
- A single user type exists (no roles or permission levels needed).
- The browser developer console is accessible for token visualization (standard desktop browser).
- The cloud database has already been provisioned and the connection URI is available.
- The existing React application (Vite project with components for Header, Hero, Features, SignupForm, Footer) will be extended rather than rebuilt from scratch.
