import { useState } from 'react';

// ============================================================
// AuthForm — Formulario de Registro e Inicio de Sesión
// ============================================================
// Este componente maneja ambos flujos de autenticación:
// - Registro: nombre, email, contraseña → POST /api/auth/register
// - Login: email, contraseña → POST /api/auth/login
//
// Al recibir una respuesta exitosa:
// 1. Imprime el token JWT en la consola del navegador
// 2. Almacena el token en localStorage
// 3. Llama al callback onAuthSuccess con los datos

const API_URL = 'http://localhost:5000/api/auth';

function AuthForm({ onAuthSuccess }) {
  // Estado para alternar entre "register" y "login"
  const [mode, setMode] = useState('register');

  // Campos del formulario
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Estado de validación y errores
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  // Validación del lado del cliente
  const validate = () => {
    const newErrors = {};
    if (mode === 'register' && name.trim().length < 3) {
      newErrors.name = 'El nombre debe tener al menos 3 caracteres.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Introduce un correo válido.';
    }
    if (password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres.';
    }
    return newErrors;
  };

  const handleBlur = (field) => {
    setTouched({ ...touched, [field]: true });
    setErrors(validate());
  };

  // Cambiar entre modo registro y login
  const switchMode = (newMode) => {
    setMode(newMode);
    setErrors({});
    setTouched({});
    setApiError('');
  };

  // Enviar el formulario al servidor
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Marcar todos los campos como tocados
    const allTouched = { email: true, password: true };
    if (mode === 'register') allTouched.name = true;
    setTouched(allTouched);

    // Validar
    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);
    setApiError('');

    try {
      // Determinar el endpoint según el modo
      const endpoint = mode === 'register' ? '/register' : '/login';

      // Preparar el body de la petición
      const body = mode === 'register'
        ? { name, email, password }
        : { email, password };

      // Realizar la petición al servidor
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        // Mostrar el error del servidor
        setApiError(data.message || 'Error en la autenticación');
        return;
      }

      // ✅ PASO CLAVE: Mostrar el token JWT en la consola del navegador
      console.log('🔑 Token JWT recibido:', data.token);
      console.log('👤 Datos del usuario:', data.user);

      // Almacenar el token en localStorage para persistir la sesión
      localStorage.setItem('token', data.token);

      // Notificar al componente padre que la autenticación fue exitosa
      onAuthSuccess(data);

    } catch (error) {
      console.error('Error de conexión:', error);
      setApiError('Error de conexión con el servidor. ¿Está el backend corriendo?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="auth" className="signup">
      <div className="container signup-container">
        <h2 className="section-title">
          {mode === 'register' ? 'Crear Cuenta' : 'Iniciar Sesión'}
        </h2>

        {/* Pestañas para alternar entre Registro y Login */}
        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => switchMode('register')}
          >
            Registrarse
          </button>
          <button
            type="button"
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => switchMode('login')}
          >
            Iniciar Sesión
          </button>
        </div>

        {/* Mensaje de error del servidor */}
        {apiError && (
          <div className="api-error-message">
            {apiError}
          </div>
        )}

        <form className="signup-form" onSubmit={handleSubmit} noValidate>

          {/* Campo de nombre (solo en modo registro) */}
          {mode === 'register' && (
            <div className="form-group">
              <label htmlFor="auth-name">Nombre completo</label>
              <input
                type="text"
                id="auth-name"
                placeholder="Ej. Juan Pérez"
                className={touched.name ? (errors.name ? 'input-error' : 'input-success') : ''}
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => handleBlur('name')}
              />
              {touched.name && (
                <small className={`error-msg ${errors.name ? 'error' : 'success'}`}>
                  {errors.name || '✓ Correcto'}
                </small>
              )}
            </div>
          )}

          {/* Campo de email */}
          <div className="form-group">
            <label htmlFor="auth-email">Correo electrónico</label>
            <input
              type="email"
              id="auth-email"
              placeholder="tucorreo@ejemplo.com"
              className={touched.email ? (errors.email ? 'input-error' : 'input-success') : ''}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => handleBlur('email')}
            />
            {touched.email && (
              <small className={`error-msg ${errors.email ? 'error' : 'success'}`}>
                {errors.email || '✓ Correo válido'}
              </small>
            )}
          </div>

          {/* Campo de contraseña */}
          <div className="form-group">
            <label htmlFor="auth-password">Contraseña</label>
            <input
              type="password"
              id="auth-password"
              placeholder="Mínimo 6 caracteres"
              className={touched.password ? (errors.password ? 'input-error' : 'input-success') : ''}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => handleBlur('password')}
            />
            {touched.password && (
              <small className={`error-msg ${errors.password ? 'error' : 'success'}`}>
                {errors.password || '✓ Contraseña válida'}
              </small>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-submit"
            disabled={loading}
          >
            {loading
              ? 'Procesando...'
              : mode === 'register' ? 'Registrarme' : 'Iniciar Sesión'
            }
          </button>
        </form>
      </div>
    </section>
  );
}

export default AuthForm;
