import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import GlassCard from "../components/GlassCard";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ScatterChart,
  Scatter,
  Legend,
} from "recharts";

const API = "http://localhost:8000";

export default function DataVisualization() {
  const [dataPreview, setDataPreview] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get(`${API}/data_preview`)
      .then((res) => setDataPreview(res.data))
      .catch((e) => {
        console.error(e);
        setError("Failed to load data preview from backend.");
      });
  }, []);

  // Build histogram data for a chosen numeric column (example: stress_level)
  const histogramFor = (col) => {
    if (!dataPreview || !dataPreview.numeric_stats[col]) return [];
    return dataPreview.numeric_stats[col].hist_bins.map((b) => ({
      name: `${b.bin_left.toFixed(1)}-${b.bin_right.toFixed(1)}`,
      count: b.count,
    }));
  };

  const categoricalCountsFor = (col) => {
    if (!dataPreview || !dataPreview.categorical_counts[col]) return [];
    return Object.entries(dataPreview.categorical_counts[col]).map(([k, v]) => ({
      category: k,
      count: v,
    }));
  };

  // Scatter data: pick two numeric columns if available
  const scatterData = useMemo(() => {
    if (!dataPreview) return [];
    const rows = dataPreview.sample_rows || [];
    // default pair: stress_level vs sleep_hours
    const x = "stress_level";
    const y = "sleep_hours";
    if (!rows.length || rows[0][x] === undefined || rows[0][y] === undefined) return [];
    return rows
      .filter((r) => r[x] !== null && r[y] !== null)
      .map((r, i) => ({
        x: Number(r[x]),
        y: Number(r[y]),
        id: i,
      }));
  }, [dataPreview]);

  // Boxplot-like stats for a numeric column
  const boxStatsFor = (col) => {
    if (!dataPreview || !dataPreview.numeric_stats[col]) return null;
    return dataPreview.numeric_stats[col]; // contains min,q1,median,q3,max
  };

  // Correlation matrix
  const corrMatrix = useMemo(() => {
    if (!dataPreview || !dataPreview.correlation) return null;
    return dataPreview.correlation;
  }, [dataPreview]);

  if (error) {
    return (
      <div className="page-container">
        <p style={{ color: "#fecaca" }}>{error}</p>
      </div>
    );
  }

  if (!dataPreview) {
    return (
      <div className="page-container">
        <p>Loading data visualizations...</p>
      </div>
    );
  }

  // Choose representative columns
  const numericCols = Object.keys(dataPreview.numeric_stats || {});
  const categoricalCols = Object.keys(dataPreview.categorical_counts || {});

  return (
    <div>
      <h1 className="page-title">Data Visualization</h1>
      <p className="page-subtitle">
        Visual exploration of the mental health dataset: distributions, correlations,
        scatter plots, and box-plot style summaries.
      </p>

      <div style={{ display: "grid", gap: 20, gridTemplateColumns: "1fr 1fr", marginTop: 20 }}>
        {/* Histogram for stress_level (if available) */}
        <GlassCard>
          <h3>Histogram — Stress Level</h3>
          {numericCols.includes("stress_level") ? (
            <div style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={histogramFor("stress_level")}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#f59e0b" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="muted">No stress_level numeric data available.</p>
          )}
        </GlassCard>

        {/* Categorical counts example */}
        <GlassCard>
          <h3>Categorical Distribution — Gender</h3>
          {categoricalCols.includes("gender") ? (
            <div style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoricalCountsFor("gender")}>
                  <XAxis dataKey="category" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#60a5fa" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="muted">No gender categorical data available.</p>
          )}
        </GlassCard>

        {/* Scatter plot: stress vs sleep */}
        <GlassCard>
          <h3>Scatter Plot — Stress vs Sleep</h3>
          {scatterData.length ? (
            <div style={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart>
                  <CartesianGrid />
                  <XAxis type="number" dataKey="x" name="Stress" />
                  <YAxis type="number" dataKey="y" name="Sleep" />
                  <Tooltip cursor={{ strokeDasharray: "3 3" }} />
                  <Legend />
                  <Scatter name="Stress vs Sleep" data={scatterData} fill="#ef4444" />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="muted">Insufficient data for scatter plot.</p>
          )}
        </GlassCard>

        {/* Box-plot-like summary for sleep_hours */}
        <GlassCard>
          <h3>Box Summary — Sleep Hours</h3>
          {numericCols.includes("sleep_hours") ? (
            (() => {
              const s = boxStatsFor("sleep_hours");
              return (
                <div style={{ padding: 12 }}>
                  <div className="muted">Min: {s.min}</div>
                  <div className="muted">Q1: {s.q1}</div>
                  <div className="muted">Median: {s.median}</div>
                  <div className="muted">Q3: {s.q3}</div>
                  <div className="muted">Max: {s.max}</div>
                  <div style={{ height: 28, marginTop: 12 }}>
                    {/* Simple SVG box plot */}
                    <svg width="100%" height="40" viewBox="0 0 300 40" preserveAspectRatio="none">
                      {/* scale function */}
                      <rect x="0" y="20" width="300" height="2" fill="#e5e7eb" />
                      {/* min to max line */}
                      <line
                        x1={((s.min - s.min) / (s.max - s.min + 1e-9)) * 280 + 10}
                        y1={30}
                        x2={((s.max - s.min) / (s.max - s.min + 1e-9)) * 280 + 10}
                        y2={30}
                        stroke="#94a3b8"
                        strokeWidth="3"
                      />
                      {/* Q1-Q3 box */}
                      <rect
                        x={((s.q1 - s.min) / (s.max - s.min + 1e-9)) * 280 + 10}
                        y={18}
                        width={Math.max(
                          6,
                          ((s.q3 - s.q1) / (s.max - s.min + 1e-9)) * 280
                        )}
                        height={8}
                        fill="#60a5fa"
                        opacity="0.6"
                      />
                      {/* median line */}
                      <line
                        x1={((s.median - s.min) / (s.max - s.min + 1e-9)) * 280 + 10}
                        y1={16}
                        x2={((s.median - s.min) / (s.max - s.min + 1e-9)) * 280 + 10}
                        y2={32}
                        stroke="#1f2937"
                        strokeWidth="2"
                      />
                    </svg>
                  </div>
                </div>
              );
            })()
          ) : (
            <p className="muted">No sleep_hours numeric data available.</p>
          )}
        </GlassCard>
      </div>

      {/* Correlation heatmap */}
      <GlassCard style={{ marginTop: 20 }}>
        <h3>Correlation Heatmap (Numeric Features)</h3>
        {corrMatrix ? (
          (() => {
            const cols = Object.keys(corrMatrix);
            if (cols.length === 0) return <p className="muted">No numeric features available.</p>;

            return (
              <div style={{ overflowX: "auto" }}>
                <table style={{ borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <th style={{ padding: 8, textAlign: "left" }}></th>
                      {cols.map((c) => (
                        <th key={c} style={{ padding: 8 }}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {cols.map((r) => (
                      <tr key={r}>
                        <td style={{ padding: 8, fontWeight: 700 }}>{r}</td>
                        {cols.map((c) => {
                          const val = corrMatrix[r][c];
                          const colorValue = val === null ? 1 : 1 - Math.abs(val); // closer to 0 => stronger color
                          const hue = val >= 0 ? 200 : 0; // green-blue for positive, red for negative
                          const bg = val === null ? "#fff" : `rgba(${val >=0 ? '16,185,129' : '239,68,68'}, ${Math.abs(val)})`;
                          return (
                            <td key={c} style={{ padding: 6, textAlign: "center", background: bg, color: "#0b1220", minWidth: 60 }}>
                              {val === null ? "N/A" : val.toFixed(2)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })()
        ) : (
          <p className="muted">No correlation data available.</p>
        )}
      </GlassCard>
    </div>
  );
}
