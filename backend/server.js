const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Import middleware
const { protect } = require('./src/middleware/auth');

const app = express();

// ============ MIDDLEWARE ============
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`\n[${new Date().toLocaleString()}] ${req.method} ${req.url}`);
  if (req.body && Object.keys(req.body).length > 0) {
    console.log('📦 Body:', req.body);
  }
  next();
});

// ============ KẾT NỐI MONGODB ============
const MONGODB_URI = 'mongodb://localhost:27017/booking_nails';
console.log('🔄 Đang kết nối MongoDB...');

mongoose.connect(MONGODB_URI)
.then(() => {
  console.log('✅ MongoDB connected successfully!');
  console.log(`📁 Database: ${mongoose.connection.name}`);
})
.catch(err => {
  console.error('❌ MongoDB connection error:', err);
  process.exit(1);
});

// ============ IMPORT ROUTES ============
const authRoutes = require('./src/routes/authRoutes');
const bookingRoutes = require('./src/routes/bookingRoutes');
const serviceRoutes = require('./src/routes/serviceRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const paymentRoutes = require('./src/routes/paymentRoutes');
const consultantRoutes = require('./src/routes/consultantRoutes');

// ============ MOUNT ROUTES ============
app.use('/api/auth', authRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/consultant', consultantRoutes);

// ============ TEST ROUTES ============
app.get('/', (req, res) => {
  res.json({
    message: 'Chào mừng đến với Booking Nails API!',
    version: '1.0.0',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        profile: 'GET /api/auth/profile'
      },
      services: 'GET /api/services',
      bookings: 'GET/POST /api/bookings',
      admin: 'GET /api/admin/dashboard',
      users: 'GET /api/users',
      dbStatus: 'GET /api/db-status'
    }
  });
});

// Route test token (đã import protect ở trên)
app.get('/api/test-token', protect, (req, res) => {
  res.json({ 
    success: true, 
    message: 'Token is valid!', 
    user: {
      id: req.user._id,
      email: req.user.email,
      role: req.user.role
    }
  });
});

const User = require('./src/models/User');

app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    console.log(`📋 Found ${users.length} users in database`);
    res.json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get('/api/db-status', async (req, res) => {
  try {
    const db = mongoose.connection;
    const usersCount = await User.countDocuments();
    res.json({
      connected: db.readyState === 1,
      dbName: db.name,
      usersCount,
      collections: Object.keys(db.collections)
    });
  } catch (error) {
    res.json({ error: error.message });
  }
});

// ============ START SERVER ============
const PORT = 2000;
app.listen(PORT, () => {
  console.log(`\n${'='.repeat(50)}`);
  console.log(`🚀 SERVER STARTED SUCCESSFULLY!`);
  console.log(`${'='.repeat(50)}`);
  console.log(`📍 Server: http://localhost:${PORT}`);
  console.log(`📝 Register: POST /api/auth/register`);
  console.log(`🔐 Login: POST /api/auth/login`);
  console.log(`📋 Users: GET /api/users`);
  console.log(`💾 DB Status: GET /api/db-status`);
  console.log(`${'='.repeat(50)}\n`);
});