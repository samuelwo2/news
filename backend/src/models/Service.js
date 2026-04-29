const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  duration: {
    type: Number,
    required: true,
    comment: 'Duration in minutes'
  },
  description: {
    type: String,
    required: true
  },
  image: {
    type: String,
    default: 'default-service.jpg'
  },
  category: {
    type: String,
    enum: ['nail', 'spa', 'care', 'luxury'],
    default: 'nail'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Service', serviceSchema);