import React, { useState } from 'react';
import { Sliders, RotateCcw, Sparkles, MapPin, Wind, Thermometer, AlertCircle, Loader2 } from 'lucide-react';
import { predictAirQuality } from '../services/api';

const PRESETS = [
  {
    name: 'Clean Coastal Air',
    tag: 'Good Air Profile',
    data: { location: 'Izmir', pm2_5: 12.5, pm10: 25.0, temperature: 18.5 }
  },
  {
    name: 'Typical Urban Baseline',
    tag: 'Dataset Mean',
    data: { location: 'Istanbul', pm2_5: 35.1, pm10: 68.2, temperature: 20.1 }
  },
  {
    name: 'High Inversion Episode',
    tag: 'Winter High PM',
    data: { location: 'Bursa', pm2_5: 58.0, pm10: 110.0, temperature: 7.5 }
  },
  {
    name: 'Dry Summer Smog',
    tag: 'High Heat & Dust',
    data: { location: 'Ankara', pm2_5: 48.0, pm10: 95.0, temperature: 33.5 }
  }
];

export default function PredictionForm({ onPredictionComplete, modelInfo }) {
  const [formData, setFormData] = useState({
    location: 'Istanbul',
    pm2_5: 35.08,
    pm10: 69.77,
    temperature: 19.98
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (field, value) => {
    setError(null);
    setFormData(prev => ({
      ...prev,
      [field]: field === 'location' ? value : parseFloat(value) || 0
    }));
  };

  const handleReset = () => {
    setFormData({
      location: 'Istanbul',
      pm2_5: 35.08,
      pm10: 69.77,
      temperature: 19.98
    });
    setError(null);
  };

  const applyPreset = (preset) => {
    setFormData(preset.data);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Frontend validation
    if (formData.pm2_5 < 0 || formData.pm10 < 0) {
      setError("Particulate matter (PM2.5 / PM10) cannot physically be negative.");
      setLoading(false);
      return;
    }

    try {
      const result = await predictAirQuality({
        location: formData.location,
        pm2_5: Number(formData.pm2_5),
        pm10: Number(formData.pm10),
        temperature: Number(formData.temperature)
      });
      onPredictionComplete(result);
    } catch (err) {
      setError(err.message || "Failed to communicate with prediction service. Ensure the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ padding: '28px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', color: 'var(--forest-900)' }}>Environmental Parameter Input</h3>
          <p style={{ fontSize: '0.85rem' }}>Enter field measurements to run against the trained Ridge regression pipeline.</p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="btn btn-secondary"
          style={{ padding: '6px 12px', fontSize: '0.82rem' }}
          title="Reset to dataset average values"
        >
          <RotateCcw size={14} /> Reset
        </button>
      </div>

      {/* Preset Profiles */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase' }}>
          Select Atmospheric Scenario Preset:
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {PRESETS.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => applyPreset(preset)}
              style={{
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                padding: '6px 12px',
                fontSize: '0.82rem',
                cursor: 'pointer',
                textAlign: 'left',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                color: 'var(--forest-900)'
              }}
            >
              <Sparkles size={13} style={{ color: 'var(--forest-600)' }} />
              <span style={{ fontWeight: 600 }}>{preset.name}</span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>({preset.tag})</span>
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <div>
            <strong>Input / API Error:</strong> {error}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Location Dropdown */}
        <div className="form-group">
          <div className="form-label-row">
            <label className="form-label" htmlFor="location">
              <MapPin size={15} style={{ verticalAlign: 'middle', marginRight: '4px', color: 'var(--forest-600)' }} />
              Monitoring Location
            </label>
            <span className="form-unit">Categorical Feature</span>
          </div>
          <select
            id="location"
            className="form-select"
            value={formData.location}
            onChange={(e) => handleChange('location', e.target.value)}
          >
            <option value="Istanbul">Istanbul (Marmara Coastal / High Density)</option>
            <option value="Ankara">Ankara (Central Anatolian Continental Plateau)</option>
            <option value="Izmir">Izmir (Aegean Maritime Basin)</option>
            <option value="Bursa">Bursa (Industrial / Mountain Valley Foothill)</option>
          </select>
        </div>

        {/* PM2.5 Numeric + Range */}
        <div className="form-group">
          <div className="form-label-row">
            <label className="form-label" htmlFor="pm2_5">
              <Wind size={15} style={{ verticalAlign: 'middle', marginRight: '4px', color: 'var(--forest-600)' }} />
              PM2.5 (Fine Particulate Matter)
            </label>
            <span className="form-unit">µg/m³</span>
          </div>
          <input
            type="number"
            id="pm2_5"
            className="form-input"
            step="0.1"
            min="0"
            max="150"
            value={formData.pm2_5}
            onChange={(e) => handleChange('pm2_5', e.target.value)}
            required
          />
          <div className="slider-container">
            <input
              type="range"
              className="range-slider"
              min="0"
              max="100"
              step="0.5"
              value={formData.pm2_5}
              onChange={(e) => handleChange('pm2_5', e.target.value)}
            />
          </div>
          <div className="range-bounds">
            <span>0 µg/m³ (Pristine)</span>
            <span>Dataset Mean: 35.1 µg/m³</span>
            <span>100 µg/m³ (Severe)</span>
          </div>
        </div>

        {/* PM10 Numeric + Range */}
        <div className="form-group">
          <div className="form-label-row">
            <label className="form-label" htmlFor="pm10">
              <Wind size={15} style={{ verticalAlign: 'middle', marginRight: '4px', color: 'var(--forest-600)' }} />
              PM10 (Inhalable Coarse Particles)
            </label>
            <span className="form-unit">µg/m³</span>
          </div>
          <input
            type="number"
            id="pm10"
            className="form-input"
            step="0.1"
            min="0"
            max="250"
            value={formData.pm10}
            onChange={(e) => handleChange('pm10', e.target.value)}
            required
          />
          <div className="slider-container">
            <input
              type="range"
              className="range-slider"
              min="0"
              max="180"
              step="1"
              value={formData.pm10}
              onChange={(e) => handleChange('pm10', e.target.value)}
            />
          </div>
          <div className="range-bounds">
            <span>0 µg/m³ (Clean)</span>
            <span>Dataset Mean: 69.8 µg/m³</span>
            <span>180 µg/m³ (Dust/Inversion)</span>
          </div>
        </div>

        {/* Temperature Numeric + Range */}
        <div className="form-group">
          <div className="form-label-row">
            <label className="form-label" htmlFor="temperature">
              <Thermometer size={15} style={{ verticalAlign: 'middle', marginRight: '4px', color: 'var(--forest-600)' }} />
              Ambient Temperature
            </label>
            <span className="form-unit">°C</span>
          </div>
          <input
            type="number"
            id="temperature"
            className="form-input"
            step="0.1"
            min="-20"
            max="50"
            value={formData.temperature}
            onChange={(e) => handleChange('temperature', e.target.value)}
            required
          />
          <div className="slider-container">
            <input
              type="range"
              className="range-slider"
              min="0"
              max="40"
              step="0.5"
              value={formData.temperature}
              onChange={(e) => handleChange('temperature', e.target.value)}
            />
          </div>
          <div className="range-bounds">
            <span>0°C (Cold Winter)</span>
            <span>Dataset Mean: 20.0°C</span>
            <span>40°C (Summer Heat)</span>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%', padding: '12px', fontSize: '1rem', marginTop: '10px' }}
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 size={18} className="spin" style={{ animation: 'spin 1s linear infinite' }} />
              Processing via ML Pipeline...
            </>
          ) : (
            <>
              <Sliders size={18} /> Compute Air Quality Prediction
            </>
          )}
        </button>
      </form>
    </div>
  );
}
