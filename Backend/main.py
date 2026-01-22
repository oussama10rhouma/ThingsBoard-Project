"""
API Backend simple avec FastAPI pour exposer les données ThingsBoard
"""
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from typing import List
import asyncio
import json
import os
from dotenv import load_dotenv
from thingsboard_client import ThingsBoardClient

# Charger les variables d'environnement
load_dotenv()

app = FastAPI(title="ThingsBoard Backend API", version="1.0.0")

# Configuration CORS pour permettre l'accès depuis le frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Client ThingsBoard
tb_client = ThingsBoardClient(
    host=os.getenv("THINGSBOARD_HOST", "localhost"),
    port=int(os.getenv("THINGSBOARD_PORT", "8080")),
    username=os.getenv("THINGSBOARD_USERNAME", "tenant@thingsboard.org"),
    password=os.getenv("THINGSBOARD_PASSWORD", "tenant")
)

# Liste des connexions WebSocket actives
active_connections: List[WebSocket] = []


@app.get("/")
async def root():
    """Endpoint de test"""
    return {"message": "Backend ThingsBoard API en cours d'exécution"}


@app.get("/health")
async def health_check():
    """Vérifier l'état du serveur"""
    return {"status": "ok", "service": "thingsboard-backend"}


@app.get("/api/devices")
async def get_devices():
    """Récupérer la liste de tous les devices"""
    try:
        devices = tb_client.get_all_devices()
        return {"success": True, "count": len(devices), "devices": devices}
    except Exception as e:
        return {"success": False, "error": str(e)}


@app.get("/api/devices/{device_id}/telemetry")
async def get_device_telemetry(device_id: str):
    """Récupérer la télémétrie d'un device spécifique"""
    try:
        telemetry = tb_client.get_device_telemetry(device_id)
        return {"success": True, "device_id": device_id, "telemetry": telemetry}
    except Exception as e:
        return {"success": False, "error": str(e)}


@app.get("/api/telemetry")
async def get_all_telemetry():
    """Récupérer la télémétrie de tous les devices"""
    try:
        data = tb_client.get_all_devices_telemetry()
        return {"success": True, "count": len(data), "data": data}
    except Exception as e:
        return {"success": False, "error": str(e)}


@app.get("/api/telemetry/raw")
async def get_raw_telemetry():
    """Récupérer les données brutes de ThingsBoard (pour debug)"""
    try:
        devices = tb_client.get_all_devices()
        result = []
        for device in devices:
            device_id = device.get("id", {}).get("id")
            telemetry = tb_client.get_device_telemetry(device_id)
            result.append({
                "device_name": device.get("name"),
                "device_id": device_id,
                "raw_telemetry": telemetry
            })
        return {"success": True, "data": result}
    except Exception as e:
        return {"success": False, "error": str(e)}


@app.websocket("/ws/telemetry")
async def websocket_telemetry(websocket: WebSocket):
    """
    WebSocket pour envoyer les données de télémétrie en temps réel
    Se connecte avec: ws://localhost:8000/ws/telemetry
    """
    await websocket.accept()
    active_connections.append(websocket)
    
    try:
        # Envoyer les données toutes les 2 secondes
        while True:
            try:
                data = tb_client.get_all_devices_telemetry()
                await websocket.send_json({
                    "type": "telemetry_update",
                    "data": data
                })
                await asyncio.sleep(2)
            except WebSocketDisconnect:
                break
            except Exception as e:
                print(f"Erreur lors de l'envoi des données: {e}")
                break
            
    except WebSocketDisconnect:
        print("Client déconnecté")
    except Exception as e:
        print(f"Erreur WebSocket: {e}")
    finally:
        if websocket in active_connections:
            active_connections.remove(websocket)
        print(f"WebSocket fermé. Connexions actives: {len(active_connections)}")


async def broadcast_telemetry():
    """Fonction pour diffuser les données à tous les clients connectés"""
    while True:
        if active_connections:
            data = tb_client.get_all_devices_telemetry()
            disconnected = []
            
            for connection in active_connections:
                try:
                    await connection.send_json({
                        "type": "telemetry_update",
                        "data": data
                    })
                except Exception as e:
                    print(f"Erreur d'envoi: {e}")
                    disconnected.append(connection)
            
            # Retirer les connexions déconnectées
            for conn in disconnected:
                active_connections.remove(conn)
        
        await asyncio.sleep(2)


@app.on_event("startup")
async def startup_event():
    """Actions au démarrage du serveur"""
    print(" Backend ThingsBoard démarré")
    print(f" Connexion à ThingsBoard: {os.getenv('THINGSBOARD_HOST')}:{os.getenv('THINGSBOARD_PORT')}")
