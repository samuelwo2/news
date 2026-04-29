const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema({
  startTime: {
    type: String,
    required: true
  },
  endTime: {
    type: String,
    required: true
  },
  maxBookings: {
    type: Number,
    default: 3
  },
  isActive: {
    type: Boolean,
    default: true
  }
});

module.exports = mongoose.model('Slot', slotSchema);