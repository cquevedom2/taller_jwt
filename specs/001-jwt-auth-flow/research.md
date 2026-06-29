# Research: JWT Authentication Flow

**Feature**: JWT Auth Flow | **Date**: 2026-06-29

## R1: JWT Token Generation and Verification with jsonwebtoken

**Decision**: Use the `jsonwebtoken` npm package for signing and verifying JWT tokens.

**Rationale**: It is the de facto standard library for JWT in Node.js with 15M+ weekly downloads. Simple API: `jwt.sign(payload, secret, options)` to create tokens and `jwt.verify(token, secret)` to validate them. Supports expiration via `expiresIn` option.

**Alternatives considered**:
- `jose` — More modern, supports JWE (encrypted tokens), but adds complexity unnecessary for a didactic workshop.
- Manual JWT construction — Insecure and error-prone; not suitable even for educational purposes.

**Key implementation notes**:
- Token payload: `{ id: user._id }` — minimal, only the user's MongoDB ObjectId.
- Signing: `jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' })`.
- Verification middleware: Extract token from `Authorization: Bearer <token>` header, call `jwt.verify()`, attach decoded user ID to request object.

## R2: Password Hashing with bcryptjs

**Decision**: Use `bcryptjs` for password hashing with 10 salt rounds.

**Rationale**: Pure JavaScript implementation (no native dependencies), which avoids build issues on Windows. Compatible with the `bcrypt` algorithm used industry-wide. 10 salt rounds provide a good balance between security and performance for a workshop project.

**Alternatives considered**:
- `bcrypt` (native) — Faster but requires native build tools (node-gyp), which often fails on Windows.
- `argon2` — More modern but adds native dependency complexity.

**Key implementation notes**:
- Hash on registration: `const hashedPassword = await bcrypt.hash(password, 10)`.
- Compare on login: `const isMatch = await bcrypt.compare(password, user.password)`.

## R3: MongoDB Atlas Connection with Mongoose

**Decision**: Use `mongoose` ODM for MongoDB Atlas connection and schema definition.

**Rationale**: Mongoose provides schema validation, middleware hooks, and a clean query API. It is the most widely used MongoDB ODM for Node.js and well-documented for educational purposes.

**Alternatives considered**:
- Native MongoDB driver (`mongodb`) — Lower-level, no schema validation, more boilerplate.
- `prisma` — Supports MongoDB but adds significant setup complexity.

**Key implementation notes**:
- Connection: `mongoose.connect(process.env.MONGO_URI)` with Atlas connection string.
- User schema: `{ name, email (unique), password, createdAt (default: Date.now) }`.
- Index: Unique index on `email` field for duplicate prevention.

## R4: CORS Configuration for Frontend-Backend Communication

**Decision**: Use the `cors` npm package with origin restricted to the Vite dev server.

**Rationale**: Vite runs on `http://localhost:5173` by default. The Express server will run on port 5000. Cross-origin requests require CORS headers. Restricting the origin is a best practice per Constitution Principle II.

**Key implementation notes**:
- Configuration: `app.use(cors({ origin: 'http://localhost:5173' }))`.

## R5: Frontend Token Storage and Session Persistence

**Decision**: Use `localStorage` for token persistence across page refreshes.

**Rationale**: Per clarification Q2, the session must persist on page refresh. `localStorage` survives page reloads and browser restarts. For a workshop project, the simplicity of `localStorage` outweighs the XSS concerns of a production app.

**Alternatives considered**:
- `sessionStorage` — Clears when the tab closes; doesn't satisfy the persistence requirement.
- HTTP-only cookies — More secure against XSS but adds complexity with cookie parsing on the backend; overkill for a local dev workshop.

**Key implementation notes**:
- On auth success: `localStorage.setItem('token', data.token)`.
- On app load: check `localStorage.getItem('token')`, if present call profile endpoint to validate.
- On logout: `localStorage.removeItem('token')`.
