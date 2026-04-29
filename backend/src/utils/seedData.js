require('dotenv').config();
const connectDB = require('../config/database');
const Service = require('../models/Service');
const Slot = require('../models/Slot');
const User = require('../models/User');

const seedData = async () => {
  try {
    await connectDB();
    
    // Clear existing data
    await Service.deleteMany();
    await Slot.deleteMany();
    
    // Seed services
    const services = [
      {
        name: 'Classic Gel Nails',
        price: 150000,
        duration: 60,
        description: 'Beautiful gel polish application with base and top coat',
        category: 'nail',
        image: 'classic-gel.jpg'
      },
      {
        name: 'Nail Art Luxury',
        price: 350000,
        duration: 90,
        description: 'Custom nail art with rhinestones and detailed design',
        category: 'luxury',
        image: 'nail-art.jpg'
      },
      {
        name: 'Spa Manicure',
        price: 200000,
        duration: 45,
        description: 'Relaxing hand spa with massage and paraffin treatment',
        category: 'spa',
        image: 'spa-manicure.jpg'
      },
      {
        name: 'Pedicure Deluxe',
        price: 250000,
        duration: 60,
        description: 'Complete foot care with callus removal and massage',
        category: 'care',
        image: 'pedicure.jpg'
      }
    ];
    
    await Service.insertMany(services);
    console.log('Services seeded successfully');
    
    // Seed time slots
    const slots = [
      { startTime: '09:00', endTime: '10:00', maxBookings: 3 },
      { startTime: '10:00', endTime: '11:00', maxBookings: 3 },
      { startTime: '11:00', endTime: '12:00', maxBookings: 3 },
      { startTime: '13:00', endTime: '14:00', maxBookings: 3 },
      { startTime: '14:00', endTime: '15:00', maxBookings: 3 },
      { startTime: '15:00', endTime: '16:00', maxBookings: 3 },
      { startTime: '16:00', endTime: '17:00', maxBookings: 3 }
    ];
    
    await Slot.insertMany(slots);
    console.log('Slots seeded successfully');
    
    // Create admin account if not exists
    const adminExists = await User.findOne({ email: 'admin@example.com' });
    if (!adminExists) {
      await User.create({
        fullname: 'Admin User',
        email: 'admin@example.com',
        password: 'admin123',
        phone: '0123456789',
        role: 'admin'
      });
      console.log('Admin account created: admin@example.com / admin123');
    }
    
    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();