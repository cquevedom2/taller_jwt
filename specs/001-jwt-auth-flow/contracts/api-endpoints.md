# API Endpoints: JWT Authentication Flow

**Base URL**: `http://localhost:5000/api/auth`

## Endpoints

### POST /api/auth/register

Create a new user account and return a JWT token.

**Request**:
```json
{
  "name": "Juan Pérez",
  "email": "juan@ejemplo.com",
  "password": "mipassword123"
}
```

**Response (201 Created)**:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "6660abc123def456",
    "name": "Juan Pérez",
    "email": "juan@ejemplo.com",
    "createdAt": "2026-06-29T16:00:00.000Z"
  }
}
```

**Error Responses**:
- `400 Bad Request`: Missing required fields or validation failure.
  ```json
  { "message": "Todos los campos son obligatorios" }
  ```
- `400 Bad Request`: Email already registered (FR-011).
  ```json
  { "message": "El correo electrónico ya está registrado" }
  ```

---

### POST /api/auth/login

Authenticate an existing user and return a JWT token.

**Request**:
```json
{
  "email": "juan@ejemplo.com",
  "password": "mipassword123"
}
```

**Response (200 OK)**:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "6660abc123def456",
    "name": "Juan Pérez",
    "email": "juan@ejemplo.com",
    "createdAt": "2026-06-29T16:00:00.000Z"
  }
}
```

**Error Responses**:
- `400 Bad Request`: Missing fields.
  ```json
  { "message": "Email y contraseña son obligatorios" }
  ```
- `401 Unauthorized`: Invalid email or password.
  ```json
  { "message": "Credenciales inválidas" }
  ```

---

### GET /api/auth/profile

Return the authenticated user's profile data. **Requires valid JWT token.**

**Request Headers**:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK)**:
```json
{
  "user": {
    "_id": "6660abc123def456",
    "name": "Juan Pérez",
    "email": "juan@ejemplo.com",
    "createdAt": "2026-06-29T16:00:00.000Z"
  }
}
```

**Error Responses**:
- `401 Unauthorized`: No token provided.
  ```json
  { "message": "Acceso denegado. No se proporcionó token" }
  ```
- `401 Unauthorized`: Invalid or expired token.
  ```json
  { "message": "Token inválido o expirado" }
  ```

## Authentication Middleware

All protected endpoints use a middleware that:
1. Extracts the token from `Authorization: Bearer <token>` header.
2. Verifies the token with `jwt.verify(token, JWT_SECRET)`.
3. Attaches `req.userId` from the decoded payload.
4. Calls `next()` on success, or returns 401 on failure.

## Notes

- All error messages are in Spanish for consistency with the existing React app.
- The `password` field is NEVER included in any response (security requirement).
- Token expiration is 1 hour (per clarification Q1).
