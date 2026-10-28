# AirScope — Air Quality Prediction System
### *End-to-End Environmental Machine Learning Web Application*

[![Python](https://img.shields.io/badge/Python-3.13+-1b4332?style=flat&logo=python)](https://python.org)
[![scikit-learn](https://img.shields.io/badge/scikit--learn-v1.8.0-2d6a4f?style=flat&logo=scikit-learn)](https://scikit-learn.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-v0.156-40916c?style=flat&logo=fastapi)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19.x-52b788?style=flat&logo=react)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-v8.3-74c69d?style=flat&logo=vite)](https://vitejs.dev)

---

## 1. Project Overview

**AirScope** is a production-grade environmental analytics and air quality prediction system. Using empirical meteorological and pollutant measurements, AirScope forecasts the continuous **Air Quality Index (AQI)** and translates predictions into standardized public health advisories (US EPA / WHO framework).

Unlike static dashboards or mockup prototypes, AirScope features:
- A scikit-learn machine learning pipeline trained and evaluated on 1,460 verified daily observations.
- Leak-free preprocessing with median imputation, physical bound clipping, categorical one-hot encoding, and feature scaling.
- A high-performance **FastAPI** REST backend serving low-latency predictions with model metadata and uncertainty intervals.
- A refined **React + Vite** environmental web application styled with climate-tech aesthetics, live validation, and interactive analytics charts powered by Recharts.

---

## 2. Dataset Analysis & Data Science Diagnostics

The supplied dataset (`data/air_quality.csv`) records 1,460 daily environmental observations across 4 major metropolises in Turkey (Istanbul, Ankara, Izmir, Bursa) covering all 365 days of 2023.

### Schema & Summary Statistics
| Column | Type | Physical Range | Mean | Description |
|---|---|---|---|---|
| `date` | `object` | 2023-01-01 to 2023-12-31 | — | Observation date (365 days per city) |
| `location` | `object` | 4 cities | — | Istanbul (365), Ankara (365), Izmir (365), Bursa (365) |
| `pm2.5` | `float64` | 2.94 to 67.08 µg/m³ | 35.08 | Fine particulate matter (≤ 2.5 µm) |
| `pm10` | `float64` | 0.00* to 142.22 µg/m³ | 69.77 | Inhalable particulate matter (≤ 10 µm) |
| `temperature` | `float64` | 5.10 to 35.00 °C | 19.98 | Ambient monitoring site temperature |
| **`predicted_aqi`** | `float64` | 15.00 to 78.93 | 44.50 | **Continuous Ground-Truth Target Variable** |

*\*Note: One sensor calibration artifact (`pm10 = -0.19` on 2023-04-19 Ankara) was identified during EDA and clipped to physical zero (`pm10 >= 0.0`).*

### Task Identification
- **Primary Task:** **Regression** (predicting continuous numerical AQI).
- **Secondary Interpretive Layer:** Discretization into standard health risk tiers:
  - 0 – 50: **Good**
  - 51 – 100: **Moderate**
  - 101 – 150: **Unhealthy for Sensitive Groups**
  - 151 – 200: **Unhealthy**
  - 201 – 300: **Very Unhealthy**
  - 301+: **Hazardous**

### Statistical & Physical Correlations
- `pm10` vs AQI: **+0.654** (strong positive correlation)
- `pm2.5` vs AQI: **+0.567** (strong positive correlation)
- `temperature` vs AQI: **-0.171** (negative correlation; warmer temperatures facilitate boundary layer mixing and atmospheric dispersion)
- Temporal Autocorrelation: Lag-1 autocorrelation across all cities is near-zero ($-0.10$ to $+0.038$), confirming that daily observations represent independent meteorological days rather than a drifting autoregressive series.

---

## 3. Candidate Algorithm Comparison & Model Selection

Six candidate regression algorithms were evaluated using identical 5-fold cross-validation on an 80% training set (1,168 samples), holding out an untouched 20% test set (292 samples) for final verification.

### Cross-Validation Comparison Table (Training Set)
| Candidate Model | Train R² | Val R² (Mean ± Std) | Val MAE (Mean ± Std) | Val RMSE (Mean ± Std) | Generalization Note |
|---|---|---|---|---|---|
| **Ridge Regression (Selected)** | **0.7451** | **0.7385 ± 0.0205** | **3.9340 ± 0.1271** | **4.8681 ± 0.0572** | **Optimal validation score & parsimony** |
| Linear Regression | 0.7451 | 0.7385 ± 0.0205 | 3.9342 ± 0.1271 | 4.8682 ± 0.0568 | Identical baseline, unregularized |
| Gradient Boosting Regressor | 0.7954 | 0.7157 ± 0.0099 | 4.0925 ± 0.1523 | 5.0843 ± 0.1625 | Slight tree overfit |
| Extra Trees Regressor | 0.8207 | 0.7147 ± 0.0190 | 4.0926 ± 0.0872 | 5.0875 ± 0.1129 | Variance in splits |
| HistGradientBoosting Regressor | 0.7805 | 0.7088 ± 0.0082 | 4.1269 ± 0.1795 | 5.1465 ± 0.1793 | Sub-optimal CV |
| Random Forest Regressor | 0.8838 | 0.7050 ± 0.0182 | 4.1538 ± 0.1229 | 5.1739 ± 0.1009 | Substantial train overfit (0.88 vs 0.70) |

### Selected Model: Ridge Regression
**Why Ridge was selected:**
1. Achieved the **highest validation $R^2$ (0.7385)** and **lowest validation RMSE (4.8681)** across all 5 cross-validation folds.
2. Ensemble tree models (Random Forest, Extra Trees) showed noticeable training set memorization ($R^2 = 0.8838$ train vs $0.7050$ validation).
3. Ridge L2 regularization ($\alpha = 1.0$) prevents extreme coefficient swings and provides stable, interpretable predictions on unseen locations.

### Final Held-Out Test Set Performance (292 Samples)
- **Test $R^2$ Score:** **0.7084**
- **Test Mean Absolute Error (MAE):** **4.0392 AQI points**
- **Test Root Mean Squared Error (RMSE):** **5.1166 AQI points**
- **Learned Formula Intercept:** `44.3612`
- **Standardized Feature Coefficients:**
  - `pm10`: $+5.8813$
  - `pm2.5`: $+5.1130$
  - `temperature`: $-1.7515$
  - `location_Bursa`: $+0.3949$
  - `location_Istanbul`: $+0.0698$
  - `location_Ankara`: $-0.2294$
  - `location_Izmir`: $-0.2352$

---

## 4. Project Directory Structure

```text
ML mini Project/
├── backend/
│   ├── main.py                  # FastAPI server with /health, /predict, /model-info, /analytics
│   ├── train_model.py           # ML training, cross-validation, and artifact generator
│   ├── evaluate_model.py        # Independent model verification & test script
│   ├── requirements.txt         # Python dependencies
│   ├── models/
│   │   └── best_model.joblib    # Serialized scikit-learn Pipeline artifact
│   └── artifacts/
│       ├── model_metadata.json  # Schema, metrics, feature ranges, and coefficients
│       ├── analytics_data.json  # Precomputed distribution, test scatter, and benchmarks
│       └── model_evaluation_plot.png
├── frontend/
│   ├── index.html               # Main HTML entry with typography & metadata
│   ├── package.json             # NPM dependencies (React, Vite, Recharts, Lucide)
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx              # Main tab controller & state management
│       ├── components/
│       │   ├── Navbar.jsx       # Brand navigation & live API health badge
│       │   ├── Hero.jsx         # Overview, key metrics, and inference workflow
│       │   ├── PredictionForm.jsx   # Interactive form with synchronized sliders & presets
│       │   ├── PredictionResult.jsx # Output display, EPA gauge bar, & uncertainty bracket
│       │   ├── AnalyticsCharts.jsx  # Recharts scatter plot, benchmarks, & histograms
│       │   ├── ModelDetails.jsx     # Technical specs & scientific limitations
│       │   └── Footer.jsx
│       ├── services/
│       │   └── api.js           # REST client with error handling
│       └── styles/
│           ├── main.css         # Environmental design system (forest green / sage / off-white)
│           └── index.css        # Minimal CSS canvas reset
├── data/
│   └── air_quality.csv          # 1,460 rows × 6 columns dataset
├── scripts/
│   ├── inspect_dataset.py       # Comprehensive EDA script
│   ├── test_backend.py          # Automated TestClient API verification
│   └── e2e_test.py              # End-to-end integration test with live server
├── README.md                    # Technical documentation
└── .gitignore
```

---

## 5. Quickstart & Installation Guide

### Prerequisites
- Python 3.10+ (Tested on Python 3.13)
- Node.js 18+ (Tested on Node v22.19)
- npm 9+ (Tested on npm 10.9)

### Step 1: Install Backend Dependencies
```bash
# From workspace root
pip install -r backend/requirements.txt
```

### Step 2: Train & Save the Machine Learning Model
```bash
python backend/train_model.py
```
*This executes 5-fold cross-validation across all 6 candidate models, selects the best model (Ridge), evaluates on the 292-sample test set, and saves `backend/models/best_model.joblib` and metadata.*

### Step 3: Run Backend Verification & Evaluation
```bash
python backend/evaluate_model.py
```

### Step 4: Start the FastAPI Backend Server
```bash
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```
- API Documentation (Swagger UI): `http://127.0.0.1:8000/docs`
- Health check: `http://127.0.0.1:8000/api/health`

### Step 5: Install & Start the Frontend
In a separate terminal window:
```bash
cd frontend
npm install
npm run dev
```
Open `http://127.0.0.1:5173/` in your browser.

---

## 6. End-to-End Testing

To run the automated verification suite against the running backend:
```bash
python scripts/e2e_test.py
```
This suite verifies:
1. Health endpoint availability (`GET /api/health`).
2. Schema structure & test metrics (`GET /api/model-info`).
3. Analytics precomputations (`GET /api/analytics`).
4. Live predictions using genuine historical rows from `data/air_quality.csv`.
5. Automatic rejection of out-of-domain locations or physically invalid negative PM values (HTTP 422).

---

## 7. Production Deployment Instructions

### Docker Production Setup

**Backend `Dockerfile`:**
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ ./backend/
COPY data/ ./data/
EXPOSE 8000
CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

**Frontend `Dockerfile`:**
```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
ARG VITE_API_URL=https://api.yourdomain.com
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

---

## 8. Scientific Limitations & Future Directions

1. **Geographic Coverage:** The current model is calibrated specifically for 4 Turkish metropolises (Istanbul, Ankara, Izmir, Bursa). Regional topography differences (e.g. coastal humidity in Izmir vs. continental elevation in Ankara) are captured via categorical one-hot intercepts.
2. **Missing Secondary Pollutants:** Photochemical oxidants ($O_3$, $NO_2$, $SO_2$, $CO$) are not recorded in the baseline dataset. When available in expanded sensor networks, multi-pollutant maximum-sub-index calculations will increase fidelity.
3. **Extreme Weather Anomalies:** High wind dispersion events or sudden industrial particulate releases deviate from linear atmospheric mechanics; continuous model retraining on quarterly incoming streams is recommended.
