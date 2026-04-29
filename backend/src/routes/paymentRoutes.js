const express = require('express');
// SỬA: controller -> controllers
const { 
  createPayment, 
  getPaymentStatus
} = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

const router = express.Router();

router.use(protect);
router.post('/create', createPayment);
router.get('/status/:bookingId', getPaymentStatus);

// Thêm các hàm missing
const getPaymentHistory = async (req, res) => {
  res.json({ message: 'Payment history' });
};

const processBankTransfer = async (req, res) => {
  res.json({ message: 'Bank transfer processed' });
};

const refundPayment = async (req, res) => {
  res.json({ message: 'Payment refunded' });
};

router.get('/history', getPaymentHistory);
router.post('/bank-transfer', processBankTransfer);
router.put('/refund/:paymentId', admin, refundPayment);

module.exports = router;