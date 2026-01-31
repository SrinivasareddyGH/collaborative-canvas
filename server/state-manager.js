const users = {}; // { socketId: { strokes: [], redo: [] } }

function addStroke(socketId, stroke) {
    if (!users[socketId]) users[socketId] = { strokes: [], redo: [] };
    users[socketId].strokes.push(stroke);
    users[socketId].redo = [];
}

function undoStroke(socketId) {
    if (users[socketId] && users[socketId].strokes.length > 0) {
        const s = users[socketId].strokes.pop();
        users[socketId].redo.push(s);
        return s;
    }
    return null;
}

function redoStroke(socketId) {
    if (users[socketId] && users[socketId].redo.length > 0) {
        const s = users[socketId].redo.pop();
        users[socketId].strokes.push(s);
        return s;
    }
    return null;
}

function getAllStrokes() {
    return Object.values(users).flatMap(u => u.strokes);
}

function removeUser(socketId) {
    delete users[socketId];
}

module.exports = { addStroke, undoStroke, redoStroke, getAllStrokes, removeUser };
