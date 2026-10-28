// API service for AirScope Air Quality Prediction System
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export async function fetchHealth() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/health`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    return await res.json();
  } catch (err) {
    console.warn("Backend health check failed:", err.message);
    return { status: "offline", error: err.message };
  }
}

export async function fetchModelInfo() {
  const res = await fetch(`${API_BASE_URL}/api/model-info`);
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.detail || `HTTP ${res.status}: Failed to fetch model info`);
  }
  return await res.json();
}

export async function fetchAnalytics() {
  const res = await fetch(`${API_BASE_URL}/api/analytics`);
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.detail || `HTTP ${res.status}: Failed to fetch analytics data`);
  }
  return await res.json();
}

export async function predictAirQuality(payload) {
  const res = await fetch(`${API_BASE_URL}/api/predict`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    if (errData.detail) {
      if (Array.isArray(errData.detail)) {
        throw new Error(errData.detail.map(d => `${d.loc ? d.loc.join('.') : ''}: ${d.msg}`).join(', '));
      }
      throw new Error(errData.detail);
    }
    throw new Error(`HTTP ${res.status}: Prediction request failed`);
  }

  return await res.json();
}
