const express = require('express');
// SỬA: controller -> controllers
const { 
  createBooking, 
  getUserBookings, 
  cancelBooking, 
  getAvailableSlots 
} = require('../controllers/bookingController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.post('/', createBooking);
router.get('/my-bookings', getUserBookings);
router.put('/:id/cancel', cancelBooking);
router.get('/available-slots', getAvailableSlots);

module.exports = router;