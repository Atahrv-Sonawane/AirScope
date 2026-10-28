import React from 'react';
import { Wind, ShieldCheck, Database, GitBranch } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{ backgroundColor: 'var(--bg-card)', borderTop: '1px solid var(--border-light)', padding: '40px 0 28px', marginTop: '64px' }}>
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '24px', marginBottom: '32px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <div style={{ width: '28px', height: '28px', backgroundColor: 'var(--forest-700)', color: 'white', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Wind size={16} />
              </div>
              <span style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--forest-900)' }}>AirScope</span>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', maxWidth: '380px', lineHeight: 1.5 }}>
              Production Machine Learning Air Quality Prediction System. Built with scikit-learn, FastAPI, and React.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '48px', flexWrap: 'wrap' }}>
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--forest-900)', textTransform: 'uppercase', marginBottom: '10px' }}>
                Data Provenance
              </div>
              <ul style={{ listStyle: 'none', fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                <li>Turkish Air Quality Dataset (2023)</li>
                <li>1,460 Daily Metropolitan Records</li>
                <li>Istanbul, Ankara, Izmir, Bursa</li>
                <li>EPA AQI Standardized Breakpoints</li>
              </ul>
            </div>

            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--forest-900)', textTransform: 'uppercase', marginBottom: '10px' }}>
                Pipeline Components
              </div>
              <ul style={{ listStyle: 'none', fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                <li>Python 3.13 & scikit-learn 1.8.0</li>
                <li>L2 Ridge Regression (α=1.0)</li>
                <li>FastAPI REST Microservice</li>
                <li>Vite & React Frontend Interface</li>
              </ul>
            </div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.76rem', color: 'var(--text-muted)', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            AirScope Environmental Intelligence System &copy; 2026. All evaluation metrics calculated on held-out test data.
          </div>
          <div style={{ display: 'flex', gap: '16px' }}>
            <span>R² = 0.7084</span>
            <span>MAE = ±4.039</span>
            <span>RMSE = ±5.117</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
