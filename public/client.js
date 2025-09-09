const socket = io();
let username = "";
let typingTimeout = null;

// Elements
const joinCard = document.getElementById("join");
const usernameInput = document.getElementById("username");
const joinBtn = document.getElementById("joinBtn");
const app = document.getElementById("app");
const usersList = document.getElementById("users");
const messages = document.getElementById("messages");
const typingEl = document.getElementById("typing");
const sendForm = document.getElementById("sendForm");
const messageInput = document.getElementById("messageInput");
const sndIn = document.getElementById("snd-in");
const sndOut = document.getElementById("snd-out");

function time(ts){
  const d = ts ? new Date(ts) : new Date();
  return d.toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"});
}

function addMessage({ user, text, ts }, mine = false){
  const wrapper = document.createElement("div");
  wrapper.className = "msg" + (mine ? " mine" : "");
  const meta = document.createElement("div");
  meta.className = "meta";
  meta.textContent = `${user} • ${time(ts)}`;
  const body = document.createElement("div");
  body.className = "text";
  body.textContent = text;
  wrapper.appendChild(meta);
  wrapper.appendChild(body);
  messages.appendChild(wrapper);
  messages.scrollTop = messages.scrollHeight;
}

function addSystem(text){
  const wrapper = document.createElement("div");
  wrapper.className = "msg";
  const meta = document.createElement("div");
  meta.className = "meta";
  meta.textContent = `System • ${time()}`;
  const body = document.createElement("div");
  body.className = "text";
  body.textContent = text;
  wrapper.appendChild(meta);
  wrapper.appendChild(body);
  messages.appendChild(wrapper);
  messages.scrollTop = messages.scrollHeight;
}

function setTyping(name, isTyping){
  if(isTyping){
    typingEl.textContent = `${name} is typing…`;
    typingEl.classList.remove("hidden");
  } else {
    typingEl.classList.add("hidden");
  }
}

// Join chat
joinBtn.addEventListener("click", () => {
  const name = usernameInput.value.trim();
  if(!name) return usernameInput.focus();
  username = name;
  socket.emit("setUsername", username);
  joinCard.classList.add("hidden");
  app.classList.remove("hidden");
  messageInput.focus();
});

usernameInput.addEventListener("keydown", (e) => {
  if(e.key === "Enter") joinBtn.click();
});

// Send message
sendForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const msg = messageInput.value.trim();
  if(!msg) return;
  socket.emit("chatMessage", msg);
  addMessage({ user: username, text: msg, ts: Date.now() }, true);
  messageInput.value = "";
  sndOut.currentTime = 0; sndOut.play().catch(()=>{});
  socket.emit("typing", false);
});

// Typing indicator
messageInput.addEventListener("input", () => {
  socket.emit("typing", true);
  clearTimeout(typingTimeout);
  typingTimeout = setTimeout(() => socket.emit("typing", false), 800);
});

// Socket events
socket.on("chatMessage", (data) => {
  if(data.user !== username){
    addMessage(data, false);
    sndIn.currentTime = 0; sndIn.play().catch(()=>{});
  }
});

socket.on("system", (data) => addSystem(data.text));

socket.on("typing", ({ user, isTyping }) => {
  if(user === username) return;
  setTyping(user, isTyping);
  if(isTyping){
    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => setTyping(user, false), 1200);
  }
});

socket.on("users", (arr) => {
  usersList.innerHTML = "";
  arr.forEach(u => {
    const li = document.createElement("li");
    li.textContent = u;
    usersList.appendChild(li);
  });
});
