# Taller de Autenticación con JWT (JSON Web Tokens) 🔐

Este proyecto es una aplicación web didáctica desarrollada con **React** (Frontend) y **Node.js/Express** (Backend) conectada a **MongoDB Atlas**. Su propósito principal es demostrar cómo implementar de forma segura y completa un flujo de autenticación utilizando **JWT (JSON Web Tokens)**.

---

## 📖 ¿Qué es un JWT y cómo funciona el proceso?

Un **JSON Web Token (JWT)** es un estándar abierto que define una forma compacta y autónoma de transmitir información de forma segura entre las partes como un objeto JSON.

### El ciclo de vida de la autenticación:
1. **Registro / Inicio de Sesión**: El usuario introduce sus credenciales (email y contraseña) en el *Frontend* de React.
2. **Validación**: El *Backend* recibe los datos. Si es un registro, encripta la contraseña usando `bcryptjs` y guarda al usuario en MongoDB. Si es un login, verifica que la contraseña coincida con la base de datos.
3. **Generación del Token**: Si todo es correcto, el servidor **firma y emite un token JWT** con una clave secreta (`JWT_SECRET`). Este token contiene información inofensiva (como el ID del usuario) y una fecha de expiración.
4. **Almacenamiento**: El servidor envía el token de vuelta al cliente. El *Frontend* lo guarda en el navegador (en este caso, en `localStorage`) para "recordar" que el usuario ha iniciado sesión.
5. **Rutas Protegidas**: Cuando el usuario intenta ver su Perfil, el Frontend hace una petición al Backend, **adjuntando el JWT** en la cabecera HTTP (`Authorization: Bearer <token>`).
6. **Verificación**: El Backend toma ese token, verifica matemáticamente que fue firmado por él mismo y que no ha expirado. Si es válido, le da acceso a los datos privados.

---

## 🏗️ ¿Cómo se implementó en este proyecto?

El código se dividió en dos partes fundamentales para mantener las buenas prácticas:

### 1. El Backend (Carpeta `/server`)
Todo ocurre en `server/index.js`.
- **`POST /api/auth/register` y `login`**: Se encargan de validar las credenciales. Utilizan `jwt.sign()` para generar el token.
- **Middleware `authMiddleware`**: Es un "guardia de seguridad". Intercepta las peticiones a rutas privadas, extrae el token del encabezado y utiliza `jwt.verify()` para confirmar su autenticidad.
- **`GET /api/auth/profile`**: Es la ruta protegida. Solo se ejecuta si el middleware autoriza el paso.

### 2. El Frontend (React)
- **`AuthForm.jsx`**: Se encarga de enviar los datos al servidor y recibir el Token. Como objetivo didáctico, **imprime el JWT en la consola** (F12) para que los estudiantes puedan verlo.
- **`App.jsx`**: Actúa como el cerebro. Revisa el `localStorage` cuando recargas la página; si encuentra un token, lo usa para auto-loguear al usuario restaurando su sesión.
- **`ProfileCard.jsx`**: Renderiza los datos privados y tiene la lógica de "Cerrar sesión" que simplemente elimina el token del `localStorage`.

---

## 🚀 Cómo ejecutar el proyecto localmente

Este proyecto requiere que corras dos terminales al mismo tiempo:

**Terminal 1: El Backend**
```bash
cd server
npm install
npm run dev
```

**Terminal 2: El Frontend**
```bash
# Estando en la carpeta raíz del proyecto (TallerJWT)
npm install
npm run dev
```

> **Nota**: Debes configurar tu archivo `server/.env` con tu propia cadena de conexión de MongoDB antes de encender el backend.

---

## ☁️ Guía Paso a Paso: Cómo subir este proyecto a GitHub

El archivo `.gitignore` **está configurado perfectamente** (ignorará la pesada carpeta `node_modules` y ocultará el archivo `.env` para que no expongas las contraseñas de tu base de datos al público).

Sigue estos pasos en tu terminal (en la carpeta principal del proyecto `TallerJWT`) para subirlo a tu cuenta de GitHub:

### Paso 1: Inicializar el repositorio local
Si aún no lo has hecho, convierte tu carpeta en un repositorio Git:
```bash
git init
```

### Paso 2: Preparar todos los archivos
Agrega todos los archivos al área de preparación (staging).
```bash
git add .
```

### Paso 3: Crear el primer "Commit"
Guarda esta versión de tu proyecto con un mensaje descriptivo:
```bash
git commit -m "Primera versión: Flujo completo de autenticación con JWT"
```

### Paso 4: Crear un repositorio en GitHub
1. Entra a [github.com](https://github.com/) e inicia sesión.
2. Ve a la esquina superior derecha, haz clic en el ícono de suma (**+**) y selecciona **New repository**.
3. Ponle un nombre (ej. `taller-jwt-auth`), déjalo como Público o Privado.
4. **MUY IMPORTANTE**: No marques la opción "Add a README file" ni elijas ningún `.gitignore`, ya que tú ya los tienes.
5. Haz clic en **Create repository**.

### Paso 5: Conectar y subir el código
GitHub te mostrará una pantalla con instrucciones. Copia los comandos de la sección que dice *"…or push an existing repository from the command line"*. Deberían ser exactamente estos tres comandos (reemplazando la URL por la tuya):

```bash
# Cambia la rama principal a "main"
git branch -M main

# Conecta tu proyecto local con el de GitHub
git remote add origin https://github.com/TU-USUARIO/taller-jwt-auth.git

# Sube los archivos a la nube
git push -u origin main
```

¡Listo! Si recargas la página de GitHub, verás tu código y este mismo documento README.
