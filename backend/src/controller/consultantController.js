const ChatSession = require('../models/ChatSession');
const Message = require('../models/Message');
const User = require('../models/User');

// Lưu ý: Cần tạo thêm 2 models: ChatSession và Message (xem phần bổ sung models ở cuối)

// @desc    Send a message
// @route   POST /api/consultant/message
// @access  Private
const sendMessage = async (req, res) => {
  try {
    const { receiverId, message, sessionId } = req.body;
    const senderId = req.user._id;

    if (!message || message.trim() === '') {
      return res.status(400).json({ 
        success: false, 
        message: 'Message cannot be empty' 
      });
    }

    let session = null;

    // Find or create chat session
    if (sessionId) {
      session = await ChatSession.findById(sessionId);
    } else {
      session = await ChatSession.findOne({
        $or: [
          { user: senderId, consultant: receiverId, status: 'active' },
          { user: receiverId, consultant: senderId, status: 'active' }
        ]
      });
    }

    if (!session) {
      // Determine who is user and who is consultant
      const receiver = await User.findById(receiverId);
      const isReceiverConsultant = receiver.role === 'admin';
      
      session = await ChatSession.create({
        user: isReceiverConsultant ? senderId : receiverId,
        consultant: isReceiverConsultant ? receiverId : senderId,
        status: 'active'
      });
    }

    // Create message
    const newMessage = await Message.create({
      session: session._id,
      sender: senderId,
      receiver: receiverId,
      message: message.trim(),
      isRead: false
    });

    // Update session last message
    session.lastMessage = message.trim();
    session.lastMessageAt = new Date();
    await session.save();

    // Populate sender info
    await newMessage.populate('sender', 'fullname email role');

    // Emit socket event (if using socket.io)
    const io = req.app.get('io');
    if (io) {
      io.to(receiverId.toString()).emit('new_message', {
        sessionId: session._id,
        message: newMessage
      });
    }

    res.status(201).json({
      success: true,
      data: newMessage,
      sessionId: session._id
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error sending message', 
      error: error.message 
    });
  }
};

// @desc    Get conversation between two users
// @route   GET /api/consultant/conversation/:userId
// @access  Private
const getConversation = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user._id;

    // Find session
    const session = await ChatSession.findOne({
      $or: [
        { user: currentUserId, consultant: userId },
        { user: userId, consultant: currentUserId }
      ],
      status: 'active'
    });

    if (!session) {
      return res.json({
        success: true,
        messages: [],
        sessionId: null
      });
    }

    // Get messages
    const messages = await Message.find({ session: session._id })
      .populate('sender', 'fullname email role')
      .populate('receiver', 'fullname email role')
      .sort('createdAt');

    res.json({
      success: true,
      messages,
      sessionId: session._id
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching conversation' 
    });
  }
};

// @desc    Get all conversations for current user
// @route   GET /api/consultant/conversations
// @access  Private
const getConversations = async (req, res) => {
  try {
    const userId = req.user._id;
    const userRole = req.user.role;

    let query = {};
    if (userRole === 'admin') {
      query = { consultant: userId };
    } else {
      query = { user: userId };
    }

    const sessions = await ChatSession.find(query)
      .populate('user', 'fullname email phone role')
      .populate('consultant', 'fullname email phone role')
      .sort('-lastMessageAt');

    // Get unread count for each session
    const sessionsWithUnread = await Promise.all(
      sessions.map(async (session) => {
        const unreadCount = await Message.countDocuments({
          session: session._id,
          receiver: userId,
          isRead: false
        });
        
        return {
          ...session.toObject(),
          unreadCount
        };
      })
    );

    res.json({
      success: true,
      data: sessionsWithUnread
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching conversations' 
    });
  }
};

// @desc    Mark messages as read
// @route   PUT /api/consultant/read/:conversationId
// @access  Private
const markAsRead = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const userId = req.user._id;

    await Message.updateMany(
      {
        session: conversationId,
        receiver: userId,
        isRead: false
      },
      { isRead: true }
    );

    res.json({
      success: true,
      message: 'Messages marked as read'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error marking messages as read' 
    });
  }
};

// @desc    Get online consultants
// @route   GET /api/consultant/online-consultants
// @access  Private
const getOnlineConsultants = async (req, res) => {
  try {
    // This would typically integrate with socket.io to track online users
    // For now, return all admin users
    const consultants = await User.find({ 
      role: 'admin',
      isActive: true 
    }).select('fullname email');

    // In production, filter online status from Redis/socket.io store
    res.json({
      success: true,
      data: consultants.map(c => ({
        ...c.toObject(),
        isOnline: true // Mock data
      }))
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error fetching online consultants' 
    });
  }
};

// @desc    Start a new chat session
// @route   POST /api/consultant/start-session
// @access  Private
const startChatSession = async (req, res) => {
  try {
    const { consultantId } = req.body;
    const userId = req.user._id;

    // Check if session already exists
    let session = await ChatSession.findOne({
      user: userId,
      consultant: consultantId,
      status: 'active'
    });

    if (!session) {
      session = await ChatSession.create({
        user: userId,
        consultant: consultantId,
        status: 'active'
      });
    }

    res.json({
      success: true,
      sessionId: session._id,
      message: 'Chat session started'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error starting chat session' 
    });
  }
};

module.exports = {
  sendMessage,
  getConversation,
  getConversations,
  markAsRead,
  getOnlineConsultants,
  startChatSession
};