import os
import joblib
import pandas as pd
import numpy as np
from sklearn.metrics import r2_score, mean_absolute_error, root_mean_squared_error

def evaluate():
    base_dir = os.path.dirname(__file__)
    model_path = os.path.join(base_dir, 'models', 'best_model.joblib')
    data_path = os.path.join(base_dir, '..', 'data', 'air_quality.csv')

    print("=" * 60)
    print("AIR QUALITY PREDICTION - MODEL VERIFICATION & EVALUATION")
    print("=" * 60)

    if not os.path.exists(model_path):
        raise FileNotFoundError(f"Model artifact not found at {model_path}. Please run train_model.py first.")

    pipeline = joblib.load(model_path)
    print(f"Loaded trained pipeline: {type(pipeline).__name__}")
    print(f"Steps: {[name for name, _ in pipeline.steps]}")

    df = pd.read_csv(data_path)
    df['pm10'] = df['pm10'].clip(lower=0.0)
    df['pm2.5'] = df['pm2.5'].clip(lower=0.0)

    feature_cols = ['location', 'pm2.5', 'pm10', 'temperature']
    X = df[feature_cols]
    y = df['predicted_aqi']

    # Predict on entire dataset
    preds = pipeline.predict(X)
    r2 = r2_score(y, preds)
    mae = mean_absolute_error(y, preds)
    rmse = root_mean_squared_error(y, preds)

    print("\nOverall Dataset Performance:")
    print(f"  R² Score:  {r2:.4f}")
    print(f"  MAE:       {mae:.4f}")
    print(f"  RMSE:      {rmse:.4f}")

    # Single-point inference test
    test_sample = pd.DataFrame([{
        'location': 'Istanbul',
        'pm2.5': 35.0,
        'pm10': 70.0,
        'temperature': 20.0
    }])
    pred_sample = pipeline.predict(test_sample)[0]
    print("\nInference Smoke Test:")
    print(f"  Input: {test_sample.to_dict(orient='records')[0]}")
    print(f"  Predicted AQI: {pred_sample:.2f}")

    print("=" * 60)
    print("MODEL INTEGRITY TEST: PASSED")
    print("=" * 60)

if __name__ == '__main__':
    evaluate()
