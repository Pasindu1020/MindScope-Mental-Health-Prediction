import React from "react";
import GlassCard from "../components/GlassCard.jsx";

export default function About() {
  return (
    <>
      <h1 className="page-title">About MindScope</h1>
      <p className="page-subtitle">
        MindScope is a mini-project that demonstrates how machine learning can
        be integrated into a full-stack web application to support student
        mental health awareness.
      </p>

      <div style={{ marginTop: 26, display: "grid", gap: 22 }}>
        <GlassCard>
          <h3>🔍 Dataset & Target</h3>
          <p>
            The system is trained on a Kaggle mental health dataset. The model
            predicts a categorical target called <strong>Mental Health Risk</strong>
            , which can take values like low, moderate, and high.
          </p>
        </GlassCard>

        <GlassCard>
          <h3>🧠 Purpose & Limitations</h3>
          <p>
            This application is built for educational and demonstration
            purposes. It is not a medical device and does not replace
            professional diagnosis, counselling, or treatment. If someone is
            struggling, they should always seek help from qualified mental
            health professionals.
          </p>
        </GlassCard>

        <GlassCard>
          <h3>🛠️ Technology Stack</h3>
          <ul style={{ paddingLeft: 18, marginTop: 6 }}>
            <li>Backend: FastAPI, scikit-learn, Python, KaggleHub</li>
            <li>Frontend: React, React Router, Axios, Recharts</li>
            <li>Design: Glassmorphism, 3D hover effects, adaptive backgrounds</li>
          </ul>
        </GlassCard>
      </div>
    </>
  );
}
