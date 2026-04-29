const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware chi tiết
app.use((req, res, next) => {
  console.log(`\n[${new Date().toLocaleString()}] ${req.method} ${req.url}`);
  if (req.body && Object.keys(req.body).length > 0) {
    console.log('📦 Body:', req.body);
  }
  next();
});

// Kết nối MongoDB với log chi tiết
const MONGODB_URI = 'mongodb://localhost:27017/booking_nails';
console.log('🔄 Đang kết nối MongoDB...');

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ MongoDB connected successfully!');
  console.log(`📁 Database: ${mongoose.connection.name}`);
  console.log(`🔗 Connection string: ${MONGODB_URI}`);
})
.catch(err => {
  console.error('❌ MongoDB connection error:', err);
  process.exit(1);
});

// User Schema (đảm bảo đúng)
const userSchema = new mongoose.Schema({
  fullname: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  createdAt: { type: Date, default: Date.now }
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  console.log('🔐 Hashing password for:', this.email);
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  console.log('✅ Password hashed successfully');
  next();
});

const User = mongoose.model('User', userSchema);

// ============ REGISTER ROUTE ============
app.post('/api/auth/register', async (req, res) => {
  console.log('\n' + '='.repeat(50));
  console.log('📝 REGISTER REQUEST RECEIVED');
  console.log('='.repeat(50));
  console.log('Body:', JSON.stringify(req.body, null, 2));
  
  try {
    const { fullname, email, password, phone } = req.body;

    // Validate
    if (!fullname || !email || !password || !phone) {
      console.log('❌ Validation failed: Missing fields');
      return res.status(400).json({ 
        success: false,
        message: 'Vui lòng điền đầy đủ thông tin',
        missing: { fullname: !fullname, email: !email, password: !password, phone: !phone }
      });
    }

    // Check existing user
    console.log('🔍 Checking if user exists:', email);
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('❌ User already exists:', email);
      return res.status(400).json({ 
        success: false,
        message: 'Email đã được sử dụng' 
      });
    }
    console.log('✅ Email is available');

    // Create user
    console.log('📝 Creating new user...');
    const user = new User({
      fullname,
      email,
      password,
      phone,
      role: 'user'
    });

    console.log('💾 Saving to database...');
    await user.save();
    
    console.log('✅ USER SAVED SUCCESSFULLY!');
    console.log(`   ID: ${user._id}`);
    console.log(`   Name: ${user.fullname}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Phone: ${user.phone}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Created: ${user.createdAt}`);

    // Create token
    const token = jwt.sign(
      { id: user._id, email: user.email },
      'your_jwt_secret_key_2024',
      { expiresIn: '7d' }
    );

    // Return response
    res.status(201).json({
      success: true,
      message: 'Đăng ký thành công',
      _id: user._id,
      fullname: user.fullname,
      email: user.email,
      phone: user.phone,
      role: user.role,
      token
    });
    
  } catch (error) {
    console.error('❌ REGISTER ERROR:', error);
    console.error('Error details:', error.message);
    if (error.code === 11000) {
      console.error('Duplicate key error:', error.keyValue);
      return res.status(400).json({ 
        success: false,
        message: 'Email đã được sử dụng' 
      });
    }
    res.status(500).json({ 
      success: false,
      message: 'Lỗi server: ' + error.message 
    });
  }
});

// ============ LOGIN ROUTE ============
app.post('/api/auth/login', async (req, res) => {
  console.log('\n' + '='.repeat(50));
  console.log('🔐 LOGIN REQUEST RECEIVED');
  console.log('='.repeat(50));
  console.log('Email:', req.body.email);
  
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        success: false,
        message: 'Vui lòng nhập email và mật khẩu' 
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      console.log('❌ User not found:', email);
      return res.status(401).json({ 
        success: false,
        message: 'Email hoặc mật khẩu không đúng' 
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log('❌ Wrong password for:', email);
      return res.status(401).json({ 
        success: false,
        message: 'Email hoặc mật khẩu không đúng' 
      });
    }

    console.log('✅ Login successful:', email);

    const token = jwt.sign(
      { id: user._id, email: user.email },
      'your_jwt_secret_key_2024',
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Đăng nhập thành công',
      _id: user._id,
      fullname: user.fullname,
      email: user.email,
      phone: user.phone,
      role: user.role,
      token
    });
    
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Lỗi server' 
    });
  }
});
// GET PROFILE (protected)
app.get('/api/auth/profile', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, 'your_jwt_secret_key_2024');
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    console.log('Profile fetched for:', user.email);
    res.json(user);
  } catch (error) {
    console.error('Profile error:', error);
    res.status(401).json({ message: 'Invalid token' });
  }
});
// ============ GET ALL USERS (TEST) ============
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

// ============ CHECK DATABASE STATUS ============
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

// Start server
const PORT = 2000;
app.listen(PORT, () => {
  console.log(`\n${'='.repeat(50)}`);
  console.log(`🚀 SERVER STARTED SUCCESSFULLY!`);
  console.log(`${'='.repeat(50)}`);
  console.log(`📍 Server: http://localhost:${PORT}`);
  console.log(`📝 Register: POST http://localhost:${PORT}/api/auth/register`);
  console.log(`🔐 Login: POST http://localhost:${PORT}/api/auth/login`);
  console.log(`📋 Users: GET http://localhost:${PORT}/api/users`);
  console.log(`💾 DB Status: GET http://localhost:${PORT}/api/db-status`);
  console.log(`${'='.repeat(50)}\n`);
});