import React, { useState } from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  ReferenceLine,
  Cell
} from 'recharts';
import { BarChart3, ScatterChart as ScatterIcon, Layers, TrendingUp, Info } from 'lucide-react';

export default function AnalyticsCharts({ analyticsData }) {
  const [activePollutant, setActivePollutant] = useState('predicted_aqi');

  if (!analyticsData) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
        <p>Loading environmental analytics from the model training pipeline...</p>
      </div>
    );
  }

  const {
    model_comparison,
    test_metrics,
    feature_importance,
    distributions,
    correlation_matrix,
    actual_vs_predicted,
    location_statistics
  } = analyticsData;

  // Prepare distribution data for the currently selected pollutant
  const selectedDist = distributions[activePollutant] || distributions['predicted_aqi'];
  const histData = selectedDist.bins.map((binVal, idx) => ({
    bin: binVal,
    count: selectedDist.counts[idx] || 0
  }));

  // Prepare city comparison data
  const cityData = Object.entries(location_statistics).map(([city, stats]) => ({
    city,
    avg_aqi: stats.avg_aqi,
    avg_pm25: stats.avg_pm25,
    avg_pm10: stats.avg_pm10,
    avg_temp: stats.avg_temp
  }));

  // Custom Tooltip for Actual vs Predicted
  const CustomScatterTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div style={{ backgroundColor: '#ffffff', border: '1px solid #cbd5cf', padding: '10px 14px', borderRadius: '6px', fontSize: '0.82rem', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
          <div style={{ fontWeight: 700, color: 'var(--forest-900)', marginBottom: '4px' }}>
            {data.location} Test Sample
          </div>
          <div>Actual AQI: <strong>{data.actual}</strong></div>
          <div>Predicted AQI: <strong>{data.predicted}</strong></div>
          <div>Residual (Error): <strong style={{ color: Math.abs(data.residual) > 5 ? '#c1121f' : '#2d6a4f' }}>{data.residual > 0 ? `+${data.residual}` : data.residual}</strong></div>
          <div style={{ fontSize: '0.74rem', color: '#6b7280', marginTop: '4px' }}>
            PM2.5: {data.pm2_5} | PM10: {data.pm10} | Temp: {data.temperature}°C
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Chart 1: Actual vs. Predicted on Held-out Test Set */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div className="badge badge-forest" style={{ marginBottom: '6px' }}>
              <ScatterIcon size={13} /> Evaluation on 292 Held-Out Test Samples
            </div>
            <h3 style={{ fontSize: '1.3rem', color: 'var(--forest-900)' }}>
              Actual vs. Predicted AQI Generalization
            </h3>
            <p style={{ fontSize: '0.86rem' }}>
              Scatter evaluation of the finalized Ridge model on unseen test observations. The dashed red line represents perfect 1:1 prediction agreement ($y = x$).
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Test R² Score</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--forest-800)' }}>{test_metrics.r2}</div>
            </div>
            <div style={{ width: '1px', height: '28px', backgroundColor: 'var(--border-light)' }} />
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Test RMSE</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--forest-800)' }}>{test_metrics.rmse}</div>
            </div>
          </div>
        </div>

        <div style={{ height: '360px', width: '100%', marginTop: '12px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                type="number"
                dataKey="actual"
                name="Actual AQI"
                domain={[15, 85]}
                label={{ value: 'Actual AQI (Measured Ground Truth)', position: 'insideBottom', offset: -10, fontSize: 12, fill: '#4a5752' }}
                tick={{ fontSize: 11 }}
              />
              <YAxis
                type="number"
                dataKey="predicted"
                name="Predicted AQI"
                domain={[15, 85]}
                label={{ value: 'Predicted AQI (Model Output)', angle: -90, position: 'insideLeft', fontSize: 12, fill: '#4a5752' }}
                tick={{ fontSize: 11 }}
              />
              <Tooltip content={<CustomScatterTooltip />} />
              {/* Perfect fit diagonal line points: (15,15) to (85,85) */}
              <ReferenceLine segment={[{ x: 15, y: 15 }, { x: 85, y: 85 }]} stroke="#c1121f" strokeDasharray="4 4" strokeWidth={2} label={{ value: 'Ideal Fit (y=x)', position: 'insideTopRight', fill: '#c1121f', fontSize: 11 }} />
              <Scatter
                name="Test Observations"
                data={actual_vs_predicted}
                fill="#2d6a4f"
                fillOpacity={0.65}
              />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: Algorithm Benchmark Comparison Table & Chart */}
      <div className="card">
        <div style={{ marginBottom: '16px' }}>
          <div className="badge badge-forest" style={{ marginBottom: '6px' }}>
            <BarChart3 size={13} /> 5-Fold Cross-Validation Benchmark
          </div>
          <h3 style={{ fontSize: '1.3rem', color: 'var(--forest-900)' }}>
            Candidate Model Comparison & Selection
          </h3>
          <p style={{ fontSize: '0.86rem' }}>
            All candidate architectures evaluated on the identical 5-fold cross-validation splits. Ridge Regression was selected as best generalizer without tree memorization.
          </p>
        </div>

        <div style={{ overflowX: 'auto', marginBottom: '24px' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Candidate Model</th>
                <th>Train R²</th>
                <th>Val R² (Mean ± Std)</th>
                <th>Val MAE (Mean ± Std)</th>
                <th>Val RMSE (Mean ± Std)</th>
                <th>Selection Decision</th>
              </tr>
            </thead>
            <tbody>
              {model_comparison.map((item, idx) => {
                const isSelected = item.model === 'Ridge Regression';
                return (
                  <tr key={idx} style={{ backgroundColor: isSelected ? 'var(--forest-100)' : 'transparent', fontWeight: isSelected ? 600 : 400 }}>
                    <td>
                      {item.model}
                      {isSelected && (
                        <span className="badge badge-forest" style={{ marginLeft: '8px', fontSize: '0.68rem', padding: '2px 6px' }}>
                          Selected
                        </span>
                      )}
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{item.train_r2}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>
                      <strong>{item.val_r2}</strong> ± {item.val_r2_std}
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{item.val_mae} ± {item.val_mae_std}</td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{item.val_rmse} ± {item.val_rmse_std}</td>
                    <td style={{ fontSize: '0.8rem' }}>
                      {isSelected ? 'Highest CV R², lowest RMSE, optimal parsimony' : item.train_r2 > 0.85 ? 'Overfits training data relative to validation score' : 'Lower validation generalizability'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Validation Score Comparison Bar Chart */}
        <div style={{ height: '260px', width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={model_comparison} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="model" tick={{ fontSize: 10 }} interval={0} angle={-10} textAnchor="end" height={45} />
              <YAxis domain={[0.65, 0.9]} tick={{ fontSize: 11 }} label={{ value: 'R² Score', angle: -90, position: 'insideLeft', fontSize: 11 }} />
              <Tooltip />
              <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '0.8rem' }} />
              <Bar dataKey="val_r2" name="Validation R² (5-Fold CV)" fill="#2d6a4f" radius={[4, 4, 0, 0]}>
                {model_comparison.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.model === 'Ridge Regression' ? '#1b4332' : '#52b788'} />
                ))}
              </Bar>
              <Bar dataKey="train_r2" name="Training R² (Fit)" fill="#d4a373" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 3 & 4: Pollutant Distribution & City Profiles */}
      <div className="grid-2">
        {/* Pollutant Distribution Histogram */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <div>
              <h3 style={{ fontSize: '1.15rem', color: 'var(--forest-900)' }}>Variable Frequency Distribution</h3>
              <p style={{ fontSize: '0.8rem' }}>Dataset histograms across all 1,460 observations.</p>
            </div>
            <select
              className="form-select"
              style={{ width: 'auto', padding: '6px 10px', fontSize: '0.82rem' }}
              value={activePollutant}
              onChange={(e) => setActivePollutant(e.target.value)}
            >
              <option value="predicted_aqi">Target AQI</option>
              <option value="pm2.5">PM2.5 (µg/m³)</option>
              <option value="pm10">PM10 (µg/m³)</option>
              <option value="temperature">Temperature (°C)</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', fontSize: '0.78rem' }}>
            <span className="badge badge-outline">Mean: {selectedDist.mean}</span>
            <span className="badge badge-outline">Median: {selectedDist.median}</span>
            <span className="badge badge-outline">Std: {selectedDist.std}</span>
            <span className="badge badge-outline">Range: [{selectedDist.min} - {selectedDist.max}]</span>
          </div>

          <div style={{ height: '240px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={histData} margin={{ top: 10, right: 10, left: -20, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="bin" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip formatter={(value) => [`${value} days`, 'Frequency']} />
                <Bar dataKey="count" fill="#40916c" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Regional City Comparison */}
        <div className="card">
          <div style={{ marginBottom: '14px' }}>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--forest-900)' }}>Metropolitan Region Comparison</h3>
            <p style={{ fontSize: '0.8rem' }}>Baseline environmental averages across the 4 monitoring regions.</p>
          </div>

          <div style={{ height: '270px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cityData} margin={{ top: 10, right: 10, left: -15, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="city" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 10 }} domain={[0, 80]} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '0.78rem' }} />
                <Bar dataKey="avg_aqi" name="Avg AQI" fill="#1b4332" radius={[3, 3, 0, 0]} />
                <Bar dataKey="avg_pm25" name="Avg PM2.5 (µg/m³)" fill="#52b788" radius={[3, 3, 0, 0]} />
                <Bar dataKey="avg_pm10" name="Avg PM10 (µg/m³)" fill="#d4a373" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Feature Coefficients & Correlation Heatmap Summary */}
      <div className="card">
        <h3 style={{ fontSize: '1.15rem', color: 'var(--forest-900)', marginBottom: '8px' }}>
          Linear Feature Impact & Atmospheric Relationships
        </h3>
        <p style={{ fontSize: '0.85rem', marginBottom: '18px' }}>
          Estimated coefficients from the standardized Ridge model reflect the empirical physical contributions to AQI.
        </p>

        <div className="grid-4">
          {feature_importance.map((item, idx) => (
            <div key={idx} style={{ backgroundColor: 'var(--bg-subtle)', padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{item.feature}</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: item.coefficient > 0 ? 'var(--forest-800)' : '#b91c1c', marginTop: '4px' }}>
                {item.coefficient > 0 ? `+${item.coefficient}` : item.coefficient}
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                {item.coefficient > 0 ? 'Positive AQI contributor (higher pollution)' : 'Inverse relationship (dispersal effect)'}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
