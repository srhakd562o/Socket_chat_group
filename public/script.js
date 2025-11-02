const socket = io();

const chatBox = document.getElementById('chat-box');
const form = document.getElementById('chat-form');
const messageInput = document.getElementById('message');
const onlineList = document.getElementById('online-users');

// Decode JWT to extract user info
function getUserFromToken() {
  const token = localStorage.getItem('token');
  if (!token) return null;

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    if (payload.exp * 1000 < Date.now()) {
      localStorage.removeItem('token');
      return null;
    }
    return { id: payload.id, username: payload.username };
  } catch (err) {
    console.error("Invalid token:", err);
    return null;
  }
}

// Render a single message
function renderMessage(msg) {
  const div = document.createElement('div');
  div.className = 'message';
  const time = msg.timestamp ? new Date(msg.timestamp) : new Date();
  div.innerHTML = `<strong>${msg.User?.username || 'Unknown'}</strong>: ${msg.content}<br><span>${time.toLocaleTimeString()}</span>`;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// Load all messages from the server once
async function loadMessages() {
  try {
    const res = await fetch('/api/chat/messages');
    const messages = await res.json();
    chatBox.innerHTML = '';
    messages.forEach(renderMessage);
  } catch (err) {
    console.error("Failed to load messages:", err);
  }
}

// Emit user presence when connected
const user = getUserFromToken();
if (user) {
  socket.emit('user online', user);
}

// Listen for online users update
socket.on('online users', users => {
  onlineList.innerHTML = `<strong>Online Users:</strong> ${users.map(u => u.username).join(', ')}`;
});

// Listen for new messages
socket.on('chat message', renderMessage);

// Handle message form submission
form.addEventListener('submit', e => {
  e.preventDefault();

  const user = getUserFromToken();
  if (!user) {
    alert("You must be logged in to send messages.");
    return;
  }

  const content = messageInput.value.trim();
  if (!content) return;

  socket.emit('chat message', {
    userId: user.id,
    content: content
  });

  messageInput.value = '';
});

// Initial load
loadMessages();
