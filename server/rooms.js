
module.exports = function joinRoom(socket) {
  socket.join("default-room");
  return "default-room";
};
