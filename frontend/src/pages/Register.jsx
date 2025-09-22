import React, { useState } from "react";

const API = "http://localhost:3000";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async () => {
    const res = await fetch(`${API}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    alert(data.message);
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.heading}>Register</h2>
        <input
          style={styles.input}
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          style={styles.input}
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button style={styles.button} onClick={handleRegister}>
          Register
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex", justifyContent: "center", alignItems: "center",
    height: "100vh", background: "#f5f5f5",
  },
  card: {
    background: "white", padding: "30px", borderRadius: "10px",
    boxShadow: "0px 2px 6px rgba(0,0,0,0.1)", width: "300px", textAlign: "center",
  },
  heading: { marginBottom: "20px" },
  input: {
    width: "100%", padding: "10px", margin: "8px 0",
    borderRadius: "5px", border: "1px solid #ccc",
  },
  button: {
    width: "100%", padding: "10px", marginTop: "10px",
    background: "#4CAF50", color: "white", border: "none", borderRadius: "5px",
    cursor: "pointer",
  },
};
