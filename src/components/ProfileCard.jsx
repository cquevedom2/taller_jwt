// ============================================================
// ProfileCard — Tarjeta de Perfil del Usuario
// ============================================================
// Este componente se muestra cuando el usuario está autenticado.
// Recibe los datos del usuario como prop y una función para
// manejar el cierre de sesión.

function ProfileCard({ user, onLogout }) {
  // Formatear la fecha a un formato legible en español
  const formattedDate = new Date(user.createdAt).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <section id="profile" className="profile">
      <div className="container profile-container">
        <h2 className="section-title">Mi Perfil</h2>
        
        <div className="profile-card">
          <div className="profile-header">
            <div className="profile-avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="profile-title">
              <h3>{user.name}</h3>
              <p className="profile-role">Usuario Autenticado</p>
            </div>
          </div>

          <div className="profile-body">
            <div className="profile-info-item">
              <span className="info-label">Email:</span>
              <span className="info-value">{user.email}</span>
            </div>
            
            <div className="profile-info-item">
              <span className="info-label">Miembro desde:</span>
              <span className="info-value">{formattedDate}</span>
            </div>
            
            <div className="profile-info-item">
              <span className="info-label">ID de Usuario:</span>
              <span className="info-value">{user._id}</span>
            </div>
          </div>

          <div className="profile-actions">
            <button 
              className="btn btn-secondary btn-logout" 
              onClick={onLogout}
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProfileCard;
