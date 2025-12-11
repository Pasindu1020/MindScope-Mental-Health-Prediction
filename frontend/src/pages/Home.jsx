import React from "react";
import GlassCard from "../components/GlassCard.jsx";

export default function Home() {
  return (
    <>
      <h1 className="page-title">Understand Your Mental Health, Early.</h1>
      <p className="page-subtitle">
        MindScope is a machine learning–powered web application that estimates
        your mental health risk based on survey-style questions, helping you
        reflect on stress and lifestyle factors in a safe, private way.
      </p>

      <div className="home-grid">
        <GlassCard>
          <h3>Smart Screening</h3>
          <p>
            Answer a short questionnaire designed from a mental health dataset.
            Your responses feed a trained ML model that predicts{" "}
            <strong>Mental Health Risk</strong> as low, moderate, or high.
          </p>
        </GlassCard>
        <GlassCard>
          <h3>Transparent Accuracy</h3>
          <p>
            See how the model performs using accuracy, confusion matrix, and
            per-class scores rendered as interactive charts ideal for your
            project demonstration.
          </p>
        </GlassCard>
        <GlassCard>
          <h3>Adaptive 3D UI</h3>
          <p>
            After prediction, the entire background subtly shifts color to match
            your risk level  calming greens, warm ambers, or serious reds 
            using modern glassmorphism and soft shadows.
          </p>
        </GlassCard>
      </div>
    </>
  );
}
