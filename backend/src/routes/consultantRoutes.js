const express = require('express');
// SỬA: controller -> controllers
const {
  sendMessage,
  getConversation,
  getConversations,
  markAsRead,
  getOnlineConsultants,
  startChatSession
} = require('../controllers/consultantController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

const router = express.Router();

router.use(protect);
router.post('/message', sendMessage);
router.get('/conversation/:userId', getConversation);
router.get('/conversations', getConversations);
router.put('/read/:conversationId', markAsRead);
router.get('/online-consultants', getOnlineConsultants);
router.post('/start-session', startChatSession);

router.get('/all-sessions', admin, (req, res) => {
  res.json({ message: 'Get all chat sessions - Admin only' });
});

module.exports = router;