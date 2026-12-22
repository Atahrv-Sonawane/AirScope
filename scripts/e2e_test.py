import urllib.request
import json
import pandas as pd

BASE_URL = "http://127.0.0.1:8000"

print("=" * 60)
print("AIRSCOPE END-TO-END INTEGRATION TEST")
print("=" * 60)

# 1. Test Health
req = urllib.request.Request(f"{BASE_URL}/api/health")
with urllib.request.urlopen(req) as resp:
    health = json.loads(resp.read().decode())
    print("1. Health Endpoint:", health)
    assert health["status"] == "healthy"
    assert health["model_loaded"] is True

# 2. Test Model Info
req = urllib.request.Request(f"{BASE_URL}/api/model-info")
with urllib.request.urlopen(req) as resp:
    info = json.loads(resp.read().decode())
    print(f"2. Model Info: {info['model_name']} | Target: {info['target_variable']}")
    print(f"   Test R²: {info['evaluation_metrics']['test_r2']} | Test RMSE: {info['evaluation_metrics']['test_rmse']}")
    assert len(info["feature_schema"]) == 4

# 3. Test Analytics
req = urllib.request.Request(f"{BASE_URL}/api/analytics")
with urllib.request.urlopen(req) as resp:
    analytics = json.loads(resp.read().decode())
    print(f"3. Analytics Endpoint: {len(analytics['model_comparison'])} models compared, {len(analytics['actual_vs_predicted'])} test points")
    assert len(analytics["model_comparison"]) == 6

# 4. Live Prediction with Genuine Dataset Samples
df = pd.read_csv("data/air_quality.csv")
sample_indices = [0, 100, 500, 1000, 1400]
print("\n4. Testing Real Dataset Samples Inference:")
for idx in sample_indices:
    row = df.iloc[idx]
    payload = {
        "location": row["location"],
        "pm2_5": float(row["pm2.5"]),
        "pm10": float(row["pm10"]),
        "temperature": float(row["temperature"])
    }
    
    post_data = json.dumps(payload).encode('utf-8')
    pred_req = urllib.request.Request(
        f"{BASE_URL}/api/predict",
        data=post_data,
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(pred_req) as resp:
        res = json.loads(resp.read().decode())
        actual_aqi = float(row["predicted_aqi"])
        pred_aqi = res["predicted_aqi"]
        category = res["category"]["level"]
        error = abs(actual_aqi - pred_aqi)
        print(f"   [{row['date']} {row['location']}] Inputs: PM2.5={payload['pm2_5']}, PM10={payload['pm10']}, Temp={payload['temperature']}°C")
        print(f"     -> Actual AQI: {actual_aqi} | Predicted AQI: {pred_aqi} | Cat: {category} | Error: {error:.2f}")
        assert error < 20.0  # Physical bounds verification

# 5. Invalid Input Rejection Test
bad_payload = json.dumps({"location": "Mars", "pm2_5": 20, "pm10": 50, "temperature": 15}).encode('utf-8')
bad_req = urllib.request.Request(f"{BASE_URL}/api/predict", data=bad_payload, headers={"Content-Type": "application/json"})
try:
    with urllib.request.urlopen(bad_req) as resp:
        raise AssertionError("Invalid location was accepted")
except urllib.error.HTTPError as e:
    print(f"\n5. Invalid location rejection test: HTTP {e.code} (Correctly rejected by Pydantic validator)")
    assert e.code == 422

print("\n" + "=" * 60)
print("END-TO-END VALIDATION COMPLETED SUCCESSFULLY!")
print("=" * 60)
