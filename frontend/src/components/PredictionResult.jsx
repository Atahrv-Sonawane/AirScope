import React from 'react';
import { Activity, ShieldCheck, AlertTriangle, Info, CheckCircle2, ChevronRight } from 'lucide-react';

export default function PredictionResult({ result }) {
  if (!result) {
    return (
      <div className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '48px 24px', textAlign: 'center', backgroundColor: 'var(--bg-subtle)' }}>
        <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-medium)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px', color: 'var(--text-muted)' }}>
          <Activity size={28} />
        </div>
        <h3 style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>Prediction Engine Idle</h3>
        <p style={{ maxWidth: '320px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
          Adjust environmental parameters and click "Compute Air Quality Prediction" to inspect model output.
        </p>
      </div>
    );
  }

  const { predicted_aqi, category, uncertainty_interval, inputs, model_metadata } = result;

  // EPA Scale percentage (clamped 0 to 200 for UI bar)
  const percent = Math.min(100, Math.max(0, (predicted_aqi / 200) * 100));

  return (
    <div className="card" style={{ padding: '28px', borderTop: `4px solid ${category.color}` }}>
      {/* Header with Title and Model Badge */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '18px' }}>
        <div>
          <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)', fontWeight: 600 }}>
            Inference Output
          </div>
          <h3 style={{ fontSize: '1.4rem', color: 'var(--forest-900)' }}>
            Predicted Air Quality Index
          </h3>
        </div>
        <span
          className="badge"
          style={{
            backgroundColor: category.badge_bg,
            color: category.badge_text,
            fontSize: '0.82rem',
            padding: '6px 14px'
          }}
        >
          <span className="badge-dot" style={{ backgroundColor: category.color }} />
          {category.level}
        </span>
      </div>

      {/* Main AQI Metric Display */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '16px' }}>
        <div style={{ fontSize: '3.6rem', fontWeight: 800, color: category.color, lineHeight: 1 }}>
          {predicted_aqi.toFixed(1)}
        </div>
        <div>
          <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--forest-900)' }}>
            AQI
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Index Points
          </div>
        </div>
      </div>

      {/* Visual AQI Spectrum Bar */}
      <div style={{ marginBottom: '22px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
          <span>0 (Pristine)</span>
          <span>50 (Good)</span>
          <span>100 (Moderate)</span>
          <span>150 (Sensitive)</span>
          <span>200+ (Unhealthy)</span>
        </div>

        {/* Multi-segment Spectrum Bar */}
        <div style={{ position: 'relative', height: '10px', borderRadius: '5px', overflow: 'hidden', display: 'flex' }}>
          <div style={{ flex: 1, backgroundColor: '#1b4332' }} title="0-50 Good" />
          <div style={{ flex: 1, backgroundColor: '#d4a373' }} title="51-100 Moderate" />
          <div style={{ flex: 1, backgroundColor: '#e07a5f' }} title="101-150 Sensitive" />
          <div style={{ flex: 1, backgroundColor: '#c1121f' }} title="151-200 Unhealthy" />
        </div>

        {/* Marker pin */}
        <div style={{ position: 'relative', width: '100%', height: '14px', marginTop: '2px' }}>
          <div
            style={{
              position: 'absolute',
              left: `${percent}%`,
              transform: 'translateX(-50%)',
              width: 0,
              height: 0,
              borderLeft: '5px solid transparent',
              borderRight: '5px solid transparent',
              borderBottom: `7px solid ${category.color}`
            }}
          />
        </div>
      </div>

      {/* Scientific Uncertainty Bracket */}
      <div style={{ backgroundColor: 'var(--bg-subtle)', borderRadius: 'var(--radius-sm)', padding: '12px 16px', marginBottom: '20px', border: '1px solid var(--border-light)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--forest-900)' }}>
            Empirical Confidence Interval (±1 RMSE):
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.92rem', color: 'var(--forest-800)' }}>
            [{uncertainty_interval.lower} – {uncertainty_interval.upper}] AQI
          </span>
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
          {uncertainty_interval.confidence_note}
        </div>
      </div>

      {/* Health Implications Card */}
      <div style={{ marginBottom: '22px' }}>
        <h4 style={{ fontSize: '0.92rem', color: 'var(--forest-900)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <ShieldCheck size={16} style={{ color: category.color }} /> Public Health Interpretation
        </h4>
        <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '6px' }}>
          {category.health_advisory}
        </p>
        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
          <strong>Precautionary note:</strong> {category.sensitive_groups_advisory}
        </div>
      </div>

      {/* Input Parameters Echo */}
      <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '16px', marginBottom: '16px' }}>
        <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '8px' }}>
          Inference Parameters Echo:
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', textAlign: 'center' }}>
          <div style={{ background: 'var(--bg-subtle)', padding: '6px', borderRadius: '4px' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Location</div>
            <div style={{ fontWeight: 600, fontSize: '0.82rem' }}>{inputs.location}</div>
          </div>
          <div style={{ background: 'var(--bg-subtle)', padding: '6px', borderRadius: '4px' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>PM2.5</div>
            <div style={{ fontWeight: 600, fontSize: '0.82rem' }}>{inputs.pm2_5} µg/m³</div>
          </div>
          <div style={{ background: 'var(--bg-subtle)', padding: '6px', borderRadius: '4px' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>PM10</div>
            <div style={{ fontWeight: 600, fontSize: '0.82rem' }}>{inputs.pm10} µg/m³</div>
          </div>
          <div style={{ background: 'var(--bg-subtle)', padding: '6px', borderRadius: '4px' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Temp</div>
            <div style={{ fontWeight: 600, fontSize: '0.82rem' }}>{inputs.temperature}°C</div>
          </div>
        </div>
      </div>

      {/* Model Specs / Verification Line */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
        <span>Model: {model_metadata.model_name} (Test R² = {model_metadata.test_r2})</span>
        <span>Test MAE: ±{model_metadata.test_mae}</span>
      </div>
    </div>
  );
}
