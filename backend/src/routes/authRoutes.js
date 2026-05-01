const express = require('express');
// SỬA: controller -> controllers
const { register, login, getProfile , changePassword } = require('../controller/authController');
const { protect } = require('../middleware/auth');


const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/profile', protect, getProfile);
router.put('/change-password', protect, changePassword);  // ĐÃ SỬA

module.exports = router;