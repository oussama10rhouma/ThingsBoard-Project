# Backend ThingsBoard - API Python

Backend simple en Python pour consommer les données de ThingsBoard en temps réel.

## 🚀 Installation

1. Créer un environnement virtuel Python:
```bash
python -m venv venv
```

2. Activer l'environnement virtuel:
```bash
# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

3. Installer les dépendances:
```bash
pip install -r requirements.txt
```

4. Configurer les variables d'environnement:
```bash
# Copier le fichier d'exemple
copy .env.example .env

# Éditer .env avec vos informations ThingsBoard
```

## ⚙️ Configuration

Modifier le fichier `.env` avec vos paramètres ThingsBoard:

```env
THINGSBOARD_HOST=localhost
THINGSBOARD_PORT=8080
THINGSBOARD_USERNAME=tenant@thingsboard.org
THINGSBOARD_PASSWORD=tenant
```

## 🏃 Lancer le serveur

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Le serveur sera accessible sur: `http://localhost:8000`

## 📡 Endpoints disponibles

### REST API

- `GET /` - Test de l'API
- `GET /health` - Vérification de l'état
- `GET /api/devices` - Liste de tous les devices
- `GET /api/devices/{device_id}/telemetry` - Télémétrie d'un device spécifique
- `GET /api/telemetry` - Télémétrie de tous les devices

### WebSocket

- `ws://localhost:8000/ws/telemetry` - Stream temps réel de la télémétrie

## 📝 Exemple d'utilisation

### Test avec curl:
```bash
curl http://localhost:8000/api/telemetry
```

### Test WebSocket avec JavaScript:
```javascript
const ws = new WebSocket('ws://localhost:8000/ws/telemetry');

ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    console.log('Données reçues:', data);
};
```

## 📚 Documentation interactive

Une fois le serveur lancé, accéder à la documentation Swagger:
- `http://localhost:8000/docs` - Interface Swagger UI
- `http://localhost:8000/redoc` - Documentation ReDoc
