const express = require('express');
const { 
  createPayment, 
  getPaymentStatus,
  confirmPayment  // Thêm dòng này
} = require('../controller/paymentController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

const router = express.Router();

router.use(protect);
router.post('/create', createPayment);
router.post('/confirm', confirmPayment);  // Thêm route này
router.get('/status/:bookingId', getPaymentStatus);

// Các route khác...
router.get('/history', (req, res) => res.json({ message: 'Payment history' }));
router.post('/bank-transfer', (req, res) => res.json({ message: 'Bank transfer processed' }));
router.put('/refund/:paymentId', admin, (req, res) => res.json({ message: 'Payment refunded' }));

module.exports = router;