import React from 'react';
import { Wind, Activity, CheckCircle2, AlertCircle } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, healthStatus }) {
  const isOnline = healthStatus && healthStatus.status === 'healthy';

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a href="#overview" onClick={() => setActiveTab('overview')} className="brand">
          <div className="brand-icon">
            <Wind size={20} strokeWidth={2.2} />
          </div>
          <div>
            <div className="brand-title">AirScope</div>
            <div className="brand-subtitle">Environmental Analytics</div>
          </div>
        </a>

        <nav>
          <ul className="nav-links">
            <li>
              <button
                className={`nav-btn ${activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => setActiveTab('overview')}
              >
                Overview
              </button>
            </li>
            <li>
              <button
                className={`nav-btn ${activeTab === 'predictor' ? 'active' : ''}`}
                onClick={() => setActiveTab('predictor')}
              >
                Predict Air Quality
              </button>
            </li>
            <li>
              <button
                className={`nav-btn ${activeTab === 'analytics' ? 'active' : ''}`}
                onClick={() => setActiveTab('analytics')}
              >
                Dataset Analytics
              </button>
            </li>
            <li>
              <button
                className={`nav-btn ${activeTab === 'models' ? 'active' : ''}`}
                onClick={() => setActiveTab('models')}
              >
                Model Specification
              </button>
            </li>
          </ul>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {isOnline ? (
            <div className="badge badge-forest" title="FastAPI backend connected and model pipeline ready">
              <span className="badge-dot" style={{ backgroundColor: '#2d6a4f' }} />
              API Online (Ridge Model)
            </div>
          ) : (
            <div className="badge badge-outline" style={{ color: '#b91c1c', borderColor: '#fca5a5' }} title="Backend is offline or starting">
              <span className="badge-dot" style={{ backgroundColor: '#b91c1c' }} />
              API Disconnected
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
