export function initSocket(io){
  io.on("connection", (socket) => {
    socket.on("score:new", (payload) => socket.broadcast.emit("score:refresh", payload));
  });
}
