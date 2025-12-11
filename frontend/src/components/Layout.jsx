import React from "react";
import Navbar from "./Navbar.jsx";

export default function Layout({ children, riskLevel }) {
  let bgClass = "main-bg";
  if (riskLevel === "low") bgClass = "bg-risk-low";
  if (riskLevel === "moderate") bgClass = "bg-risk-moderate";
  if (riskLevel === "high") bgClass = "bg-risk-high";

  return (
    <div className={`app-root ${bgClass}`}>
      <Navbar />
      <main className="page-container">{children}</main>
    </div>
  );
}
