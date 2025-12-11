# MindScope — Mental Health Risk Prediction

## Overview

MindScope is a full-stack web application that predicts a user’s mental health risk (Low / Moderate / High) based on non-clinical survey inputs. The system uses a trained machine learning model (Random Forest) running on a FastAPI backend and a React frontend for user interaction and visualizations. The application includes a dedicated Data Visualization page that renders histograms, categorical distributions, scatter plots, box-summary, and a correlation heatmap based on the dataset.

This repository contains two main parts:
- backend — Python / FastAPI service, model training, and inference endpoints.
- frontend — React (Vite) application providing the UI.

## Repository structure

/
├─ backend/
│  ├─ data/
│  │  └─ mental_health.csv
│  ├─ model_artifacts/
│  │  ├─ model.joblib
│  │  ├─ schema.json
│  │  └─ metrics.json
│  ├─ train_model.py
│  ├─ app.py
│  └─ requirements.txt
|
├─ frontend/
│  ├─ index.html
│  ├─ package.json
│  ├─ vite.config.js
│  └─ src/
│     ├─ main.jsx
│     ├─ App.jsx
│     ├─ styles.css
│     ├─ components/
│     │  ├─ Navbar.jsx
│     │  ├─ Layout.jsx
│     │  ├─ GlassCard.jsx
│     │  └─ RiskBadge.jsx
│     └─ pages/
│        ├─ Home.jsx
│        ├─ Assess.jsx
│        ├─ DataVisualization.jsx
│        └─ About.jsx
└─ README.md

## Prerequisites

- Python 3.10+
- Node.js 18+ and npm
- pip

## Backend — Setup and Run

1. Create virtual environment:

python -m venv venv
venv\Scripts\activate  # Windows
source venv/bin/activate # macOS/Linux

2. Install dependencies:

pip install -r requirements.txt

3. Download dataset from Kaggle and place at:
backend/data/mental_health.csv

4. Train model:

python train_model.py

5. Run backend:

python -m uvicorn app:app --reload --port 8000

## Frontend — Setup and Run

cd frontend
npm install
npm run dev

Runs at: http://localhost:5173

## Data Visualization

The Data Visualization page displays:
- Histogram
- Categorical bar chart
- Scatter plot
- Box-summary visualization
- Correlation heatmap

Data is obtained from backend endpoint `/data_preview`.

## Testing

Use Postman or curl to test:
- GET /schema
- GET /metrics
- GET /data_preview
- POST /predict

## Troubleshooting

- Ensure dataset is placed correctly.
- Ensure model_artifacts are generated before running backend.
- If prediction fails, verify input schema.

## License

Specify preferred license or note all rights reserved.
