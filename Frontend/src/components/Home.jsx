import { useState, useEffect } from 'react';
import './Home.css';

const Home = () => {
  const [stats, setStats] = useState({
    totalDevices: 0,
    activeDevices: 0,
    alerts: 0,
    uptime: '0h'
  });

  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    // Simuler des statistiques (à remplacer par vraies données du backend)
    setStats({
      totalDevices: 1,
      activeDevices: 1,
      alerts: 0,
      uptime: '2h 15m'
    });

    setRecentActivity([
      {
        id: 1,
        type: 'info',
        message: 'Connexion établie avec ThingsBoard Cloud',
        time: 'Il y a 5 minutes'
      },
      {
        id: 2,
        type: 'success',
        message: 'Backend Python démarré avec succès',
        time: 'Il y a 15 minutes'
      }
    ]);
  }, []);

  const features = [
    {
      icon: '🚨',
      title: 'Détection de Chute',
      status: 'Actif',
      description: 'Surveillance en temps réel avec accéléromètre et gyroscope',
      route: '/fall-detection',
      color: '#667eea'
    },
    {
      icon: '📍',
      title: 'Geofencing GPS',
      status: 'À venir',
      description: 'Détection d\'intrusion dans les zones interdites',
      disabled: true,
      color: '#f093fb'
    },
    {
      icon: '🎤',
      title: 'Analyse Audio',
      status: 'À venir',
      description: 'Détection ventage batterie et exposition sonore',
      disabled: true,
      color: '#4facfe'
    },
    {
      icon: '⏱️',
      title: 'Détection Immobilité',
      status: 'À venir',
      description: 'Alerte homme à terre prolongé',
      disabled: true,
      color: '#43e97b'
    }
  ];

  return (
    <div className="home-container">
      {/* Header */}
      <header className="home-header">
        <div className="header-content">
          <h1>🎯 Tableau de Bord IoT</h1>
          <p>Système de surveillance et détection en temps réel</p>
        </div>
        <div className="header-actions">
          <div className="connection-status online">
            <span className="status-dot"></span>
            <span>Connecté</span>
          </div>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📱</div>
          <div className="stat-content">
            <div className="stat-value">{stats.totalDevices}</div>
            <div className="stat-label">Devices Total</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <div className="stat-value">{stats.activeDevices}</div>
            <div className="stat-label">Devices Actifs</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⚠️</div>
          <div className="stat-content">
            <div className="stat-value">{stats.alerts}</div>
            <div className="stat-label">Alertes Actives</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⏰</div>
          <div className="stat-content">
            <div className="stat-value">{stats.uptime}</div>
            <div className="stat-label">Temps Actif</div>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="section">
        <h2 className="section-title">🚀 Fonctionnalités</h2>
        <div className="features-grid">
          {features.map((feature, index) => (
            <div 
              key={index} 
              className={`feature-card ${feature.disabled ? 'disabled' : ''}`}
              style={{ borderLeft: `4px solid ${feature.color}` }}
            >
              <div className="feature-header">
                <span className="feature-icon">{feature.icon}</span>
                <span className={`feature-status ${feature.status === 'Actif' ? 'active' : 'coming'}`}>
                  {feature.status}
                </span>
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              {!feature.disabled && (
                <a href={feature.route} className="feature-link">
                  Accéder →
                </a>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Activity Feed */}
      <div className="section">
        <h2 className="section-title">📋 Activité Récente</h2>
        <div className="activity-feed">
          {recentActivity.length === 0 ? (
            <div className="no-activity">
              <p>Aucune activité récente</p>
            </div>
          ) : (
            recentActivity.map((activity) => (
              <div key={activity.id} className={`activity-item ${activity.type}`}>
                <div className="activity-icon">
                  {activity.type === 'success' ? '✅' : 
                   activity.type === 'warning' ? '⚠️' : 
                   activity.type === 'error' ? '❌' : 'ℹ️'}
                </div>
                <div className="activity-content">
                  <div className="activity-message">{activity.message}</div>
                  <div className="activity-time">{activity.time}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Quick Info */}
      <div className="info-banner">
        <div className="info-icon">💡</div>
        <div className="info-content">
          <strong>Projet ThingsBoard IoT</strong>
          <p>Système de détection et surveillance multi-capteurs en temps réel</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
