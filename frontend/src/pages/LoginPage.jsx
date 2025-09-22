import React, { useState, useRef, useEffect } from "react";
import { io } from "socket.io-client";

const API = "http://localhost:3000";
const WS_URL = "http://localhost:3000";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(null);
  const userSocketRef = useRef(null);

  const handleRegister = async () => {
    if (!email || !password) return alert("Email and password required");
    const res = await fetch(`${API}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    alert(data.message || "Registered — now login");
  };

  const handleLogin = async () => {
    if (!email || !password) return alert("Email and password required");
    const res = await fetch(`${API}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) return alert(data.error || "login failed");
    setToken(data.token);

    const s = io(WS_URL, { auth: { token: data.token, role: "user" } });
    userSocketRef.current = s;
    s.on("connect", () => s.emit("activity"));
    const hb = setInterval(() => s.connected && s.emit("activity"), 15000);
    s._hb = hb;

    window.addEventListener("beforeunload", () => s.close());
  };

  const handleLogout = async () => {
    if (!token) return;
    await fetch(`${API}/logout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    const s = userSocketRef.current;
    if (s) {
      clearInterval(s._hb);
      s.close();
      userSocketRef.current = null;
    }
    setToken(null);
    alert("Logged out");
  };

  // Track activity
  useEffect(() => {
    const sendActivity = () => userSocketRef.current?.connected && userSocketRef.current.emit("activity");
    if (token) {
      window.addEventListener("mousemove", sendActivity);
      window.addEventListener("keydown", sendActivity);
      window.addEventListener("click", sendActivity);
    }
    return () => {
      window.removeEventListener("mousemove", sendActivity);
      window.removeEventListener("keydown", sendActivity);
      window.removeEventListener("click", sendActivity);
    };
  }, [token]);

  return (
    <div className="card" style={{ maxWidth: 400, margin: "20px auto", padding: 20 }}>
      <h3 style={{ marginBottom: 12 }}>User Login / Register</h3>
      <input
        className="input"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        className="input"
        placeholder="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <button className="button" onClick={handleRegister}>
          Register
        </button>
        {!token ? (
          <button className="button" onClick={handleLogin}>
            Login
          </button>
        ) : (
          <button className="button" onClick={handleLogout}>
            Logout
          </button>
        )}
      </div>
      <div style={{ marginTop: 10, wordBreak: "break-all", fontSize: 12 }}>
        {token ? `Connected token: ${token}` : "Not logged in"}
      </div>
    </div>
  );
}
