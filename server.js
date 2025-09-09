const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);

app.use(express.static("public"));

const users = new Map(); // socket.id -> username

io.on("connection", (socket) => {
  socket.on("setUsername", (username) => {
    username = (username || "").toString().trim().slice(0, 24);
    if (!username) return;
    users.set(socket.id, username);
    io.emit("system", { text: `${username} joined the chat` });
    io.emit("users", Array.from(users.values()).sort());
  });

  socket.on("chatMessage", (msg) => {
    const username = users.get(socket.id) || "Anon";
    msg = (msg || "").toString().slice(0, 500);
    if (!msg) return;
    io.emit("chatMessage", { user: username, text: msg, ts: Date.now() });
  });

  socket.on("typing", (isTyping) => {
    const username = users.get(socket.id) || "Anon";
    socket.broadcast.emit("typing", { user: username, isTyping: !!isTyping });
  });

  socket.on("disconnect", () => {
    const username = users.get(socket.id);
    if (username) {
      users.delete(socket.id);
      io.emit("system", { text: `${username} left the chat` });
      io.emit("users", Array.from(users.values()).sort());
    }
  });
});

const PORT = process.env.PORT || 3000;
http.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
