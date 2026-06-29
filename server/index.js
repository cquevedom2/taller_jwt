// ============================================================
// TallerJWT - Servidor Backend (Express + MongoDB Atlas + JWT)
// ============================================================
// Este archivo contiene toda la lógica del servidor:
// 1. Configuración de Express y middlewares
// 2. Conexión a MongoDB Atlas
// 3. Modelo de Usuario (Mongoose)
// 4. Middleware de autenticación JWT
// 5. Rutas de autenticación (register, login, profile)
// ============================================================

import express from 'express';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import dotenv from 'dotenv';

// Cargar variables de entorno desde el archivo .env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ============================================================
// MIDDLEWARES GLOBALES
// ============================================================

// Permitir que Express interprete JSON en el body de las peticiones
app.use(express.json());

// Configurar CORS para permitir peticiones desde el frontend (Vite)
app.use(cors({
  origin: 'http://localhost:5173'
}));

// ============================================================
// CONEXIÓN A MONGODB ATLAS
// ============================================================

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Conectado a MongoDB Atlas'))
  .catch((err) => console.error('❌ Error conectando a MongoDB:', err.message));

// ============================================================
// MODELO DE USUARIO (Mongoose)
// ============================================================
// Definimos el esquema del usuario con validaciones básicas.
// La contraseña se almacena hasheada (nunca en texto plano).

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    minlength: [3, 'El nombre debe tener al menos 3 caracteres']
  },
  email: {
    type: String,
    required: [true, 'El email es obligatorio'],
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: [true, 'La contraseña es obligatoria'],
    minlength: [6, 'La contraseña debe tener al menos 6 caracteres']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const User = mongoose.model('User', userSchema);

// ============================================================
// MIDDLEWARE DE AUTENTICACIÓN JWT
// ============================================================
// Este middleware verifica que la petición tenga un token válido.
// Se usa en las rutas protegidas (como /api/auth/profile).
//
// Flujo:
// 1. Extraer el token del header "Authorization: Bearer <token>"
// 2. Verificar la firma y expiración con jwt.verify()
// 3. Si es válido, adjuntar el ID del usuario a req.userId
// 4. Si no es válido, rechazar con error 401

const authMiddleware = (req, res, next) => {
  // Obtener el header de autorización
  const authHeader = req.headers.authorization;

  // Verificar que el header exista y tenga el formato correcto
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Acceso denegado. No se proporcionó token'
    });
  }

  // Extraer solo el token (quitar "Bearer ")
  const token = authHeader.split(' ')[1];

  try {
    // Verificar el token con la clave secreta
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Adjuntar el ID del usuario al objeto request
    req.userId = decoded.id;

    // Continuar al siguiente middleware/ruta
    next();
  } catch (error) {
    return res.status(401).json({
      message: 'Token inválido o expirado'
    });
  }
};

// ============================================================
// RUTAS DE AUTENTICACIÓN
// ============================================================

// Ruta base para comprobar que la API funciona
app.get('/', (req, res) => {
  res.send(`
    <div style="font-family: system-ui, sans-serif; text-align: center; padding: 50px;">
      <h2>✅ La API del Taller de JWT está funcionando</h2>
      <p>Servidor conectado a MongoDB correctamente.</p>
      <p>Los endpoints disponibles son:</p>
      <code>POST /api/auth/register</code><br>
      <code>POST /api/auth/login</code><br>
      <code>GET /api/auth/profile</code>
    </div>
  `);
});

// ----------------------------------------------------------
// POST /api/auth/register — Registrar un nuevo usuario
// ----------------------------------------------------------
// 1. Recibe name, email, password del body
// 2. Valida que los campos estén presentes
// 3. Verifica que el email no esté registrado
// 4. Hashea la contraseña con bcrypt
// 5. Crea el usuario en MongoDB
// 6. Genera un token JWT con expiración de 1 hora
// 7. Retorna el token y los datos del usuario (sin contraseña)

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validar campos obligatorios
    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Todos los campos son obligatorios'
      });
    }

    // Validar longitud mínima de contraseña
    if (password.length < 6) {
      return res.status(400).json({
        message: 'La contraseña debe tener al menos 6 caracteres'
      });
    }

    // Verificar si el email ya está registrado
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        message: 'El correo electrónico ya está registrado'
      });
    }

    // Hashear la contraseña (10 rondas de sal)
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear el nuevo usuario en la base de datos
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword
    });

    // Generar el token JWT (expira en 1 hora)
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Responder con el token y los datos del usuario (sin contraseña)
    res.status(201).json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt
      }
    });

  } catch (error) {
    console.error('Error en registro:', error.message);
    res.status(500).json({
      message: 'Error interno del servidor'
    });
  }
});

// ----------------------------------------------------------
// POST /api/auth/login — Iniciar sesión
// ----------------------------------------------------------
// 1. Recibe email y password del body
// 2. Busca el usuario por email
// 3. Compara la contraseña con bcrypt
// 4. Si es correcto, genera un nuevo token JWT
// 5. Retorna el token y los datos del usuario

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validar campos obligatorios
    if (!email || !password) {
      return res.status(400).json({
        message: 'Email y contraseña son obligatorios'
      });
    }

    // Buscar el usuario por email
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Mensaje genérico para no revelar qué campo es incorrecto
      return res.status(401).json({
        message: 'Credenciales inválidas'
      });
    }

    // Comparar la contraseña proporcionada con la hasheada
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: 'Credenciales inválidas'
      });
    }

    // Generar un nuevo token JWT (expira en 1 hora)
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Responder con el token y los datos del usuario (sin contraseña)
    res.json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt
      }
    });

  } catch (error) {
    console.error('Error en login:', error.message);
    res.status(500).json({
      message: 'Error interno del servidor'
    });
  }
});

// ----------------------------------------------------------
// GET /api/auth/profile — Obtener perfil (RUTA PROTEGIDA)
// ----------------------------------------------------------
// Esta ruta requiere un token JWT válido.
// El middleware authMiddleware se encarga de verificar el token
// y adjuntar el ID del usuario a req.userId.
//
// Flujo:
// 1. El middleware verifica el token
// 2. Si es válido, busca el usuario por ID en MongoDB
// 3. Retorna los datos del perfil (sin contraseña)

app.get('/api/auth/profile', authMiddleware, async (req, res) => {
  try {
    // Buscar el usuario por ID (excluyendo la contraseña)
    const user = await User.findById(req.userId).select('-password');

    if (!user) {
      return res.status(404).json({
        message: 'Usuario no encontrado'
      });
    }

    // Retornar los datos del perfil
    res.json({ user });

  } catch (error) {
    console.error('Error obteniendo perfil:', error.message);
    res.status(500).json({
      message: 'Error interno del servidor'
    });
  }
});

// ============================================================
// INICIAR EL SERVIDOR
// ============================================================

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});
