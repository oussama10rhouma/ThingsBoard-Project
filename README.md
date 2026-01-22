# 🚀 Projet ThingsBoard IoT - Système de Détection Multi-Capteurs

Système de surveillance et détection en temps réel utilisant ThingsBoard Cloud, un backend Python (FastAPI) et un frontend React moderne avec dashboard interactif.

## 📋 Table des Matières

- [Vue d'ensemble](#vue-densemble)
- [Architecture](#architecture)
- [Fonctionnalités](#fonctionnalités)
- [Technologies](#technologies)
- [Installation](#installation)
- [Configuration](#configuration)
- [Utilisation](#utilisation)
- [Structure du Projet](#structure-du-projet)
- [Développement](#développement)

## 🎯 Vue d'ensemble

Ce projet implémente un système de surveillance IoT complet avec 4 parties principales :

1. **✅ PARTIE 1 - Détection de Chute** (Actif)
   - Accéléromètre + Gyroscope + Capteur de lumière
   - Calcul du Fall Score en temps réel
   - Alertes automatiques (Critical)
   - WebSocket pour mise à jour temps réel

2. **🔜 PARTIE 2 - Geofencing GPS** (À venir)
   - Détection d'intrusion dans zones interdites
   - Gestion de zones géographiques

3. **🔜 PARTIE 3 - Analyse Audio** (À venir)
   - Détection ventage batterie
   - Exposition sonore excessive

4. **🔜 PARTIE 4 - Détection Immobilité** (À venir)
   - Alerte homme à terre prolongé
   - Surveillance post-chute

## 🏗️ Architecture

```
Capteurs Mobile (Sensor Logger)
         ↓
ThingsBoard Cloud (HTTPS)
         ↓
Backend Python (FastAPI)
    ↓        ↓
 REST API  WebSocket
         ↓
Frontend React (Dashboard)
```

### Flux de Données

1. Les capteurs du portable envoient des données JSON à ThingsBoard Cloud
2. Le backend Python récupère les données via l'API ThingsBoard REST
3. Le backend calcule le Fall Score et détecte les chutes
4. Les données enrichies sont envoyées au frontend via WebSocket
5. Le dashboard affiche les données en temps réel avec alertes visuelles

## ✨ Fonctionnalités

### Backend (Python + FastAPI)

- ✅ Connexion sécurisée à ThingsBoard Cloud (HTTPS)
- ✅ Authentification JWT avec rafraîchissement automatique
- ✅ Récupération télémétrie des devices
- ✅ Calcul du Fall Score (algorithme multi-critères)
- ✅ Détection automatique de chute (seuil ≥ 70/100)
- ✅ WebSocket temps réel (mise à jour toutes les 2 secondes)
- ✅ API REST complète
- ✅ CORS configuré pour frontend
- ✅ Endpoints de debug

### Frontend (React + Vite)

- ✅ Dashboard moderne avec sidebar
- ✅ Navigation multi-pages (React Router)
- ✅ Page d'accueil avec statistiques
- ✅ Interface détection de chute en temps réel
- ✅ Affichage des capteurs (Accéléromètre, Gyroscope, Lumière)
- ✅ Barre de progression du Fall Score
- ✅ Alertes visuelles animées
- ✅ Design responsive
- ✅ Reconnexion WebSocket automatique
- ✅ Indicateur de statut de connexion

## 🛠️ Technologies

### Backend

- **Python 3.13+**
- **FastAPI** - Framework web asynchrone
- **Uvicorn** - Serveur ASGI
- **WebSockets** - Communication temps réel
- **Requests** - Client HTTP pour ThingsBoard API
- **Python-dotenv** - Gestion variables d'environnement
- **Pydantic** - Validation de données

### Frontend

- **React 18+** - Bibliothèque UI
- **Vite** - Build tool moderne
- **React Router v6** - Navigation SPA
- **WebSocket API** - Temps réel
- **CSS3** - Styles avec animations

### Infrastructure

- **ThingsBoard Cloud** - Plateforme IoT
- **Sensor Logger** - Application mobile (Android/iOS)

## 📦 Installation

### Prérequis

- **Python 3.8+** installé
- **Node.js 18+** et npm installés
- Compte **ThingsBoard Cloud** (gratuit)
- Application **Sensor Logger** sur mobile

### 1. Cloner le projet

```bash
git clone <repository-url>
cd ThingsBoard-Project
```

### 2. Installation Backend

```bash
cd Backend

# Créer environnement virtuel
python -m venv venv

# Activer l'environnement
# Windows
venv\Scripts\activate
# Linux/Mac
source venv/bin/activate

# Installer dépendances
pip install -r requirements.txt
```

### 3. Installation Frontend

```bash
cd Frontend

# Installer dépendances
npm install
```

## ⚙️ Configuration

### Backend - Fichier `.env`

Créer le fichier `Backend/.env` :

```bash
cd Backend
```

Créer/Modifier `Backend/.env` avec vos informations ThingsBoard :

```env
# Configuration ThingsBoard Cloud
THINGSBOARD_HOST=thingsboard.cloud
THINGSBOARD_PORT=443
THINGSBOARD_USERNAME=votre_email@example.com
THINGSBOARD_PASSWORD=votre_mot_de_passe

# Configuration du serveur backend
BACKEND_HOST=0.0.0.0
BACKEND_PORT=8000
```

### ThingsBoard Cloud - Device Setup

1. Créer un compte sur [ThingsBoard Cloud](https://thingsboard.cloud)
2. Créer un nouveau Device (ex: "test")
3. Copier l'**Access Token** du device
4. Le configurer dans Sensor Logger

### Sensor Logger - Configuration Mobile

1. Installer **Sensor Logger** depuis Play Store / App Store
2. Activer les capteurs :
   - ✅ Accelerometer (max sampling)
   - ✅ Gyroscope (max sampling)
   - ✅ Light
3. Configurer HTTP Push :
   - URL: `https://thingsboard.cloud/api/v1/VOTRE_ACCESS_TOKEN/telemetry`
   - Method: POST
   - Enable HTTP Push: ON
   - Batch Period: 1s ou 200ms
4. Start Recording

## 🚀 Utilisation

### Démarrer le Backend

```bash
cd Backend
venv\Scripts\activate  # Windows
uvicorn main:app --reload
```

Le backend démarre sur `http://localhost:8000`

**Endpoints disponibles :**
- `GET /` - Page de test
- `GET /health` - Vérification état
- `GET /api/devices` - Liste des devices
- `GET /api/telemetry` - Télémétrie avec Fall Score
- `GET /api/telemetry/raw` - Données brutes (debug)
- `GET /docs` - Documentation Swagger interactive
- `WS /ws/telemetry` - WebSocket temps réel

### Démarrer le Frontend

```bash
cd Frontend
npm run dev
```

Le frontend démarre sur `http://localhost:5173`

### Tester le Système

1. **Backend actif** : Vérifier `http://localhost:8000/health`
2. **Frontend actif** : Ouvrir `http://localhost:5173`
3. **Mobile** : Démarrer l'enregistrement dans Sensor Logger
4. **Dashboard** : Naviguer vers "Détection de Chute"
5. **Simuler chute** : Secouer violemment le téléphone + couvrir capteur de lumière

## 📁 Structure du Projet

```
ThingsBoard-Project/
├── Backend/
│   ├── main.py                    # API FastAPI principale
│   ├── thingsboard_client.py      # Client ThingsBoard + Fall Score
│   ├── requirements.txt           # Dépendances Python
│   ├── .env.example              # Template configuration
│   ├── .env                      # Configuration (non versionné)
│   ├── .gitignore
│   └── README.md
│
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.jsx        # Layout avec Sidebar
│   │   │   ├── Layout.css
│   │   │   ├── Home.jsx          # Page d'accueil Dashboard
│   │   │   ├── Home.css
│   │   │   ├── FallDetection.jsx # PARTIE 1 - Détection Chute
│   │   │   └── FallDetection.css
│   │   ├── App.jsx               # Router principal
│   │   ├── App.css
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
│
├── .gitignore
└── README.md
```

## 🔧 Développement

### Algorithme de Détection de Chute

**Score calculé sur 100 points :**

```python
Fall Score = Accélération (40 pts) + Basculement (40 pts) + Obscurité (20 pts)

Critères :
- accel_magnitude > 20 m/s² → jusqu'à 40 points
- gyro_roll > 80° → jusqu'à 40 points
- light_lux < 10 lux → jusqu'à 20 points

Détection : Fall Score ≥ 70 → FALL_DETECTED = true
```

### Format des Données WebSocket

```json
{
  "type": "telemetry_update",
  "data": [{
    "device_id": "...",
    "device_name": "test",
    "telemetry": {
      "light_lux": [{"value": 5, "ts": 1234567890}],
      "accelerometer": [...],
      "gyroscope": [...]
    },
    "fall_analysis": {
      "fall_score": 85.5,
      "fall_detected": true,
      "accel_magnitude": 23.4,
      "gyro_roll": 85,
      "light_lux": 5,
      "alert_level": "CRITICAL"
    },
    "timestamp": "2026-01-22T12:00:00"
  }]
}
```

### Ajouter une Nouvelle Fonctionnalité

1. Créer le composant dans `Frontend/src/components/`
2. Ajouter la route dans `App.jsx`
3. Ajouter l'entrée dans le menu du `Layout.jsx`
4. Implémenter la logique backend si nécessaire

### Debug

**Backend :**
```bash
# Logs en direct dans le terminal uvicorn
# Endpoint debug : http://localhost:8000/api/telemetry/raw
```

**Frontend :**
```javascript
// Console Chrome (F12)
// Les logs WebSocket apparaissent automatiquement
```

## 🐛 Problèmes Connus

### Capteurs Inertiels Non Envoyés

**Symptôme :** Seul le capteur de lumière envoie des données

**Solutions :**
1. Vérifier que les toggles sont activés (rouge) dans Sensor Logger
2. Démarrer un enregistrement (Start Recording)
3. Essayer avec un autre portable
4. Utiliser MQTT au lieu de HTTP Push
5. Tester avec IoT MQTT Panel

### WebSocket se Ferme

**Symptôme :** `Cannot call "send" once a close message has been sent`

**Solution :** Redémarrer le backend (Ctrl+C puis relancer)

## 📝 TODO / Roadmap

- [ ] PARTIE 2 - Geofencing GPS
- [ ] PARTIE 3 - Analyse Audio et Ventage Batterie
- [ ] PARTIE 4 - Détection Immobilité Post-Chute
- [ ] Système d'email automatique (SMTP)
- [ ] Historique des alertes
- [ ] Export des données (CSV/JSON)
- [ ] Authentification utilisateur
- [ ] Multi-tenant support
- [ ] Tests unitaires et d'intégration
- [ ] Docker Compose pour déploiement
- [ ] Documentation API complète

## 👥 Contribution

1. Fork le projet
2. Créer une branche (`git checkout -b feature/nouvelle-fonctionnalite`)
3. Commit les changements (`git commit -m 'Ajout nouvelle fonctionnalité'`)
4. Push vers la branche (`git push origin feature/nouvelle-fonctionnalite`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT.

## 📧 Contact

Pour toute question ou suggestion, n'hésitez pas à ouvrir une issue.

---

**Projet réalisé dans le cadre d'un système de surveillance IoT avec ThingsBoard** 🚀
