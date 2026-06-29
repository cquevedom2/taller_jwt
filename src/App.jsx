import { useState, useEffect } from 'react';
import Header from './components/Header'
import Hero from './components/Hero'
import Features from './components/Features'
import AuthForm from './components/AuthForm'
import ProfileCard from './components/ProfileCard'
import Footer from './components/Footer'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check for existing token on mount to restore session (FR-015)
  useEffect(() => {
    const checkSession = async () => {
      const token = localStorage.getItem('token');
      
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch('http://localhost:5000/api/auth/profile', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setIsAuthenticated(true);
          setUser(data.user);
          console.log('✅ Sesión restaurada con token existente. Perfil obtenido con token:', data.user);
        } else {
          // Token is invalid or expired
          localStorage.removeItem('token');
          setIsAuthenticated(false);
          setUser(null);
        }
      } catch (error) {
        console.error('Error al verificar sesión:', error);
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, []);

  const handleAuthSuccess = (data) => {
    setIsAuthenticated(true);
    setUser(data.user);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    setUser(null);
    console.log('👋 Sesión cerrada exitosamente');
  };

  return (
    <>
      <Header />
      <main>
        <Hero />
        <Features />
        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px' }}>Cargando sesión...</div>
        ) : isAuthenticated && user ? (
          <ProfileCard user={user} onLogout={handleLogout} />
        ) : (
          <AuthForm onAuthSuccess={handleAuthSuccess} />
        )}
      </main>
      <Footer />
    </>
  );
}

export default App;
