import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'backend'))

from fastapi.testclient import TestClient
from main import app, load_artifacts

# Force artifact loading in test context
load_artifacts()
client = TestClient(app)

print("=" * 60)
print("TESTING FASTAPI BACKEND ENDPOINTS")
print("=" * 60)

# 1. Health Endpoint
res = client.get("/api/health")
print("1. GET /api/health:", res.status_code)
assert res.status_code == 200
data = res.json()
print("   Response:", data)
assert data["model_loaded"] is True

# 2. Model Info Endpoint
res = client.get("/api/model-info")
print("\n2. GET /api/model-info:", res.status_code)
assert res.status_code == 200
data = res.json()
print("   Model Name:", data["model_name"])
print("   Features:", [f["name"] for f in data["feature_schema"]])
print("   Metrics:", data["evaluation_metrics"])

# 3. Analytics Endpoint
res = client.get("/api/analytics")
print("\n3. GET /api/analytics:", res.status_code)
assert res.status_code == 200
data = res.json()
print("   Distributions keys:", list(data["distributions"].keys()))
print("   Model comparison rows count:", len(data["model_comparison"]))
print("   Actual vs Predicted points count:", len(data["actual_vs_predicted"]))

# 4. Predict Endpoint (Valid sample)
payload = {
    "location": "Istanbul",
    "pm2_5": 35.2,
    "pm10": 63.0,
    "temperature": 23.2
}
res = client.post("/api/predict", json=payload)
print("\n4. POST /api/predict (Valid Payload):", res.status_code)
assert res.status_code == 200
data = res.json()
print("   Predicted AQI:", data["predicted_aqi"])
print("   Category:", data["category"]["level"])
print("   Uncertainty Interval:", data["uncertainty_interval"])
assert data["predicted_aqi"] > 0

# 5. Predict Endpoint (Invalid location)
bad_payload = {
    "location": "Atlantis",
    "pm2_5": 30.0,
    "pm10": 60.0,
    "temperature": 20.0
}
res = client.post("/api/predict", json=bad_payload)
print("\n5. POST /api/predict (Invalid Location):", res.status_code)
assert res.status_code == 422  # Pydantic validation error

# 6. Predict Endpoint (Negative PM)
neg_payload = {
    "location": "Ankara",
    "pm2_5": -10.0,
    "pm10": 60.0,
    "temperature": 20.0
}
res = client.post("/api/predict", json=neg_payload)
print("\n6. POST /api/predict (Negative PM2.5):", res.status_code)
assert res.status_code == 422

print("\n" + "=" * 60)
print("ALL BACKEND API TESTS PASSED SUCCESSFULLY!")
print("=" * 60)
