import React, { useState } from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import Assess from "./pages/Assess.jsx";
import About from "./pages/About.jsx";
import DataVisualization from "./pages/DataVisualization.jsx";

export default function App() {
  const [riskLevel, setRiskLevel] = useState(null); // "low" | "moderate" | "high" | null

  return (
    <Layout riskLevel={riskLevel}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/assess"
          element={<Assess onRiskChange={setRiskLevel} />}
        />
        <Route path="/about" element={<About />} />
        <Route path="/dataviz" element={<DataVisualization />} />
      </Routes>
    </Layout>
  );
}
