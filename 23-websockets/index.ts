import express from "express";
import http from "node:http";
import { Server, Socket } from "socket.io";

const app = express();
const server = http.createServer(app);
const wss = new Server(server);

app.use(express.static("public"));

const users = new Set<Socket>();

const data = {
  topics: ["topic 1", "topic 2", "topic 3", "topic 4"],
  rooms: {
    "room1": ["socket1", "socket2"]
  }
};

wss.use((socket, next) => {
  console.log(socket.handshake.headers.cookie);
  next();
});

wss.on("connection", (socket) => {
  const name = socket.handshake.auth.name;

  console.log(`${name} connected`);
  users.add(socket);

  socket.join(name);

  wss.emit(
    "rooms",
    [...users].map((v) => v.handshake.auth.name),
  );

  socket.on("join_room", (room_name) => {

    [...socket.rooms].forEach((r) => socket.leave(r));
    socket.join(room_name);
    console.log(`${name} joined room ${room_name}`);
  });

  socket.on("chat message", (msg) => {
    const room_name = [...socket.rooms][0] || "";

    wss.to(room_name).emit("chat message", msg);

    console.log(`message: ${msg} sent to room ${room_name}`);

    // socket.emit("chat message", msg);
  });

  socket.on("disconnect", () => {
    console.log(`${name} disconnected`);
  });
});

server.listen(3000, () => {
  console.log("server running at http://localhost:3000");
});
