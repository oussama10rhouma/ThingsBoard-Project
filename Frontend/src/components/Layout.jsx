import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import './Layout.css';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();

  const menuItems = [
    {
      path: '/',
      icon: '🏠',
      label: 'Dashboard',
      description: 'Vue d\'ensemble'
    },
    {
      path: '/fall-detection',
      icon: '🚨',
      label: 'Détection de Chute',
      description: 'PARTIE 1 - Accéléromètre + Gyroscope'
    },
    {
      path: '/geofencing',
      icon: '📍',
      label: 'Geofencing',
      description: 'PARTIE 2 - GPS (à venir)',
      disabled: true
    },
    {
      path: '/audio-analysis',
      icon: '🎤',
      label: 'Analyse Audio',
      description: 'PARTIE 3 - Microphone (à venir)',
      disabled: true
    },
    {
      path: '/immobility',
      icon: '⏱️',
      label: 'Immobilité',
      description: 'PARTIE 4 - Homme à Terre (à venir)',
      disabled: true
    }
  ];

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-icon">🔷</span>
            {sidebarOpen && <span className="logo-text">ThingsBoard IoT</span>}
          </div>
          <button 
            className="toggle-btn" 
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? '◀' : '▶'}
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''} ${item.disabled ? 'disabled' : ''}`}
              onClick={(e) => item.disabled && e.preventDefault()}
            >
              <span className="nav-icon">{item.icon}</span>
              {sidebarOpen && (
                <div className="nav-content">
                  <span className="nav-label">{item.label}</span>
                  <span className="nav-description">{item.description}</span>
                </div>
              )}
              {item.disabled && sidebarOpen && (
                <span className="coming-soon">Bientôt</span>
              )}
            </Link>
          ))}
        </nav>

        {sidebarOpen && (
          <div className="sidebar-footer">
            <div className="user-info">
              <div className="user-avatar">👤</div>
              <div className="user-details">
                <div className="user-name">Utilisateur</div>
                <div className="user-role">Admin</div>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
