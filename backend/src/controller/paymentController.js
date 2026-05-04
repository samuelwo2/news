const Payment = require('../models/Payment');
const Booking = require('../models/Booking');

const createPayment = async (req, res) => {
  try {
    const { bookingId, method } = req.body;
    
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if payment already exists
    let payment = await Payment.findOne({ booking: bookingId });
    
    if (!payment) {
      payment = await Payment.create({
        booking: bookingId,
        amount: booking.totalPrice,
        method,
        transactionId: `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      });
    }

    // For demo: simulate successful payment
    if (method !== 'cash') {
      payment.status = 'paid';
      payment.paidAt = new Date();
      await payment.save();

      booking.status = 'confirmed';
      await booking.save();
    }

    res.json(payment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPaymentStatus = async (req, res) => {
  try {
    const payment = await Payment.findOne({ booking: req.params.bookingId })
      .populate('booking');
    
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    res.json(payment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Thêm hàm này vào cuối file
const confirmPayment = async (req, res) => {
  try {
    const { bookingId, transactionId } = req.body;
    
    const payment = await Payment.findOne({ booking: bookingId });
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    
    payment.status = 'paid';
    payment.paidAt = new Date();
    payment.transactionId = transactionId;
    await payment.save();
    
    // Update booking status
    const booking = await Booking.findById(bookingId);
    if (booking) {
      booking.status = 'confirmed';
      await booking.save();
    }
    
    res.json({ message: 'Payment confirmed successfully', payment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createPayment, getPaymentStatus, confirmPayment };

