const Booking = require('../models/Booking');
const Service = require('../models/Service');
const Slot = require('../models/Slot');

const createBooking = async (req, res) => {
  try {
    const { serviceId, slotId, bookingDate, notes } = req.body;

    // Check if service exists
    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    // Check if slot exists and is available
    const slot = await Slot.findById(slotId);
    if (!slot || !slot.isActive) {
      return res.status(404).json({ message: 'Slot not available' });
    }

    // Check for duplicate booking (same user, date, slot)
    const existingBooking = await Booking.findOne({
      user: req.user._id,
      bookingDate: new Date(bookingDate),
      slot: slotId,
      status: { $in: ['pending', 'confirmed'] }
    });

    if (existingBooking) {
      return res.status(400).json({ message: 'You already have a booking for this time slot' });
    }

    const booking = await Booking.create({
      user: req.user._id,
      service: serviceId,
      slot: slotId,
      bookingDate,
      totalPrice: service.price,
      notes: notes || ''
    });

    await booking.populate(['service', 'slot']);

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('service')
      .populate('slot')
      .sort('-createdAt');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (booking.status === 'completed') {
      return res.status(400).json({ message: 'Cannot cancel completed booking' });
    }

    booking.status = 'cancelled';
    await booking.save();

    res.json({ message: 'Booking cancelled successfully', booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAvailableSlots = async (req, res) => {
  try {
    const { date, serviceId } = req.query;
    
    // Lấy tất cả slot đang active
    const slots = await Slot.find({ isActive: true });
    
    // Lấy các booking đã đặt trong ngày
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    
    const bookings = await Booking.find({
      bookingDate: { $gte: startOfDay, $lte: endOfDay },
      status: { $in: ['pending', 'confirmed'] }
    });
    
    const bookedSlotIds = bookings.map(b => b.slot.toString());
    
    const availableSlots = slots.map(slot => ({
      _id: slot._id,
      startTime: slot.startTime,
      endTime: slot.endTime,
      isAvailable: !bookedSlotIds.includes(slot._id.toString())
    }));
    
    res.json(availableSlots);
  } catch (error) {
    console.error('Error in getAvailableSlots:', error);
    res.status(500).json({ message: error.message });
  }
};

// ⭐ THÊM HÀM NÀY - QUAN TRỌNG
const getBookingById = async (req, res) => {
  try {
    console.log('🔍 Fetching booking by ID:', req.params.id);
    
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'fullname email phone')
      .populate('service')
      .populate('slot');
    
    if (!booking) {
      return res.status(404).json({ 
        success: false,
        message: 'Không tìm thấy lịch đặt' 
      });
    }

    // Check if user owns this booking or is admin
    if (booking.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false,
        message: 'Bạn không có quyền xem lịch đặt này' 
      });
    }

    res.json(booking);
  } catch (error) {
    console.error('Error in getBookingById:', error);
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// ⭐ EXPORT ĐÚNG CÁCH
module.exports = { 
  createBooking, 
  getUserBookings, 
  cancelBooking, 
  getAvailableSlots,
  getBookingById  // PHẢI CÓ DÒNG NÀY
};