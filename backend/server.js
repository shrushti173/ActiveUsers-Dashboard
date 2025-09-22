const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

const SECRET = "secret123";
const users = {};  // email → { password, connections, isActive, lastActivity, totalActiveMs, sessions }
const activeTokens = new Set();

/* ---------------- REST ---------------- */
app.post('/register', (req, res) => {
  const { email, password } = req.body;
  if (users[email]) return res.status(400).json({ error: 'exists' });
  users[email] = { password, connections:0, isActive:false, lastActivity:null, totalActiveMs:0, sessions:[] };
  res.json({ ok:true });
});

app.post('/login', (req,res) => {
  const { email, password } = req.body;
  const u = users[email];
  if (!u || u.password !== password) return res.status(400).json({ error: 'invalid' });
  const token = jwt.sign({ email }, SECRET);
  activeTokens.add(token);
  res.json({ token });
});

app.post('/logout', (req,res) => {
  const { token } = req.body;
  activeTokens.delete(token);
  res.json({ ok:true });
});

/* ---------------- WebSockets ---------------- */
io.on('connection', (socket) => {
  const { token, role } = socket.handshake.auth || {};

  if (role === 'user') {
    let payload;
    try { payload = jwt.verify(token, SECRET); } catch { return socket.disconnect(); }
    if (!activeTokens.has(token)) return socket.disconnect();
    const email = payload.email;
    const u = users[email]; if (!u) return socket.disconnect();

    u.connections++;
    u.isActive = true;
    u.lastActivity = new Date().toISOString();
    u.sessions.push({ start: Date.now(), end:null });

    io.emit('user:update', { email, ...u });

    socket.on('activity', () => {
      u.isActive = true;
      u.lastActivity = new Date().toISOString();
      io.emit('user:update', { email, ...u });
    });

    socket.on('disconnect', () => {
      u.connections--;
      if (u.connections<=0) {
        u.connections=0;
        u.isActive = false;
        const last = u.sessions[u.sessions.length-1];
        if (last && !last.end) {
          last.end = Date.now();
          u.totalActiveMs += (last.end - last.start);
        }
      }
      io.emit('user:update', { email, ...u });
    });
  }

  if (role === 'dashboard') {
    const snapshot = Object.entries(users).map(([email,u]) => ({ email, ...u }));
    socket.emit('snapshot', { users: snapshot });
  }
});

server.listen(3000, () => console.log("Server running on 3000"));
