const Service = require('../models/Service');
const Booking = require('../models/Booking');

// @desc    Get all services
// @route   GET /api/services
// @access  Public
const getAllServices = async (req, res) => {
  try {
    const { category, minPrice, maxPrice, search } = req.query;
    let query = { isActive: true };

    // Filter by category
    if (category && category !== 'all') {
      query.category = category;
    }

    // Filter by price range
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Search by name or description
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const services = await Service.find(query).sort('name');
    res.json({
      success: true,
      count: services.length,
      data: services
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching services', 
      error: error.message 
    });
  }
};

// @desc    Get single service
// @route   GET /api/services/:id
// @access  Public
const getServiceById = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    
    if (!service) {
      return res.status(404).json({ 
        success: false, 
        message: 'Service not found' 
      });
    }

    // Get popular services based on booking count
    const bookingCount = await Booking.countDocuments({ 
      service: service._id,
      status: 'completed'
    });

    res.json({
      success: true,
      data: {
        ...service.toObject(),
        bookingCount
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching service', 
      error: error.message 
    });
  }
};

// @desc    Create new service (Admin only)
// @route   POST /api/services
// @access  Private/Admin
const createService = async (req, res) => {
  try {
    const { name, price, duration, description, category, image } = req.body;

    // Validation
    if (!name || !price || !duration || !description) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide all required fields' 
      });
    }

    const service = await Service.create({
      name,
      price,
      duration,
      description,
      category: category || 'nail',
      image: image || 'default-service.jpg'
    });

    res.status(201).json({
      success: true,
      data: service
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error creating service', 
      error: error.message 
    });
  }
};

// @desc    Update service (Admin only)
// @route   PUT /api/services/:id
// @access  Private/Admin
const updateService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    
    if (!service) {
      return res.status(404).json({ 
        success: false, 
        message: 'Service not found' 
      });
    }

    const updatedService = await Service.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      data: updatedService
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error updating service', 
      error: error.message 
    });
  }
};

// @desc    Delete service (Admin only)
// @route   DELETE /api/services/:id
// @access  Private/Admin
const deleteService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    
    if (!service) {
      return res.status(404).json({ 
        success: false, 
        message: 'Service not found' 
      });
    }

    // Check if service has any bookings
    const bookings = await Booking.findOne({ service: service._id });
    if (bookings) {
      return res.status(400).json({ 
        success: false, 
        message: 'Cannot delete service with existing bookings. Please deactivate instead.' 
      });
    }

    await service.deleteOne();

    res.json({
      success: true,
      message: 'Service deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error deleting service', 
      error: error.message 
    });
  }
};


// @desc    Get popular services
// @route   GET /api/services/popular
// @access  Public
const getPopularServices = async (req, res) => {
  try {
    // Kiểm tra nếu chưa có booking nào, trả về tất cả service
    const bookingCount = await Booking.countDocuments({ status: 'completed' });
    
    if (bookingCount === 0) {
      // Nếu chưa có booking nào, trả về 6 service đầu tiên
      const services = await Service.find({ isActive: true }).limit(6);
      return res.json({
        success: true,
        data: services
      });
    }
    
    // Nếu có booking, tính theo số lượng đặt
    const popularServices = await Booking.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: '$service', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
      { $lookup: { from: 'services', localField: '_id', foreignField: '_id', as: 'service' } },
      { $unwind: '$service' },
      { $replaceRoot: { newRoot: '$service' } }
    ]);

    res.json({
      success: true,
      data: popularServices
    });
  } catch (error) {
    console.error('Error in getPopularServices:', error);
    // Fallback: trả về danh sách service thường
    try {
      const services = await Service.find({ isActive: true }).limit(6);
      res.json({
        success: true,
        data: services
      });
    } catch (fallbackError) {
      res.status(500).json({ 
        success: false, 
        message: 'Error fetching popular services',
        error: error.message 
      });
    }
  }
};
// @desc    Get services by category
// @route   GET /api/services/category/:category
// @access  Public
const getServicesByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const services = await Service.find({ 
      category, 
      isActive: true 
    });

    res.json({
      success: true,
      data: services
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching services by category' 
    });
  }
};

// @desc    Toggle service status (Active/Inactive)
// @route   PATCH /api/services/:id/toggle
// @access  Private/Admin
const toggleServiceStatus = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    
    if (!service) {
      return res.status(404).json({ 
        success: false, 
        message: 'Service not found' 
      });
    }

    service.isActive = !service.isActive;
    await service.save();

    res.json({
      success: true,
      data: service,
      message: `Service ${service.isActive ? 'activated' : 'deactivated'} successfully`
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error toggling service status' 
    });
  }
};

module.exports = {
  getAllServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
  getPopularServices,
  getServicesByCategory,
  toggleServiceStatus
};