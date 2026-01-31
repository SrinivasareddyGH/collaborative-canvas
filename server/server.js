const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const { addStroke, undoStroke, redoStroke, getAllStrokes, removeUser } = require('./state-manager');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = 3000;

// Serve static client files
app.use(express.static(path.join(__dirname, '../client')));

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Send existing strokes to new user
    socket.emit('init', getAllStrokes());

    // Listen for drawing steps
    socket.on('drawing_step', (stroke) => {
        addStroke(socket.id, stroke);
        socket.broadcast.emit('drawing_step', stroke);
    });

    // Undo
    socket.on('undo', () => {
        const stroke = undoStroke(socket.id);
        io.emit('reset_canvas', getAllStrokes());
    });

    // Redo
    socket.on('redo', () => {
        const stroke = redoStroke(socket.id);
        io.emit('reset_canvas', getAllStrokes());
    });

    // Ghost cursors
    socket.on('cursor', (pos) => {
        socket.broadcast.emit('cursor', { id: socket.id, pos });
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
        removeUser(socket.id);
        socket.broadcast.emit('removeCursor', socket.id);
        io.emit('reset_canvas', getAllStrokes());
    });
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
