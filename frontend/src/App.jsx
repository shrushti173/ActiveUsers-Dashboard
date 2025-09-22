import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";

export default function App() {
  return (
    <Router>
      <div className="header">
        <h2>Presence System</h2>
        <nav style={{ display: "flex", gap: 12 }}>
          <Link to="/">Login/Register</Link>
          <Link to="/dashboard">Live Dashboard</Link>
        </nav>
      </div>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
      </Routes>
    </Router>
  );
}
