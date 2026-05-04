const express = require('express');
// ⭐ KIỂM TRA ĐƯỜNG DẪN IMPORT ĐÚNG
const { 
  createBooking, 
  getUserBookings, 
  cancelBooking, 
  getAvailableSlots,
  getBookingById  // PHẢI IMPORT ĐÚNG TÊN
} = require('../controller/bookingController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Tất cả routes đều cần authentication
router.use(protect);

// Các route cụ thể - đặt TRƯỚC route có tham số
router.get('/my-bookings', getUserBookings);
router.get('/available-slots', getAvailableSlots);
router.post('/', createBooking);
router.put('/:id/cancel', cancelBooking);

// ⭐ Route có tham số - đặt SAU CÙNG
router.get('/:id', getBookingById);

module.exports = router;