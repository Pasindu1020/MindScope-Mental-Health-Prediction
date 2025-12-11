from pathlib import Path
from typing import Any, Dict, List

import json
import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

ARTIFACT_DIR = Path("model_artifacts")
MODEL_PATH = ARTIFACT_DIR / "model.joblib"
SCHEMA_PATH = ARTIFACT_DIR / "schema.json"
METRICS_PATH = ARTIFACT_DIR / "metrics.json"
DATA_PATH = Path("data/mental_health.csv")

app = FastAPI(title="Mental Health Risk API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# load model and schema
if not MODEL_PATH.exists() or not SCHEMA_PATH.exists():
    raise RuntimeError("Run train_model.py first to generate model & schema.")

model = joblib.load(MODEL_PATH)
with open(SCHEMA_PATH, "r", encoding="utf-8") as f:
    schema: List[Dict[str, Any]] = json.load(f)

if METRICS_PATH.exists():
    with open(METRICS_PATH, "r", encoding="utf-8") as f:
        metrics = json.load(f)
else:
    metrics = {
        "accuracy": None,
        "labels": [],
        "confusion_matrix": [],
        "classification_report": {},
    }


class PredictRequest(BaseModel):
    answers: Dict[str, Any]


class PredictResponse(BaseModel):
    predicted_class: str
    probabilities: Dict[str, float]


@app.get("/")
def root():
    return {"message": "Mental Health Risk API running", "endpoints": ["/schema", "/metrics", "/predict", "/data_preview"]}


@app.get("/schema")
def get_schema():
    return {"fields": schema}


@app.get("/metrics")
def get_metrics():
    return metrics


@app.post("/predict", response_model=PredictResponse)
def predict(req: PredictRequest):
    feature_names = [f["name"] for f in schema]
    missing = [name for name in feature_names if name not in req.answers]
    if missing:
        raise HTTPException(status_code=400, detail=f"Missing fields: {missing}")

    # Build DataFrame to preserve column names for ColumnTransformer
    row_dict = {name: req.answers[name] for name in feature_names}
    X = pd.DataFrame([row_dict], columns=feature_names)

    try:
        proba = model.predict_proba(X)[0]
        classes = model.classes_
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed inside model: {e}")

    predicted_idx = int(np.argmax(proba))
    predicted_class = str(classes[predicted_idx])
    probabilities = {str(label): float(p) for label, p in zip(classes, proba)}

    return PredictResponse(predicted_class=predicted_class, probabilities=probabilities)


@app.get("/data_preview")
def data_preview(limit: int = 500):
    """
    Return a preview of the dataset and some aggregated stats for visualizations.
    - sample_rows: up to `limit` rows as list of dicts
    - numeric_stats: for each numeric column -> min, max, median, q1, q3, bins(hist)
    - categorical_counts: for each categorical col -> dict(value -> count)
    - correlation: correlation matrix for numeric columns (dict of dict)
    """
    if not DATA_PATH.exists():
        raise HTTPException(status_code=404, detail="Dataset file not found on server.")

    df = pd.read_csv(DATA_PATH)

    # drop any columns that are pure-nan
    df = df.dropna(axis=1, how="all")

    # define numeric columns (the same ones used in model)
    numeric_cols = [
        "age",
        "stress_level",
        "sleep_hours",
        "physical_activity_days",
        "social_support_score",
        "productivity_score",
    ]
    numeric_cols = [c for c in numeric_cols if c in df.columns]

    # categorical columns = other columns except target
    categorical_cols = [c for c in df.columns if c not in numeric_cols and c != "mental_health_risk"]

    # sample rows
    sample_rows = df.head(limit).to_dict(orient="records")

    numeric_stats = {}
    for col in numeric_cols:
        col_ser = pd.to_numeric(df[col], errors="coerce").dropna()
        if col_ser.empty:
            continue
        q1 = float(col_ser.quantile(0.25))
        q2 = float(col_ser.quantile(0.5))
        q3 = float(col_ser.quantile(0.75))
        mn = float(col_ser.min())
        mx = float(col_ser.max())
        # histogram bins (10 bins)
        counts, edges = np.histogram(col_ser, bins=10)
        bins = []
        for i in range(len(counts)):
            bins.append({"bin_left": float(edges[i]), "bin_right": float(edges[i + 1]), "count": int(counts[i])})
        numeric_stats[col] = {
            "min": mn,
            "q1": q1,
            "median": q2,
            "q3": q3,
            "max": mx,
            "hist_bins": bins,
        }

    categorical_counts = {}
    for col in categorical_cols:
        counts = df[col].astype(str).value_counts().to_dict()
        # convert numpy ints to int
        categorical_counts[col] = {str(k): int(v) for k, v in counts.items()}

    # correlation matrix for numeric columns
    corr = {}
    if numeric_cols:
        corr_df = df[numeric_cols].apply(pd.to_numeric, errors="coerce").corr()
        for i in corr_df.index:
            corr[i] = {j: (None if pd.isna(corr_df.loc[i, j]) else float(corr_df.loc[i, j])) for j in corr_df.columns}

    return {
        "sample_rows": sample_rows,
        "numeric_stats": numeric_stats,
        "categorical_counts": categorical_counts,
        "correlation": corr,
    }
