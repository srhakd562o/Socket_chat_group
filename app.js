require('dotenv').config();
const express = require('express');
const path = require('path');
const http = require('http');
const socketIO = require('socket.io');
const sequelize = require('./config/database');
const authRoutes = require('./routes/authRoutes');
const chatRoutes = require('./routes/chatRoutes');
const Message = require('./models/message.model');
const User = require('./models/user.model');

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);

// Views
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'views', 'login.html')));
app.get('/signup', (req, res) => res.sendFile(path.join(__dirname, 'views', 'signup.html')));
app.get('/tracker', (req, res) => res.sendFile(path.join(__dirname, 'views', 'chat.html')));

// WebSocket logic
const onlineUsers = new Map();

io.on('connection', socket => {
  console.log('A user connected');

  socket.on('user online', user => {
    if (user?.id) {
      onlineUsers.set(socket.id, user);
      io.emit('online users', Array.from(onlineUsers.values()));
    }
  });

  socket.on('chat message', async ({ userId, content }) => {
    try {
      const user = await User.findByPk(userId);
      if (!user) return;

      const message = await Message.create({ userId, content, timestamp: new Date() });

      const fullMessage = await Message.findOne({
        where: { id: message.id },
        include: [{ model: User, attributes: ['username'] }]
      });

      io.emit('chat message', fullMessage);
    } catch (err) {
      console.error("WebSocket error:", err);
    }
  });

  socket.on('disconnect', () => {
    onlineUsers.delete(socket.id);
    io.emit('online users', Array.from(onlineUsers.values()));
    console.log('A user disconnected');
  });
});

// Sync DB and start server
sequelize.sync({ alter: true })
  .then(() => console.log('Database connected successfully'))
  .catch(err => console.error('Database connection failed:', err));

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
