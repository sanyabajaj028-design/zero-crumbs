const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');

// Security & Production Modules
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
// const mongoSanitize = require('express-mongo-sanitize'); // Incompatible with Express 5
// const xss = require('xss-clean'); // Incompatible with Express 5

dotenv.config();

const app = express();

// --- Backend Hardening Pipeline ---
app.use(helmet()); // Secure HTTP headers
app.use(cors());
app.use(express.json());
// app.use(mongoSanitize()); // Prevent NoSQL Injections - INCOMPATIBLE WITH EXPRESS 5
// app.use(xss()); // Filter out deeply nested XSS payloads - INCOMPATIBLE WITH EXPRESS 5

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes window
  max: 500, // limit each IP to 500 requests per window
  message: 'Traffic anomaly detected. IP structurally suspended for 15 minutes.'
});
app.use('/api', apiLimiter);
// ------------------------------------

// Connect to Global Database Cluster
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`Global Matrix Database Connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`Matrix DB Error: ${err.message}`);
    process.exit(1);
  }
};
connectDB();

// Import routes
const authRoutes = require('./routes/authRoutes');
const restaurantRoutes = require('./routes/restaurantRoutes');
const ngoRoutes = require('./routes/ngoRoutes');
const volunteerRoutes = require('./routes/volunteerRoutes');
const adminRoutes = require('./routes/adminRoutes');
const matchRoutes = require('./routes/matchRoutes');
const pickupRoutes = require('./routes/pickupRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const aiRoutes = require('./routes/aiRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const householdRoutes = require('./routes/householdRoutes');
const uploadRoutes = require('./routes/uploadRoutes');

// Phase 4 Routes
const donationRoutes = require('./routes/donationRoutes');
const fridgeRoutes = require('./routes/fridgeRoutes');

// Daemons and Handlers
const initCronJobs = require('./jobs/cronJobs');
const errorHandler = require('./middleware/errorMiddleware');
const migrateRoles = require('./utils/migrateRoles');

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/restaurant', restaurantRoutes);
app.use('/api/ngo', ngoRoutes);
app.use('/api/volunteer', volunteerRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/match', matchRoutes);
app.use('/api/pickups', pickupRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/household', householdRoutes);
app.use('/api/upload', uploadRoutes);

// Phase 4 Routes
app.use('/api/donations', donationRoutes);
app.use('/api/fridges', fridgeRoutes);

app.get('/', (req, res) => {
  res.send('Food Waste Reduction API is running');
});

// Mount Central Error Handler (Must strictly be after routers)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE'] }
});

io.on('connection', (socket) => {
  console.log('User connected to socket:', socket.id);
  
  // Users join a private room with their User ID upon login/auth
  socket.on('join', (userId) => {
    if(userId) {
      socket.join(userId.toString());
      console.log(`User ${userId} joined private notification room`);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected from socket:', socket.id);
  });
});

app.set('io', io); // Allow controllers to access io via req.app.get('io')

// Ignite Background Daemons
initCronJobs();

server.listen(PORT, async () => {
  console.log(`HTTP Server and Socket.io running on port ${PORT}`);
  
  // Phase 4 Autonomous Data Migration
  await migrateRoles();
});
