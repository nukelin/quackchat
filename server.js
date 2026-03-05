const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

// In-memory state
const messages = [];
const users = {};

app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
  socket.on('join', ({ name }) => {
    const trimmed = (name || '').trim();
    if (!trimmed) return;

    users[socket.id] = trimmed;

    const event = { type: 'join', name: trimmed, timestamp: new Date().toISOString() };
    messages.push(event);

    socket.emit('history', messages);
    io.emit('user_joined', event);
    io.emit('users_update', Object.values(users));
  });

  socket.on('message', ({ text }) => {
    const trimmed = (text || '').trim();
    if (!trimmed || !users[socket.id]) return;

    const msg = {
      type: 'message',
      name: users[socket.id],
      text: trimmed,
      timestamp: new Date().toISOString(),
    };
    messages.push(msg);
    io.emit('new_message', msg);
  });

  socket.on('disconnect', () => {
    const name = users[socket.id];
    if (!name) return;

    delete users[socket.id];

    const event = { type: 'leave', name, timestamp: new Date().toISOString() };
    messages.push(event);

    io.emit('user_left', event);
    io.emit('users_update', Object.values(users));
  });
});

server.listen(PORT, () => {
  console.log(`Chat server running at http://localhost:${PORT}`);
});
