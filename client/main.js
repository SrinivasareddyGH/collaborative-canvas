const socket = io();

let drawing = false;
let prevPos = null;
const color = '#000';
const width = 5;

// Ghost cursors
const otherCursors = {};

// Draw ghost cursors
function drawCursors() {
    ctx.save();
    Object.values(otherCursors).forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = 'red';
        ctx.fill();
    });
    ctx.restore();
    requestAnimationFrame(drawCursors);
}
drawCursors();

// Mouse events
canvas.addEventListener('mousedown', (e) => {
    drawing = true;
    prevPos = getCanvasCoordinates(e, canvas);
});
canvas.addEventListener('mouseup', () => drawing = false);
canvas.addEventListener('mouseout', () => drawing = false);

canvas.addEventListener('mousemove', (e) => {
    const currentPos = getCanvasCoordinates(e, canvas);
    if (drawing && prevPos) {
        const stroke = { start: prevPos, end: currentPos, style: { color, width } };
        drawStroke(stroke);
        socket.emit('drawing_step', stroke);
        prevPos = currentPos;
    }
    // Send cursor position
    socket.emit('cursor', getCanvasCoordinates(e, canvas));
});

// Undo/Redo buttons
document.getElementById('undoBtn').addEventListener('click', () => socket.emit('undo'));
document.getElementById('redoBtn').addEventListener('click', () => socket.emit('redo'));

// Listen for updates from server
socket.on('drawing_step', drawStroke);
socket.on('reset_canvas', (strokes) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    strokes.forEach(drawStroke);
});

// Ghost cursors
socket.on('cursor', ({ id, pos }) => { otherCursors[id] = pos; });
socket.on('removeCursor', id => { delete otherCursors[id]; });

// Init with existing strokes
socket.on('init', (strokes) => {
    strokes.forEach(drawStroke);
});
