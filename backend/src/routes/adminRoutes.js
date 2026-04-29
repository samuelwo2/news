const express = require('express');
const { 
  getAllBookings, 
  updateBookingStatus, 
  getDashboardStats 
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

const router = express.Router();

router.use(protect, admin);

router.get('/bookings', getAllBookings);
router.put('/bookings/:id', updateBookingStatus);
router.get('/dashboard', getDashboardStats);

module.exports = router;