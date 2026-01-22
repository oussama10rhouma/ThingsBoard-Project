"""
Client ThingsBoard pour récupérer les données des devices
"""
import requests
import json
import time
import math
from typing import Dict, List, Optional
from datetime import datetime


class ThingsBoardClient:
    def __init__(self, host: str, port: int, username: str, password: str):
        protocol = "https" if port == 443 else "http"
        self.base_url = f"{protocol}://{host}" if port == 443 else f"{protocol}://{host}:{port}"
        self.username = username
        self.password = password
        self.token = None
        self.token_expiry = 0
        
    def _get_token(self) -> str:
        """Obtenir un token d'authentification JWT"""
        if self.token and time.time() < self.token_expiry:
            return self.token
            
        url = f"{self.base_url}/api/auth/login"
        payload = {
            "username": self.username,
            "password": self.password
        }
        
        try:
            response = requests.post(url, json=payload)
            response.raise_for_status()
            data = response.json()
            self.token = data.get("token")
            # Le token expire généralement après 9h, on le rafraîchit avant
            self.token_expiry = time.time() + (8 * 3600)
            return self.token
        except Exception as e:
            print(f"Erreur d'authentification: {e}")
            raise
    
    def _get_headers(self) -> Dict[str, str]:
        """Obtenir les headers avec le token d'authentification"""
        token = self._get_token()
        return {
            "Content-Type": "application/json",
            "X-Authorization": f"Bearer {token}"
        }
    
    def get_all_devices(self) -> List[Dict]:
        """Récupérer tous les devices"""
        url = f"{self.base_url}/api/tenant/devices"
        params = {"pageSize": 1000, "page": 0}
        
        try:
            response = requests.get(url, headers=self._get_headers(), params=params)
            response.raise_for_status()
            data = response.json()
            return data.get("data", [])
        except Exception as e:
            print(f"Erreur lors de la récupération des devices: {e}")
            return []
    
    def get_device_telemetry(self, device_id: str, keys: Optional[str] = None) -> Dict:
        """
        Récupérer les dernières valeurs de télémétrie d'un device
        
        Args:
            device_id: ID du device
            keys: Clés de télémétrie séparées par des virgules (ex: "temperature,humidity")
        """
        url = f"{self.base_url}/api/plugins/telemetry/DEVICE/{device_id}/values/timeseries"
        params = {}
        if keys:
            params["keys"] = keys
            
        try:
            response = requests.get(url, headers=self._get_headers(), params=params)
            response.raise_for_status()
            raw_data = response.json()
            
            # Parser le format spécial où les données sont dans payload
            return self._parse_telemetry(raw_data)
        except Exception as e:
            print(f"Erreur lors de la récupération de la télémétrie: {e}")
            return {}
    
    def _parse_telemetry(self, raw_data: Dict) -> Dict:
        """
        Parser les données de télémétrie depuis le format ThingsBoard
        Format: {"payload": [{"value": "[{\"name\":\"light\",\"values\":{\"lux\":123}}]"}]}
        """
        parsed = {}
        
        try:
            # Si les données sont dans le format payload
            if "payload" in raw_data and len(raw_data["payload"]) > 0:
                payload_value = raw_data["payload"][0].get("value", "")
                
                # Parser le JSON encodé en string
                if isinstance(payload_value, str):
                    sensors_data = json.loads(payload_value)
                    
                    # Convertir le format [{name, values}, ...] en {name: [{value, ts}], ...}
                    for sensor in sensors_data:
                        sensor_name = sensor.get("name")
                        sensor_values = sensor.get("values", {})
                        sensor_time = sensor.get("time", 0)
                        
                        # Créer une entrée pour chaque valeur du capteur
                        for key, value in sensor_values.items():
                            full_key = f"{sensor_name}_{key}" if sensor_name != key else key
                            if full_key not in parsed:
                                parsed[full_key] = []
                            parsed[full_key].append({
                                "value": value,
                                "ts": sensor_time
                            })
            else:
                # Format standard ThingsBoard
                parsed = raw_data
                
        except Exception as e:
            print(f"Erreur parsing télémétrie: {e}")
            return raw_data
        
        return parsed
    
    def calculate_fall_score(self, telemetry: Dict) -> Dict:
        """
        Calculer le score de chute basé sur les capteurs
        
        Critères:
        - accel_magnitude > 20 (choc violent)
        - gyro_roll > 80 (basculement important)
        - light_lux < 10 (obscurité - téléphone face contre sol)
        
        Returns:
            Dict avec fall_score, fall_detected, et détails
        """
        try:
            # Extraire les valeurs des capteurs
            def get_telemetry_value(key: str, alternate_keys: list = None) -> float:
                """Helper pour extraire une valeur de télémétrie"""
                # Chercher la clé exacte d'abord
                if key in telemetry and len(telemetry[key]) > 0:
                    return float(telemetry[key][0].get("value", 0))
                
                # Chercher les clés alternatives spécifiques
                if alternate_keys:
                    for alt_key in alternate_keys:
                        if alt_key in telemetry and len(telemetry[alt_key]) > 0:
                            return float(telemetry[alt_key][0].get("value", 0))
                
                return 0.0
            
            # Accéléromètre
            accel_magnitude = get_telemetry_value("accel_magnitude", ["accelerometer_magnitude"])
            
            # Si accel_magnitude n'existe pas, calculer depuis x,y,z
            if accel_magnitude == 0:
                accel_x = get_telemetry_value("accel_x", ["accelerometer_x"])
                accel_y = get_telemetry_value("accel_y", ["accelerometer_y"])
                accel_z = get_telemetry_value("accel_z", ["accelerometer_z"])
                if accel_x or accel_y or accel_z:
                    accel_magnitude = math.sqrt(accel_x**2 + accel_y**2 + accel_z**2)
            
            # Gyroscope (roll ou calculer depuis données brutes)
            gyro_roll = get_telemetry_value("gyro_roll", ["gyroscope_roll"])
            if gyro_roll == 0:
                gyro_x = get_telemetry_value("gyro_x", ["gyroscope_x"])
                gyro_y = get_telemetry_value("gyro_y", ["gyroscope_y"])
                if gyro_x or gyro_y:
                    gyro_roll = abs(gyro_x) + abs(gyro_y)  # Approximation
            
            # Capteur de lumière (essayer plusieurs noms possibles)
            light_lux = get_telemetry_value("light_lux", ["lux", "light", "brightness"])
            
            # Calculer le score (0-100)
            fall_score = 0
            
            # Accélération violente (40 points max)
            if accel_magnitude > 20:
                fall_score += min(40, (accel_magnitude - 20) * 2)
            
            # Basculement important (40 points max)
            if gyro_roll > 80:
                fall_score += min(40, (gyro_roll - 80) / 2)
            
            # Obscurité (20 points max)
            if light_lux < 10:
                fall_score += 20 - (light_lux * 2)
            
            # Limiter le score entre 0 et 100
            fall_score = max(0, min(100, fall_score))
            
            # Détection de chute si score >= 70
            fall_detected = fall_score >= 70
            
            return {
                "fall_score": round(fall_score, 2),
                "fall_detected": fall_detected,
                "accel_magnitude": round(accel_magnitude, 2),
                "gyro_roll": round(gyro_roll, 2),
                "light_lux": round(light_lux, 2),
                "alert_level": "CRITICAL" if fall_detected else "NORMAL"
            }
            
        except Exception as e:
            print(f"Erreur calcul fall score: {e}")
            return {
                "fall_score": 0,
                "fall_detected": False,
                "error": str(e)
            }
    
    def get_all_devices_telemetry(self) -> List[Dict]:
        """Récupérer la télémétrie de tous les devices avec détection de chute"""
        devices = self.get_all_devices()
        result = []
        
        for device in devices:
            device_id = device.get("id", {}).get("id")
            device_name = device.get("name")
            
            if device_id:
                telemetry = self.get_device_telemetry(device_id)
                
                # Calculer le fall score
                fall_analysis = self.calculate_fall_score(telemetry)
                
                result.append({
                    "device_id": device_id,
                    "device_name": device_name,
                    "telemetry": telemetry,
                    "fall_analysis": fall_analysis,
                    "timestamp": datetime.now().isoformat()
                })
        
        return result
