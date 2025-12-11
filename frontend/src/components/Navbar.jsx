import React from "react";
import { NavLink } from "react-router-dom";

export default function Navbar() {
  return (
    <header className="navbar">
      <div className="nav-title">
        <div className="nav-accent" />
        <span>MindScope</span>
      </div>
      <nav className="nav-links">
        <NavLink
          to="/"
          className={({ isActive }) =>
            "nav-link " + (isActive ? "nav-link-active" : "")
          }
        >
          Home
        </NavLink>
        <NavLink
          to="/assess"
          className={({ isActive }) =>
            "nav-link " + (isActive ? "nav-link-active" : "")
          }
        >
          Assessment
        </NavLink>
        <NavLink
          to="/dataviz"
          className={({ isActive }) =>
            "nav-link " + (isActive ? "nav-link-active" : "")
          }
        >
          Data Visualization
        </NavLink>
        <NavLink
          to="/about"
          className={({ isActive }) =>
            "nav-link " + (isActive ? "nav-link-active" : "")
          }
        >
          About
        </NavLink>
      </nav>
    </header>
  );
}
