# Quickstart: JWT Authentication Flow

**Feature**: JWT Auth Flow | **Date**: 2026-06-29

## Prerequisites

- Node.js 18+ installed
- npm installed
- MongoDB Atlas cluster created with connection URI available
- Browser with developer tools (for console token verification)

## Setup

### 1. Install Frontend Dependencies (repo root)

```bash
npm install
```

### 2. Setup Backend

```bash
cd server
npm install
```

### 3. Configure Environment Variables

Copy the example env file and fill in your values:

```bash
cp .env.example .env
```

Edit `server/.env`:
```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/tallerjwt?retryWrites=true&w=majority
JWT_SECRET=mi_clave_secreta_para_jwt_workshop_2026
```

## Running

### Start Backend (Terminal 1)

```bash
cd server
npm run dev
```

Expected output:
```
Servidor corriendo en puerto 5000
Conectado a MongoDB Atlas
```

### Start Frontend (Terminal 2)

```bash
npm run dev
```

Expected output:
```
VITE v8.x.x  ready in XXXms
➜  Local:   http://localhost:5173/
```

## Validation Scenarios

### Scenario 1: User Registration (US1 — P1)

1. Open `http://localhost:5173` in browser.
2. Navigate to the registration form section.
3. Fill in: Name = "Test User", Email = "test@example.com", Password = "123456".
4. Click "Registrarse".
5. **Verify**:
   - ✅ Browser console shows: `Token JWT recibido: eyJ...`
   - ✅ User profile card appears with name, email, and registration date.
   - ✅ In MongoDB Atlas > Browse Collections > `tallerjwt.users`: new document exists with hashed password.

### Scenario 2: Duplicate Registration Error (US1 — Edge Case)

1. Try registering again with the same email "test@example.com".
2. **Verify**:
   - ✅ Error message displayed: "El correo electrónico ya está registrado".
   - ✅ No new document created in MongoDB.

### Scenario 3: Logout and Login (US2, US4)

1. Click "Cerrar sesión".
2. **Verify**: Profile disappears, auth form reappears.
3. Switch to "Iniciar Sesión" tab.
4. Enter email = "test@example.com", password = "123456".
5. Click "Iniciar Sesión".
6. **Verify**:
   - ✅ Browser console shows a NEW token (different from registration token).
   - ✅ Profile card reappears with correct user data.

### Scenario 4: Invalid Login (US2 — Edge Case)

1. Logout first, then try login with wrong password.
2. **Verify**: Error message "Credenciales inválidas" displayed.

### Scenario 5: Page Refresh Persistence (Clarification Q2)

1. While authenticated, refresh the browser page (F5).
2. **Verify**:
   - ✅ User remains authenticated — profile card is still visible.
   - ✅ No need to re-login.

### Scenario 6: Protected Endpoint Without Token (US3 — Edge Case)

1. Open browser dev tools > Console.
2. Run: `fetch('http://localhost:5000/api/auth/profile').then(r => r.json()).then(console.log)`.
3. **Verify**: Response shows `{ "message": "Acceso denegado. No se proporcionó token" }`.
