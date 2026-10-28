import pandas as pd
import numpy as np

df = pd.read_csv('data/air_quality.csv')
synthetic_approx = 0.5 * df['pm2.5'] + 0.3 * df['pm10'] - 0.2 * df['temperature'] + 10.0
residual = df['predicted_aqi'] - synthetic_approx
print("Residual Mean:", residual.mean())
print("Residual Std:", residual.std())
print("Residual Min/Max:", residual.min(), residual.max())
print("Correlation of residual with pm2.5:", residual.corr(df['pm2.5']))
print("Correlation of residual with pm10:", residual.corr(df['pm10']))
print("Correlation of residual with temp:", residual.corr(df['temperature']))
