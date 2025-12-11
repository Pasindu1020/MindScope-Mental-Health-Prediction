import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

# ================= CONFIG =================
DATASET_PATH = Path("data/mental_health.csv")
TARGET_COL = "mental_health_risk"

# ONLY these are treated as numeric
NUMERIC_COLS = [
    "age",
    "stress_level",
    "sleep_hours",
    "physical_activity_days",
    "social_support_score",
    "productivity_score",
]

# Columns we never use
REMOVE_COLS = [
    "Depression_Score",
    "Anxiety_Score",
    "depression_score",
    "anxiety_score",
]

ARTIFACT_DIR = Path("model_artifacts")
ARTIFACT_DIR.mkdir(exist_ok=True)


def load_dataset():
    if not DATASET_PATH.exists():
        raise FileNotFoundError("Put mental_health.csv in backend/data/")
    return pd.read_csv(DATASET_PATH)


def build_schema(df, categorical_cols):
    """
    Build schema for frontend: ordered numeric + auto categorical.
    """
    schema = []

    # Ordered numeric fields
    for col in NUMERIC_COLS:
        if col not in df.columns:
            raise ValueError(f"Required numeric column '{col}' not found in dataset.")

        col_series = pd.to_numeric(df[col], errors="coerce")
        col_series = col_series.dropna()

        if col_series.empty:
            raise ValueError(f"Numeric column '{col}' has no valid numeric data.")

        field = {
            "name": col,
            "label": col.replace("_", " ").title(),
            "type": "numeric",
            "step": 0.5 if col == "sleep_hours" else 1,
        }

        if col == "stress_level":
            field["min"] = 1
            field["max"] = 10
            field["default"] = 5
        else:
            field["min"] = int(col_series.min())
            field["max"] = int(col_series.max())
            field["default"] = int(col_series.median())

        schema.append(field)

    # Categorical fields (derived from dataset)
    for col in categorical_cols:
        series = df[col].dropna().astype(str)
        options = sorted(series.unique().tolist())
        schema.append(
            {
                "name": col,
                "label": col.replace("_", " ").title(),
                "type": "categorical",
                "options": options,
            }
        )

    return schema


def main():
    df = load_dataset()

    # Drop unwanted columns if present
    df = df.drop(columns=[c for c in REMOVE_COLS if c in df.columns], errors="ignore")

    if TARGET_COL not in df.columns:
        raise ValueError(
            f"Target column '{TARGET_COL}' not found. Available: {df.columns.tolist()}"
        )

    df = df.dropna(subset=[TARGET_COL])

    # Auto-detect categorical columns: everything except numeric + target
    categorical_cols = [
        c
        for c in df.columns
        if c not in NUMERIC_COLS and c != TARGET_COL
    ]

    schema = build_schema(df, categorical_cols)

    feature_cols = NUMERIC_COLS + categorical_cols
    X = df[feature_cols]
    y = df[TARGET_COL].astype(str)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, stratify=y, random_state=42
    )

    preprocessor = ColumnTransformer(
        transformers=[
            (
                "num",
                Pipeline(
                    [
                        ("imputer", SimpleImputer(strategy="median")),
                    ]
                ),
                NUMERIC_COLS,
            ),
            (
                "cat",
                Pipeline(
                    [
                        ("imputer", SimpleImputer(strategy="most_frequent")),
                        ("onehot", OneHotEncoder(handle_unknown="ignore")),
                    ]
                ),
                categorical_cols,
            ),
        ]
    )

    model = Pipeline(
        [
            ("preprocessor", preprocessor),
            (
                "clf",
                RandomForestClassifier(
                    n_estimators=300,
                    random_state=42,
                    class_weight="balanced",
                ),
            ),
        ]
    )

    model.fit(X_train, y_train)
    y_pred = model.predict(X_test)

    metrics = {
        "accuracy": accuracy_score(y_test, y_pred),
        "labels": sorted(y.unique()),
        "confusion_matrix": confusion_matrix(
            y_test, y_pred, labels=sorted(y.unique())
        ).tolist(),
        "classification_report": classification_report(
            y_test, y_pred, output_dict=True
        ),
    }

    # Save artifacts
    ARTIFACT_DIR.mkdir(exist_ok=True)
    joblib.dump(model, ARTIFACT_DIR / "model.joblib")
    with open(ARTIFACT_DIR / "schema.json", "w", encoding="utf-8") as f:
        json.dump(schema, f, indent=2)
    with open(ARTIFACT_DIR / "metrics.json", "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)

    print("✅ Training finished successfully.")
    print("✅ Depression/Anxiety removed from features.")
    print("✅ Schema & model now perfectly aligned.")


if __name__ == "__main__":
    main()
