import pandas as pd

df = pd.read_csv('data/air_quality.csv')
for loc in df['location'].unique():
    loc_df = df[df['location'] == loc].sort_values('date').copy()
    loc_df['lag1_aqi'] = loc_df['predicted_aqi'].shift(1)
    autocorr = loc_df['predicted_aqi'].corr(loc_df['lag1_aqi'])
    print(f"Autocorrelation (lag-1) for {loc}: {autocorr:.4f}")
