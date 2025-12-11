import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import GlassCard from "../components/GlassCard";
import RiskBadge from "../components/RiskBadge";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

const API = "http://localhost:8000";

export default function Assess({ onRiskChange }) {
  const [schema, setSchema] = useState([]);
  const [values, setValues] = useState({});
  const [result, setResult] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [schemaRes, metricsRes] = await Promise.all([
          axios.get(`${API}/schema`),
          axios.get(`${API}/metrics`),
        ]);

        const fields = schemaRes.data.fields || [];
        setSchema(fields);

        const init = {};
        fields.forEach((f) => {
          if (f.type === "numeric") {
            init[f.name] = f.default ?? f.min ?? 0;
          } else {
            init[f.name] = f.options?.[0] ?? "";
          }
        });
        setValues(init);

        setMetrics(metricsRes.data);
      } catch (e) {
        console.error(e);
        setError("Failed to load questions or metrics from server.");
      }
    };

    load();
  }, []);

  const handleChange = (field, raw) => {
    let val = raw;

    if (field.type === "numeric") {
      if (field.step === 0.5) {
        val = Number(raw);
      } else {
        val = parseInt(raw, 10);
      }
    }

    setValues((prev) => ({
      ...prev,
      [field.name]: val,
    }));
  };

  const handlePredict = async () => {
    setError("");
    try {
      const res = await axios.post(`${API}/predict`, { answers: values });
      setResult(res.data);

      const risk = (res.data.predicted_class || "").toLowerCase();
      if (risk === "medium") onRiskChange("moderate");
      else onRiskChange(risk);
    } catch (e) {
      console.error(e.response?.data || e.message);
      setError("Prediction failed. Please ensure all fields are filled.");
    }
  };

  // --------- GRAPH DATA (fixed colors) ----------
  const f1Data = useMemo(() => {
    if (!metrics) return [];

    const report = metrics.classification_report || {};
    const labelsFromMetrics = metrics.labels || [];
    const labels =
      Array.isArray(labelsFromMetrics) && labelsFromMetrics.length > 0
        ? labelsFromMetrics
        : Object.keys(report).filter(
            (k) => !["accuracy", "macro avg", "weighted avg"].includes(k)
          );

    return labels.map((label) => {
      const entry = report[label];
      let f1 = 0;
      if (entry && typeof entry === "object") {
        f1 = entry["f1-score"] ?? entry["f1_score"] ?? entry.f1 ?? 0;
      }
      return { label, f1: Number(f1) || 0 };
    });
  }, [metrics]);

  // color map for bars
  const colorForLabel = (label) => {
    const l = label.toLowerCase();
    if (l.includes("low")) return "#10b981"; // green
    if (l.includes("moderate") || l.includes("medium")) return "#f59e0b"; // amber
    if (l.includes("high")) return "#ef4444"; // red
    // fallback
    return "#3b82f6";
  };

  return (
    <>
      <h1 className="page-title">Mental Health Assessment</h1>
      <p className="page-subtitle">
        Answer the questions honestly. The AI model will estimate your mental
        health risk level based on your inputs.
      </p>

      <div className="assess-grid">
        {/* LEFT: FORM */}
        <GlassCard>
          <h2 style={{ marginTop: 0, marginBottom: 14 }}>Questionnaire</h2>

          {schema.map((field) => (
            <div className="field-group" key={field.name}>
              <label className="field-label" htmlFor={field.name}>
                {field.label}
              </label>

              {/* Stress level: select 1–10 ordered */}
              {field.type === "numeric" && field.name === "stress_level" ? (
                <select
                  id={field.name}
                  className="field-control"
                  value={values[field.name] ?? ""}
                  onChange={(e) => handleChange(field, e.target.value)}
                >
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              ) : field.type === "numeric" ? (
                <input
                  id={field.name}
                  type="number"
                  className="field-control"
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  value={values[field.name] ?? ""}
                  onChange={(e) => handleChange(field, e.target.value)}
                />
              ) : (
                <select
                  id={field.name}
                  className="field-control"
                  value={values[field.name] ?? ""}
                  onChange={(e) => handleChange(field, e.target.value)}
                >
                  {field.options?.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              )}

              {field.name === "sleep_hours" && (
                <div className="muted">Sleep hours step: 0.5</div>
              )}
            </div>
          ))}

          <button className="primary-btn" onClick={handlePredict}>
            Predict Mental Health Risk
          </button>

          {error && (
            <p style={{ color: "#fecaca", marginTop: 10 }}>{error}</p>
          )}
        </GlassCard>

        {/* RIGHT: RESULT */}
        <GlassCard>
          <h2 style={{ marginTop: 0, marginBottom: 10 }}>Prediction Result</h2>
          {!result && (
            <p className="muted">
              Fill in the form and click <b>Predict</b> to view your result.
            </p>
          )}

          {result && (
            <>
              <p style={{ marginBottom: 8 }}>
                Predicted risk:{" "}
                <strong>{result.predicted_class}</strong>
              </p>
              <RiskBadge level={result.predicted_class} />

              <p className="muted" style={{ marginTop: 14 }}>
                Model confidence:
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {Object.entries(result.probabilities || {}).map(
                  ([label, p]) => (
                    <span key={label} className="metric-pill">
                      {label}: {(p * 100).toFixed(1)}%
                    </span>
                  )
                )}
              </div>
            </>
          )}
        </GlassCard>
      </div>

      {/* BOTTOM: GRAPH */}
      {metrics && (
        <GlassCard style={{ marginTop: 28 }}>
          <h2 style={{ marginTop: 0, marginBottom: 6 }}>Model Performance</h2>
          <p className="muted" style={{ marginBottom: 10 }}>
            Overall accuracy:{" "}
            <strong>
              {metrics.accuracy !== null
                ? (metrics.accuracy * 100).toFixed(1)
                : "N/A"}
              %
            </strong>
          </p>

          {f1Data.length === 0 ? (
            <p className="muted">No class-wise F1 data available.</p>
          ) : (
            <div style={{ width: "100%", height: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={f1Data}>
                  <XAxis dataKey="label" />
                  <YAxis domain={[0, 1]} />
                  <Tooltip />
                  <Bar dataKey="f1">
                    {f1Data.map((entry, idx) => (
                      <Cell key={`cell-${idx}`} fill={colorForLabel(entry.label)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </GlassCard>
      )}
    </>
  );
}
