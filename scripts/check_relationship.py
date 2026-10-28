import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression

df = pd.read_csv('data/air_quality.csv')

# Clean negative pm10
df['pm10'] = df['pm10'].clip(lower=0)

# Let's inspect linear relationship
X_simple = df[['pm2.5', 'pm10', 'temperature']]
y = df['predicted_aqi']

lr = LinearRegression()
lr.fit(X_simple, y)
print("Linear Regression (pm2.5, pm10, temp):")
print("R2 score:", lr.score(X_simple, y))
print("Coefficients:", dict(zip(['pm2.5', 'pm10', 'temperature'], lr.coef_)))
print("Intercept:", lr.intercept_)

# Let's check with location one-hot encoded
X_with_loc = pd.get_dummies(df[['location', 'pm2.5', 'pm10', 'temperature']], drop_first=True)
lr_loc = LinearRegression()
lr_loc.fit(X_with_loc, y)
print("\nLinear Regression (with location):")
print("R2 score:", lr_loc.score(X_with_loc, y))
print("Coefficients:", dict(zip(X_with_loc.columns, lr_loc.coef_)))
print("Intercept:", lr_loc.intercept_)

# Check date seasonality / month
df['date'] = pd.to_datetime(df['date'])
df['month'] = df['date'].dt.month
print("\nCorrelation with month:", df[['month', 'pm2.5', 'pm10', 'temperature', 'predicted_aqi']].corr()['predicted_aqi'])
