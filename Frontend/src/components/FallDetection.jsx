import { useState, useEffect, useRef } from 'react';
import './FallDetection.css';

const FallDetection = () => {
  const [devices, setDevices] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState('Déconnecté');
  const [lastUpdate, setLastUpdate] = useState(null);
  const wsRef = useRef(null);

  useEffect(() => {
    // Connexion WebSocket au backend
    const connectWebSocket = () => {
      const ws = new WebSocket('ws://localhost:8000/ws/telemetry');
      
      ws.onopen = () => {
        console.log('✅ Connecté au backend WebSocket');
        setConnectionStatus('Connecté');
      };

      ws.onmessage = (event) => {
        const message = JSON.parse(event.data);
        if (message.type === 'telemetry_update') {
          setDevices(message.data);
          setLastUpdate(new Date().toLocaleTimeString());
        }
      };

      ws.onerror = (error) => {
        console.error('❌ Erreur WebSocket:', error);
        setConnectionStatus('Erreur');
      };

      ws.onclose = () => {
        console.log('🔌 Connexion WebSocket fermée');
        setConnectionStatus('Déconnecté');
        // Reconnexion automatique après 3 secondes
        setTimeout(connectWebSocket, 3000);
      };

      wsRef.current = ws;
    };

    connectWebSocket();

    // Nettoyage à la destruction du composant
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  // Fonction pour extraire une valeur de télémétrie
  const getTelemetryValue = (telemetry, key) => {
    if (telemetry[key] && telemetry[key].length > 0) {
      return parseFloat(telemetry[key][0].value).toFixed(2);
    }
    return 'N/A';
  };

  return (
    <div className="fall-detection-container">
      <header className="header">
        <h1>🚨 Détection de Chute en Temps Réel</h1>
        <div className="status-bar">
          <span className={`status ${connectionStatus === 'Connecté' ? 'connected' : 'disconnected'}`}>
            {connectionStatus === 'Connecté' ? '🟢' : '🔴'} {connectionStatus}
          </span>
          {lastUpdate && <span className="last-update">Dernière mise à jour: {lastUpdate}</span>}
        </div>
      </header>

      <div className="devices-grid">
        {devices.length === 0 ? (
          <div className="no-devices">
            <p>⏳ En attente de données des devices...</p>
            <p>Assurez-vous que le backend est lancé et que les devices envoient des données.</p>
          </div>
        ) : (
          devices.map((device) => {
            const fallAnalysis = device.fall_analysis || {};
            const isFallDetected = fallAnalysis.fall_detected;
            const fallScore = fallAnalysis.fall_score || 0;

            return (
              <div 
                key={device.device_id} 
                className={`device-card ${isFallDetected ? 'alert-critical' : ''}`}
              >
                {/* En-tête du device */}
                <div className="device-header">
                  <h2>👤 {device.device_name || 'Device Inconnu'}</h2>
                  <span className="device-id">{device.device_id?.substring(0, 8)}</span>
                </div>

                {/* Alerte de chute */}
                {isFallDetected && (
                  <div className="fall-alert">
                    <div className="alert-icon">⚠️</div>
                    <div className="alert-text">
                      <strong>CHUTE DÉTECTÉE !</strong>
                      <p>Niveau: {fallAnalysis.alert_level}</p>
                    </div>
                  </div>
                )}

                {/* Score de chute */}
                <div className="fall-score-section">
                  <h3>Score de Chute</h3>
                  <div className="score-display">
                    <span className={`score-value ${fallScore >= 70 ? 'danger' : fallScore >= 40 ? 'warning' : 'safe'}`}>
                      {fallScore}
                    </span>
                    <span className="score-max">/ 100</span>
                  </div>
                  <div className="progress-bar">
                    <div 
                      className={`progress-fill ${fallScore >= 70 ? 'danger' : fallScore >= 40 ? 'warning' : 'safe'}`}
                      style={{ width: `${Math.min(fallScore, 100)}%` }}
                    ></div>
                  </div>
                </div>

                {/* Données des capteurs */}
                <div className="sensors-grid">
                  <div className="sensor-card">
                    <div className="sensor-icon">📊</div>
                    <div className="sensor-info">
                      <h4>Accéléromètre</h4>
                      <p className="sensor-value">{fallAnalysis.accel_magnitude || '0'} m/s²</p>
                      <p className="sensor-status">
                        {fallAnalysis.accel_magnitude > 20 ? '⚠️ Choc détecté' : '✅ Normal'}
                      </p>
                    </div>
                  </div>

                  <div className="sensor-card">
                    <div className="sensor-icon">🔄</div>
                    <div className="sensor-info">
                      <h4>Gyroscope</h4>
                      <p className="sensor-value">{fallAnalysis.gyro_roll || '0'}°</p>
                      <p className="sensor-status">
                        {fallAnalysis.gyro_roll > 80 ? '⚠️ Basculement' : '✅ Stable'}
                      </p>
                    </div>
                  </div>

                  <div className="sensor-card">
                    <div className="sensor-icon">💡</div>
                    <div className="sensor-info">
                      <h4>Lumière</h4>
                      <p className="sensor-value">{fallAnalysis.light_lux || '0'} lux</p>
                      <p className="sensor-status">
                        {fallAnalysis.light_lux < 10 ? '⚠️ Obscurité' : '✅ Lumineux'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Timestamp */}
                <div className="device-footer">
                  <span className="timestamp">
                    ⏱️ {new Date(device.timestamp).toLocaleString('fr-FR')}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default FallDetection;
