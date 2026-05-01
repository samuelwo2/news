// backend/seedAll.js
require('dotenv').config();
const mongoose = require('mongoose');
const Service = require('./src/models/Service');
const Slot = require('./src/models/Slot');
const User = require('./src/models/User');

const MONGODB_URI = 'mongodb://localhost:27017/booking_nails';

const servicesData = [
  {
    name: "Sơn Gel Thường",
    description: "Sơn gel cao cấp, bền màu lên đến 3 tuần",
    price: 150000,
    duration: 45,
    category: "nail",
    image: "gel-nail.jpg",
    isActive: true
  },
  {
    name: "Nail Art Cơ Bản",
    description: "Trang trí móng nghệ thuật với họa tiết đơn giản",
    price: 200000,
    duration: 60,
    category: "nail",
    image: "nail-art.jpg",
    isActive: true
  },
  {
    name: "Chăm Sóc Da Tay",
    description: "Tẩy tế bào chết, massage và dưỡng ẩm da tay",
    price: 180000,
    duration: 40,
    category: "care",
    image: "hand-care.jpg",
    isActive: true
  },
  {
    name: "Spa Chân Thư Giãn",
    description: "Ngâm chân thảo dược, massage chân chuyên sâu",
    price: 250000,
    duration: 50,
    category: "spa",
    image: "foot-spa.jpg",
    isActive: true
  },
  {
    name: "Nail Art Cao Cấp",
    description: "Trang trí móng với kim tuyến, đá, họa tiết phức tạp",
    price: 350000,
    duration: 90,
    category: "luxury",
    image: "premium-nail.jpg",
    isActive: true
  },
  {
    name: "Massage Thư Giãn",
    description: "Massage tay và vai gáy giảm căng thẳng",
    price: 200000,
    duration: 45,
    category: "spa",
    image: "massage.jpg",
    isActive: true
  }
];

const slotsData = [
  { startTime: "09:00", endTime: "10:00", maxBookings: 3, isActive: true },
  { startTime: "10:00", endTime: "11:00", maxBookings: 3, isActive: true },
  { startTime: "11:00", endTime: "12:00", maxBookings: 3, isActive: true },
  { startTime: "13:00", endTime: "14:00", maxBookings: 3, isActive: true },
  { startTime: "14:00", endTime: "15:00", maxBookings: 3, isActive: true },
  { startTime: "15:00", endTime: "16:00", maxBookings: 3, isActive: true },
  { startTime: "16:00", endTime: "17:00", maxBookings: 3, isActive: true },
  { startTime: "17:00", endTime: "18:00", maxBookings: 3, isActive: true },
  { startTime: "18:00", endTime: "19:00", maxBookings: 3, isActive: true },
  { startTime: "19:00", endTime: "20:00", maxBookings: 3, isActive: true }
];

async function seedAll() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');
    
    // Xóa dữ liệu cũ
    await Service.deleteMany({});
    await Slot.deleteMany({});
    console.log('🗑️ Cleared existing services and slots');
    
    // Thêm services
    const services = await Service.insertMany(servicesData);
    console.log(`✅ Added ${services.length} services`);
    
    // Thêm slots
    const slots = await Slot.insertMany(slotsData);
    console.log(`✅ Added ${slots.length} time slots`);
    
    // Tạo admin nếu chưa có
    const adminExists = await User.findOne({ email: 'admin@example.com' });
    if (!adminExists) {
      await User.create({
        fullname: 'Admin',
        email: 'admin@example.com',
        password: 'admin123',
        phone: '0123456789',
        role: 'admin'
      });
      console.log('✅ Admin account created: admin@example.com / admin123');
    }
    
    console.log('\n🎉 SEEDING COMPLETED!');
    console.log('Services added:');
    services.forEach(s => console.log(`  - ${s.name}: ${s.price.toLocaleString()}đ`));
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
}

seedAll();