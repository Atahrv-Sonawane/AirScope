import pandas as pd
import numpy as np

# Load dataset
df = pd.read_csv('data/air_quality.csv')

print("=" * 60)
print("AIR QUALITY DATASET INSPECTION")
print("=" * 60)

print(f"Dataset Shape: {df.shape[0]} rows, {df.shape[1]} columns")
print("\nColumn Data Types:")
print(df.dtypes)

print("\nMissing Values per Column:")
print(df.isnull().sum())

print(f"\nDuplicate Rows: {df.duplicated().sum()}")

print("\nDescriptive Statistics (Numerical):")
print(df.describe().to_string())

print("\nCategorical Column Summaries:")
for col in df.select_dtypes(include=['object']):
    print(f"\nColumn '{col}':")
    print(f"Unique values count: {df[col].nunique()}")
    print(df[col].value_counts().head(10))

print("\nDate Range:")
df['date_parsed'] = pd.to_datetime(df['date'])
print(f"Min Date: {df['date_parsed'].min()} | Max Date: {df['date_parsed'].max()}")

print("\nNegative / Outlier Check:")
for col in ['pm2.5', 'pm10', 'temperature', 'predicted_aqi']:
    neg_count = (df[col] < 0).sum()
    print(f"Negative values in '{col}': {neg_count}")
    if neg_count > 0:
        print(df[df[col] < 0])

print("\nCorrelation with Target (predicted_aqi):")
num_cols = df.select_dtypes(include=[np.number]).columns
print(df[num_cols].corr()['predicted_aqi'].sort_values(ascending=False))

print("\nLocations breakdown:")
print(df.groupby('location')[['pm2.5', 'pm10', 'temperature', 'predicted_aqi']].mean())
