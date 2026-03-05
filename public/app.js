const socket = io();

let myName = '';

// Elements
const joinScreen = document.getElementById('join-screen');
const chatScreen = document.getElementById('chat-screen');
const joinForm = document.getElementById('join-form');
const nameInput = document.getElementById('name-input');
const messageForm = document.getElementById('message-form');
const messageInput = document.getElementById('message-input');
const messageLog = document.getElementById('message-log');
const userList = document.getElementById('user-list');

// Join
joinForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = nameInput.value.trim();
  if (!name) return;
  myName = name;
  socket.emit('join', { name });
  joinScreen.classList.add('hidden');
  chatScreen.classList.remove('hidden');
  messageInput.focus();
});

// Send message
messageForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = messageInput.value.trim();
  if (!text) return;
  socket.emit('message', { text });
  messageInput.value = '';
});

// Render helpers
function formatTime(iso) {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function appendMessage(data) {
  const row = document.createElement('div');
  row.className = 'msg';

  const meta = document.createElement('div');
  meta.className = 'msg-meta';
  const senderClass = data.name === myName ? 'sender me' : 'sender';
  meta.innerHTML = `<span class="${senderClass}">${escapeHtml(data.name)}</span><span>${formatTime(data.timestamp)}</span>`;

  const text = document.createElement('div');
  text.className = 'msg-text';
  text.textContent = data.text;

  row.appendChild(meta);
  row.appendChild(text);
  messageLog.appendChild(row);
  scrollToBottom();
}

function appendEvent(data) {
  const row = document.createElement('div');
  row.className = 'event';
  const action = data.type === 'join' ? 'joined' : 'left';
  row.textContent = `${data.name} ${action} · ${formatTime(data.timestamp)}`;
  messageLog.appendChild(row);
  scrollToBottom();
}

function renderEntry(entry) {
  if (entry.type === 'message') {
    appendMessage(entry);
  } else {
    appendEvent(entry);
  }
}

function scrollToBottom() {
  messageLog.scrollTop = messageLog.scrollHeight;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderUsers(names) {
  userList.innerHTML = '';
  names.forEach((name) => {
    const li = document.createElement('li');
    li.textContent = name;
    if (name === myName) li.classList.add('me');
    userList.appendChild(li);
  });
}

// Socket events
socket.on('history', (entries) => {
  messageLog.innerHTML = '';
  entries.forEach(renderEntry);
});

socket.on('new_message', appendMessage);
socket.on('user_joined', appendEvent);
socket.on('user_left', appendEvent);
socket.on('users_update', renderUsers);
