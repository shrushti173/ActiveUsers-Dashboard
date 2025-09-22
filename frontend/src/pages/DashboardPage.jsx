import React, { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";

const WS_URL = "http://localhost:3000";

function fmtMs(ms) {
  if (!ms) return "0s";
  const s = Math.floor(ms / 1000);
  const hh = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  if (hh) return `${hh}h ${mm}m ${ss}s`;
  if (mm) return `${mm}m ${ss}s`;
  return `${ss}s`;
}

export default function DashboardPage() {
  const [users, setUsers] = useState([]);
  const dashboardSocketRef = useRef(null);

  useEffect(() => {
    const dash = io(WS_URL, { auth: { role: "dashboard" } });
    dashboardSocketRef.current = dash;

    dash.on("connect", () => console.log("Dashboard connected"));
    dash.on("snapshot", (data) => setUsers(data.users || []));
    dash.on("user:update", (u) => {
      setUsers((prev) => {
        const idx = prev.findIndex((p) => p.email === u.email);
        if (idx === -1) return [...prev, u];
        const copy = [...prev];
        copy[idx] = { ...copy[idx], ...u };
        return copy;
      });
    });
    dash.on("disconnect", () => console.log("Dashboard disconnected"));

    return () => dash.close();
  }, []);

  return (
    <div className="card" style={{ maxWidth: 800, margin: "20px auto", padding: 20 }}>
      <h3 style={{ marginBottom: 12 }}>Live Dashboard</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Email</th>
            <th>Status</th>
            <th>Last Activity</th>
            <th>Total Active Time</th>
          </tr>
        </thead>
        <tbody>
          {users.length === 0 && (
            <tr>
              <td colSpan="4" style={{ textAlign: "center", fontSize: 12 }}>
                No users yet
              </td>
            </tr>
          )}
          {users.map((u) => (
            <tr key={u.email}>
              <td>{u.email}</td>
              <td className={u.isActive ? "status-active" : "status-inactive"}>
                {u.isActive ? "Active" : "Inactive"}
              </td>
              <td>{u.lastActivity || "-"}</td>
              <td>{fmtMs(u.totalActiveMs)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
