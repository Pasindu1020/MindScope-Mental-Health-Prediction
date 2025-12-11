import React from "react";

export default function RiskBadge({ level }) {
  if (!level) return null;
  const lvl = level.toLowerCase();

  let className = "risk-badge ";
  let label = level;

  if (lvl === "low") {
    className += "risk-low";
  } else if (lvl === "moderate" || lvl === "medium") {
    className += "risk-moderate";
    label = "Moderate";
  } else if (lvl === "high") {
    className += "risk-high";
  } else {
    return null;
  }

  return (
    <span className={className}>
      <span>●</span>
      <span>{label} Risk</span>
    </span>
  );
}
