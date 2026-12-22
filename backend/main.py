import os
import json
import joblib
import pandas as pd
from typing import Optional, Dict, Any
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

# Paths
BASE_DIR = os.path.dirname(__file__)
MODEL_PATH = os.path.join(BASE_DIR, 'models', 'best_model.joblib')
METADATA_PATH = os.path.join(BASE_DIR, 'artifacts', 'model_metadata.json')
ANALYTICS_PATH = os.path.join(BASE_DIR, 'artifacts', 'analytics_data.json')

app = FastAPI(
    title="AirScope API",
    description="Regression API for Environmental Air Quality Prediction",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global variables loaded at startup
model_pipeline = None
model_metadata = {}
analytics_data = {}

def get_aqi_category(aqi_val: float) -> Dict[str, str]:
    """
    Categorizes continuous AQI into standardized environmental health brackets (EPA reference standard).
    """
    if aqi_val <= 50:
        return {
            "level": "Good",
            "code": "good",
            "color": "#1b4332",       # Deep forest green
            "badge_bg": "#d8f3dc",
            "badge_text": "#1b4332",
            "health_advisory": "Air quality is considered satisfactory, and air pollution poses little or no risk.",
            "sensitive_groups_advisory": "Ideal for outdoor activities for all individuals."
        }
    elif aqi_val <= 100:
        return {
            "level": "Moderate",
            "code": "moderate",
            "color": "#d4a373",       # Warm muted ochre
            "badge_bg": "#fefae0",
            "badge_text": "#7f4f24",
            "health_advisory": "Air quality is acceptable; however, sensitive individuals may experience minor irritation.",
            "sensitive_groups_advisory": "People unusually sensitive to ozone or particulate matter should consider limiting prolonged outdoor exertion."
        }
    elif aqi_val <= 150:
        return {
            "level": "Unhealthy for Sensitive Groups",
            "code": "sensitive",
            "color": "#e07a5f",       # Terracotta
            "badge_bg": "#fceade",
            "badge_text": "#9a031e",
            "health_advisory": "Members of sensitive groups may experience health effects. The general public is less likely to be affected.",
            "sensitive_groups_advisory": "Active children and adults, and people with respiratory diseases like asthma, should limit outdoor exertion."
        }
    elif aqi_val <= 200:
        return {
            "level": "Unhealthy",
            "code": "unhealthy",
            "color": "#c1121f",       # Crimson
            "badge_bg": "#fde2e4",
            "badge_text": "#780000",
            "health_advisory": "Everyone may begin to experience health effects; members of sensitive groups may experience more serious health effects.",
            "sensitive_groups_advisory": "Avoid prolonged outdoor exertion. Sensitive groups should remain indoors."
        }
    elif aqi_val <= 300:
        return {
            "level": "Very Unhealthy",
            "code": "very_unhealthy",
            "color": "#582f0e",
            "badge_bg": "#ebd9fc",
            "badge_text": "#3c096c",
            "health_advisory": "Health alert: The risk of health effects is increased for everyone.",
            "sensitive_groups_advisory": "Avoid all outdoor physical activity."
        }
    else:
        return {
            "level": "Hazardous",
            "code": "hazardous",
            "color": "#4a0404",
            "badge_bg": "#ffd6d6",
            "badge_text": "#370617",
            "health_advisory": "Health warning of emergency conditions: The entire population is more likely to be affected.",
            "sensitive_groups_advisory": "Everyone should avoid all outdoor exertion and remain in sealed indoor spaces."
        }

@app.on_event("startup")
def load_artifacts():
    global model_pipeline, model_metadata, analytics_data
    try:
        if os.path.exists(MODEL_PATH):
            model_pipeline = joblib.load(MODEL_PATH)
            print(f"[API STARTUP] Loaded model pipeline from {MODEL_PATH}")
        else:
            print(f"[API STARTUP WARNING] Model file not found at {MODEL_PATH}")

        if os.path.exists(METADATA_PATH):
            with open(METADATA_PATH, 'r', encoding='utf-8') as f:
                model_metadata = json.load(f)
            print(f"[API STARTUP] Loaded model metadata from {METADATA_PATH}")

        if os.path.exists(ANALYTICS_PATH):
            with open(ANALYTICS_PATH, 'r', encoding='utf-8') as f:
                analytics_data = json.load(f)
            print(f"[API STARTUP] Loaded analytics data from {ANALYTICS_PATH}")
    except Exception as e:
        print(f"[API STARTUP ERROR] Failed to load artifacts: {e}")

class PredictRequest(BaseModel):
    location: str = Field(..., description="Monitoring location/city", example="Istanbul")
    pm2_5: float = Field(..., description="PM2.5 concentration in µg/m³", ge=0.0, le=1000.0, example=35.0)
    pm10: float = Field(..., description="PM10 concentration in µg/m³", ge=0.0, le=2000.0, example=70.0)
    temperature: float = Field(..., description="Ambient temperature in °C", ge=-40.0, le=60.0, example=20.0)

    @field_validator('location')
    def validate_location(cls, v):
        valid_locations = ['Istanbul', 'Ankara', 'Izmir', 'Bursa']
        if v not in valid_locations:
            raise ValueError(f"Invalid location '{v}'. Must be one of: {', '.join(valid_locations)}")
        return v

@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "service": "AirScope Air Quality Prediction API",
        "model_loaded": model_pipeline is not None,
        "metadata_loaded": len(model_metadata) > 0,
        "analytics_loaded": len(analytics_data) > 0
    }

@app.get("/api/model-info")
def get_model_info():
    if not model_metadata:
        raise HTTPException(status_code=503, detail="Model metadata is not loaded. Please train the model.")
    return model_metadata

@app.get("/api/analytics")
def get_analytics():
    if not analytics_data:
        raise HTTPException(status_code=503, detail="Analytics data is not loaded. Please train the model.")
    return analytics_data

@app.post("/api/predict")
def predict(request: PredictRequest):
    if model_pipeline is None:
        raise HTTPException(status_code=503, detail="Model pipeline is not loaded. Please ensure train_model.py has been executed.")

    metrics = model_metadata.get("evaluation_metrics") or {}
    if (not all(model_metadata.get(k) for k in ("model_name", "algorithm"))
            or any(metrics.get(k) is None for k in ("test_r2", "test_mae", "test_rmse"))):
        raise HTTPException(status_code=503, detail="Model evaluation unavailable. Retrain the model.")

    try:
        # Create single-row DataFrame matching the exact training column names and ordering
        input_data = pd.DataFrame([{
            'location': request.location,
            'pm2.5': float(request.pm2_5),
            'pm10': float(request.pm10),
            'temperature': float(request.temperature)
        }])

        # Generate prediction using the fitted scikit-learn pipeline
        raw_pred = model_pipeline.predict(input_data)[0]
        predicted_aqi = round(float(raw_pred), 2)

        # Descriptive error band (+/- 1 RMSE from evaluation)
        test_rmse = metrics['test_rmse']
        lower_bound = max(0.0, round(predicted_aqi - test_rmse, 2))
        upper_bound = round(predicted_aqi + test_rmse, 2)

        # AQI category and health interpretation
        category_info = get_aqi_category(predicted_aqi)

        return {
            "success": True,
            "predicted_aqi": predicted_aqi,
            "unit": "AQI",
            "category": category_info,
            "uncertainty_interval": {
                "lower": lower_bound,
                "upper": upper_bound,
                "confidence_note": f"Estimated +/- {test_rmse} AQI (held-out RMSE, no coverage guarantee)"
            },
            "inputs": {
                "location": request.location,
                "pm2_5": request.pm2_5,
                "pm10": request.pm10,
                "temperature": request.temperature
            },
            "model_metadata": {
                "model_name": model_metadata['model_name'],
                "algorithm": model_metadata['algorithm'],
                "test_r2": metrics['test_r2'],
                "test_mae": metrics['test_mae'],
                "test_rmse": test_rmse
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail="Prediction failed.") from e

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
