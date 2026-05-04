const express = require('express');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');
const { 
  getAllServices, 
  getServiceById, 
  createService, 
  updateService, 
  deleteService, 
  getPopularServices,
  getServicesByCategory,
  toggleServiceStatus  // Thêm dòng này
} = require('../controller/serviceController');

const router = express.Router();

// Public routes
router.get('/', getAllServices);
router.get('/popular', getPopularServices);
router.get('/category/:category', getServicesByCategory);
router.get('/:id', getServiceById);

// Admin routes
router.post('/', protect, admin, createService);
router.put('/:id', protect, admin, updateService);
router.delete('/:id', protect, admin, deleteService);
router.patch('/:id/toggle', protect, admin, toggleServiceStatus); // Thêm route này

module.exports = router;