const Chat = require("../models/Chat");
const { getPaginationMeta, buildSearchQuery } = require('../utils/pagination');

exports.requestChat = async (req, res) => {
  try {
    const { studentId, authorityId, leaveId, requestedBy } = req.body;

    if (!studentId || !authorityId || !requestedBy) {
      return res.status(400).json({
        success: false,
        message: "Student ID, Authority ID, and requestedBy are required"
      });
    }

    // Check if chat already exists
    let chat = await Chat.findOne({
      studentId,
      authorityId,
      status: { $in: ['pending', 'accepted'] }
    });

    if (chat) {
      return res.json({
        success: true,
        message: "Chat request already exists",
        chat
      });
    }

    // Create new chat request
    chat = await Chat.create({
      studentId,
      authorityId,
      leaveId,
      requestedBy,
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      message: "Chat request sent successfully",
      chat
    });
  } catch (error) {
    console.error("Request chat error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send chat request"
    });
  }
};

exports.acceptChat = async (req, res) => {
  try {
    const { chatId } = req.params;

    console.log("This is the", chatId)

    const chat = await Chat.findByIdAndUpdate(
      chatId,
      { status: 'accepted' },
      { new: true }
    );

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found"
      });
    }

    res.json({
      success: true,
      message: "Chat accepted successfully",
      chat
    });
  } catch (error) {
    console.error("Accept chat error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to accept chat"
    });
  }
};

exports.declineChat = async (req, res) => {
  try {
    const { chatId } = req.params;

    const chat = await Chat.findByIdAndUpdate(
      chatId,
      { status: 'declined' },
      { new: true }
    );

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found"
      });
    }

    res.json({
      success: true,
      message: "Chat declined",
      chat
    });
  } catch (error) {
    console.error("Decline chat error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to decline chat"
    });
  }
};

exports.getChats = async (req, res) => {
  try {
    const userId = req.user?._id;
    const userType = req.userType;

    if (!userId || !userType) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build query
    const query = userType === 'student'
      ? { studentId: userId }
      : { authorityId: userId };

    // Status filter
    if (req.query.status && req.query.status !== 'all') {
      query.status = req.query.status;
    }

    const chats = await Chat.find(query)
      .populate('studentId', 'name email')
      .populate('authorityId', 'name email role')
      .populate('leaveId', 'leaveType fromDate toDate status')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Chat.countDocuments(query);
    const pagination = getPaginationMeta(page, limit, total);

    res.json({
      success: true,
      chats,
      pagination
    });
  } catch (error) {
    console.error("Get chats error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch chats"
    });
  }
};

exports.getChatMessages = async (req, res) => {
  try {
    const { chatId } = req.params;

    const chat = await Chat.findById(chatId)
      .populate('studentId', 'name email')
      .populate('authorityId', 'name email role');

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found"
      });
    }

    res.json({
      success: true,
      chat,
      messages: chat.messages
    });
  } catch (error) {
    console.error("Get chat messages error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch chat messages"
    });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { message } = req.body;
    const senderId = req.user?._id;
    const senderType = req.userType;

    if (!senderId || !senderType || !message) {
      return res.status(400).json({
        success: false,
        message: "Sender ID, sender type, and message are required"
      });
    }

    const chat = await Chat.findById(chatId)
      .populate('studentId', 'name')
      .populate('authorityId', 'name');

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found"
      });
    }

    if (chat.status !== 'accepted') {
      return res.status(400).json({
        success: false,
        message: "Chat must be accepted before sending messages"
      });
    }

    const senderName = senderType === 'student'
      ? (chat.studentId?.name || req.user?.name)
      : (chat.authorityId?.name || req.user?.name);

    const newMessage = {
      senderId,
      senderType,
      senderName,
      message
    };

    chat.messages.push(newMessage);
    await chat.save();

    res.json({
      success: true,
      message: "Message sent successfully",
      messageData: newMessage
    });
  } catch (error) {
    console.error("Send message error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send message"
    });
  }
};

exports.closeChat = async (req, res) => {
  try {
    const { chatId } = req.params;

    const chat = await Chat.findByIdAndUpdate(
      chatId,
      { status: 'closed' },
      { new: true }
    );

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found"
      });
    }

    res.json({
      success: true,
      message: "Chat closed successfully",
      chat
    });
  } catch (error) {
    console.error("Close chat error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to close chat"
    });
  }
};

