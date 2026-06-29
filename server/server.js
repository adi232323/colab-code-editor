const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { Doc } = require('yjs');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // Default Vite frontend port
    methods: ["GET", "POST"]
  }
});

// A map to store Room IDs and their corresponding Yjs Documents
const rooms = new Map();

io.on('connection', (socket) => {
  const { roomId, username } = socket.handshake.query;
  console.log(`User ${username} connected to room: ${roomId}`);
  
  socket.join(roomId);

  // If the room doesn't have a Yjs document yet, create one
  if (!rooms.has(roomId)) {
    rooms.set(roomId, new Doc());
  }

  // Listen for real-time CRDT updates from the frontend
  socket.on('doc-update', (update) => {
    // Broadcast the binary delta update to everyone else in the room
    socket.to(roomId).emit('doc-update', update);
  });

  // Handle live chat messages
  socket.on('chat-message', (msg) => {
    io.to(roomId).emit('chat-message', { username, text: msg });
  });

  // Handle broadcasting text carets and cursor highlight updates
  socket.on('cursor-move', (cursorData) => {
    socket.to(roomId).emit('cursor-update', cursorData);
  });

  socket.on('disconnect', () => {
    console.log(`User ${username} left room ${roomId}`);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
