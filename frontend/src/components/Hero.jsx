import React from 'react';
import { Wind, Gauge, Database, ArrowRight, ShieldCheck, Thermometer, MapPin, Layers } from 'lucide-react';

export default function Hero({ onStartPredicting, onViewAnalytics, modelInfo }) {
  const metrics = modelInfo?.evaluation_metrics || {
    test_r2: 0.7084,
    test_mae: 4.0392,
    test_rmse: 5.1166
  };

  return (
    <section style={{ padding: '48px 0 32px' }}>
      <div className="container">
        {/* Main Hero Header */}
        <div style={{ maxWidth: '820px', marginBottom: '40px' }}>
          <div className="badge badge-forest" style={{ marginBottom: '16px' }}>
            <ShieldCheck size={14} /> Production Environmental ML System
          </div>
          <h1 style={{ marginBottom: '18px', fontSize: '2.5rem', color: 'var(--forest-900)' }}>
            Empirical Air Quality Prediction for Metropolitan Environments
          </h1>
          <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '28px' }}>
            AirScope is a calibrated atmospheric analytics platform that translates fine particulate matter (PM2.5),
            coarse particulate matter (PM10), ambient temperature, and regional topography into actionable continuous
            Air Quality Index (AQI) forecasts using cross-validated machine learning pipelines.
          </p>

          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={onStartPredicting} style={{ padding: '12px 24px', fontSize: '1rem' }}>
              <Gauge size={18} /> Predict Air Quality Now <ArrowRight size={16} />
            </button>
            <button className="btn btn-secondary" onClick={onViewAnalytics} style={{ padding: '12px 22px' }}>
              <Database size={17} /> Explore Dataset & Charts
            </button>
          </div>
        </div>

        {/* Real Dataset Statistics Row */}
        <div className="grid-4" style={{ marginBottom: '48px' }}>
          <div className="card" style={{ borderLeft: '4px solid var(--forest-600)' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
              Validated Records
            </div>
            <div style={{ fontSize: '1.9rem', fontWeight: 700, color: 'var(--forest-900)', marginTop: '4px' }}>
              1,460
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Daily 2023 observations
            </div>
          </div>

          <div className="card" style={{ borderLeft: '4px solid var(--forest-500)' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
              Covered Metropolises
            </div>
            <div style={{ fontSize: '1.9rem', fontWeight: 700, color: 'var(--forest-900)', marginTop: '4px' }}>
              4 Cities
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Istanbul, Ankara, Izmir, Bursa
            </div>
          </div>

          <div className="card" style={{ borderLeft: '4px solid var(--forest-400)' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
              Test Generalization (R²)
            </div>
            <div style={{ fontSize: '1.9rem', fontWeight: 700, color: 'var(--forest-900)', marginTop: '4px' }}>
              {metrics.test_r2}
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Untouched held-out test data
            </div>
          </div>

          <div className="card" style={{ borderLeft: '4px solid #d4a373' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>
              Mean Absolute Error
            </div>
            <div style={{ fontSize: '1.9rem', fontWeight: 700, color: 'var(--forest-900)', marginTop: '4px' }}>
              ±{metrics.test_mae}
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              AQI points residual error
            </div>
          </div>
        </div>

        {/* Workflow Diagram */}
        <div className="card" style={{ backgroundColor: 'var(--bg-card)', padding: '32px' }}>
          <div style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '1.35rem', marginBottom: '6px' }}>Scientific Inference Workflow</h2>
            <p style={{ fontSize: '0.92rem' }}>
              Transparent transformation from in-situ meteorological measurements to calibrated public health advisories.
            </p>
          </div>

          <div className="grid-4" style={{ gap: '16px' }}>
            <div className="workflow-step">
              <div className="step-number">1</div>
              <div>
                <h4 style={{ fontSize: '0.95rem', marginBottom: '4px' }}>Field Inputs</h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  PM2.5 & PM10 concentrations, ambient temperature (°C), and geographic station code.
                </p>
              </div>
            </div>

            <div className="workflow-step">
              <div className="step-number">2</div>
              <div>
                <h4 style={{ fontSize: '0.95rem', marginBottom: '4px' }}>Leak-Free Preprocessing</h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Median imputation, clipping physical bounds, one-hot location encoding & learned standard scaling.
                </p>
              </div>
            </div>

            <div className="workflow-step">
              <div className="step-number">3</div>
              <div>
                <h4 style={{ fontSize: '0.95rem', marginBottom: '4px' }}>Regularized Regression</h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Ridge estimator (α=1.0) maps weighted atmospheric parameters with zero tree overfitting.
                </p>
              </div>
            </div>

            <div className="workflow-step">
              <div className="step-number">4</div>
              <div>
                <h4 style={{ fontSize: '0.95rem', marginBottom: '4px' }}>Calibrated AQI & Advice</h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Predicted continuous AQI with ±5.12 uncertainty bracket and standardized EPA health tiers.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
