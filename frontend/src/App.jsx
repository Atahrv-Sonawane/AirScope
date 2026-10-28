import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import PredictionForm from './components/PredictionForm';
import PredictionResult from './components/PredictionResult';
import AnalyticsCharts from './components/AnalyticsCharts';
import ModelDetails from './components/ModelDetails';
import Footer from './components/Footer';
import { fetchHealth, fetchModelInfo, fetchAnalytics } from './services/api';
import { AlertCircle, RefreshCw } from 'lucide-react';
import './styles/main.css';

export default function App() {
  const [activeTab, setActiveTab] = useState('predictor');
  const [healthStatus, setHealthStatus] = useState(null);
  const [modelInfo, setModelInfo] = useState(null);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [predictionResult, setPredictionResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const health = await fetchHealth();
      setHealthStatus(health);

      if (health.status === 'healthy') {
        const [info, analytics] = await Promise.all([
          fetchModelInfo(),
          fetchAnalytics()
        ]);
        setModelInfo(info);
        setAnalyticsData(analytics);
      } else {
        setFetchError("FastAPI backend is offline or unreachable at http://localhost:8000. Start backend using: uvicorn main:app --reload");
      }
    } catch (err) {
      console.error("Initialization error:", err);
      setFetchError(err.message || "Failed to connect to AirScope backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        healthStatus={healthStatus}
      />

      <main style={{ flex: 1 }}>
        {fetchError && (
          <div className="container" style={{ marginTop: '20px' }}>
            <div className="alert alert-warning">
              <AlertCircle size={20} style={{ flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <strong>Backend Connectivity Notice:</strong> {fetchError}
                <div style={{ marginTop: '6px', fontSize: '0.82rem' }}>
                  To start the backend server, execute in your terminal:
                  <code style={{ marginLeft: '6px', background: '#f5ebd0', padding: '2px 6px', borderRadius: '4px' }}>
                    uvicorn backend.main:app --port 8000
                  </code>
                </div>
              </div>
              <button
                className="btn btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                onClick={loadData}
              >
                <RefreshCw size={13} /> Retry Connection
              </button>
            </div>
          </div>
        )}

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <Hero
            onStartPredicting={() => setActiveTab('predictor')}
            onViewAnalytics={() => setActiveTab('analytics')}
            modelInfo={modelInfo}
          />
        )}

        {/* Tab 2: Prediction Studio */}
        {activeTab === 'predictor' && (
          <section style={{ padding: '36px 0 48px' }}>
            <div className="container">
              <div className="section-header">
                <div className="badge badge-forest" style={{ marginBottom: '8px' }}>
                  Model Inference Studio
                </div>
                <h2>Air Quality Prediction Engine</h2>
                <p className="section-desc">
                  Simulate or enter genuine environmental measurements to generate real-time AQI predictions and public health advisories from the fitted Ridge pipeline.
                </p>
              </div>

              <div className="grid-2" style={{ alignItems: 'start' }}>
                <PredictionForm
                  onPredictionComplete={(result) => setPredictionResult(result)}
                  modelInfo={modelInfo}
                />
                <PredictionResult result={predictionResult} />
              </div>
            </div>
          </section>
        )}

        {/* Tab 3: Dataset Analytics */}
        {activeTab === 'analytics' && (
          <section style={{ padding: '36px 0 48px' }}>
            <div className="container">
              <div className="section-header">
                <div className="badge badge-forest" style={{ marginBottom: '8px' }}>
                  Data Science Validation
                </div>
                <h2>Dataset & Model Analytics Dashboard</h2>
                <p className="section-desc">
                  Empirical distributions, feature relationships, actual vs. predicted held-out test data evaluations, and candidate algorithm benchmark results.
                </p>
              </div>

              <AnalyticsCharts analyticsData={analyticsData} />
            </div>
          </section>
        )}

        {/* Tab 4: Model Specifications */}
        {activeTab === 'models' && (
          <section style={{ padding: '36px 0 48px' }}>
            <div className="container">
              <div className="section-header">
                <div className="badge badge-forest" style={{ marginBottom: '8px' }}>
                  Transparency & Governance
                </div>
                <h2>Machine Learning Model Specifications</h2>
                <p className="section-desc">
                  Comprehensive documentation of the training pipeline, feature schema, learned weights, test performance metrics, and operational boundaries.
                </p>
              </div>

              <ModelDetails modelInfo={modelInfo} />
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
