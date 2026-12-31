const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config();
const connectDB = require('./config/db');
const videoRoutes = require('./routes/videosRoutes');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const postRoutes = require('./routes/postRoutes');
const sitemap = require('./routes/sitemap')
const hipolabsUniRoutes = require('./routes/hipolabsUniRoutes');
const bookmarkRoutes = require('./routes/bookmarkRoutes');
const userRoutes = require('./routes/userRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const helmet = require('helmet');
const { createRateLimiter } = require('./middleware/rateLimit');
const morgan = require('morgan');
const { createServer } = require('http');
const { Server } = require('socket.io');
const logger = require('./utils/logger');

const fs = require('fs');
const path = require('path');

// Connect to Database
// connectDB();

if (!process.env.JWT_SECRET || !process.env.MONGODB_URI) {
  console.error('Missing required environment variables: JWT_SECRET and MONGODB_URI must be set.');
  process.exit(1);
}

const app = express();

// Init Middleware
// Using Helmet as a global middleware
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https://res.cloudinary.com', 'http://res.cloudinary.com'],
      },
    },
  })
);

// Use morgan for request logging. The 'dev' format is good for development.
app.use(morgan('dev'));

// Configure CORS for multiple environments
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const corsOptions = {
  origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
    exposedHeaders: ['Set-Cookie'],
    methods: ['GET', 'POST', 'DELETE', 'PATCH', 'PUT' ]
}

app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

app.use('/api', createRateLimiter({ windowMs: 15 * 60 * 1000, max: 300 }));

app.use('/api/admin', adminRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/universities', hipolabsUniRoutes);
app.use('/api/bookmarks', bookmarkRoutes);
app.use('/api/users', userRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/', sitemap);


// // Default route
// app.get('/', (req, res) => {
//   res.send(`

//   `);
// });

app.get('/', (req, res) => {
  const filePath = path.join(__dirname, 'html', 'baseHtml.html');
  fs.readFile(filePath, 'utf8', (err, html) => {
    if (err) {
      res.status(500).send('Error loading page');
      return;
    }
    res.send(html);
  });
});

// Handle invalid HTTP methods for existing routes
app.use('/', (req, res, next) => {
  const allowedMethods = ['GET', 'POST']; // Add allowed methods as needed
  if (!allowedMethods.includes(req.method)) {
    res.status(405).send('Method Not Allowed');
    return;
  }
  next();
});

// 404 - after all valid routes
app.use((req, res) => {
  res.status(404).send('Page not found');
});

// Centralized error handler
app.use((err, req, res, next) => {
  if (err && err.name === 'MulterError') {
    return res.status(400).json({ message: err.message });
  }
  console.error('Unhandled error:', err);
  res.status(err?.status || 500).json({ message: err?.message || 'Internal server error' });
});

const server = require('http').createServer(app);

// Initialize Socket.IO
// const io = require('socket.io')(server, {
//   cors: {
//     origin: process.env.CLIENT_URL || 'http://localhost:3000',
//     credentials: true,
//     methods: ['GET', 'POST']
//   }
// });

const io = new Server(server, { 
  cors: corsOptions,
  path: '/socket.io/',
  transports: ['websocket', 'polling']
});

// Make Socket.IO instance available to controllers
app.set('io', io);

// Socket.IO connection handling
io.on('connection', (socket) => {
  logger.debug('User connected:', socket.id);

  // Join a post room for real-time comments
  socket.on('join-post', (postId) => {
    socket.join(`post-${postId}`);
    logger.debug(`User ${socket.id} joined post room: post-${postId}`);
  });

  // Join a user notification room
  socket.on('join-user', (userId) => {
    if (typeof userId === 'string' && userId.trim()) {
      socket.join(`user-${userId.trim()}`);
    }
  });

  // Leave a post room
  socket.on('leave-post', (postId) => {
    socket.leave(`post-${postId}`);
    logger.debug(`User ${socket.id} left post room: post-${postId}`);
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    logger.debug('User disconnected:', socket.id);
  });
});

// Log Socket.IO server status
logger.info('Socket.IO server initialized on path: /socket.io/');

const port = process.env.PORT || 5000;

// Start server only after DB connection
connectDB().then(() => {
  server.listen(port, () => logger.info(`Server started on port ${port}`));
}).catch(() => {
  logger.error('Failed to connect to MongoDB. Server not started.');
  process.exit(1);
});

// cd client && npm run dev
// cd server && npm start