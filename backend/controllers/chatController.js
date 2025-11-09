const Chat = require("../models/Chat");
const { getPaginationMeta, buildSearchQuery } = require('../utils/pagination');
const simpleEncrypt = require('../utils/simpleEncrypt');

exports.requestChat = async (req, res) => {
  try {
    const { studentId, authorityId, leaveId, requestedBy, instantAccept } = req.body;

    if (!studentId || !authorityId || !requestedBy) {
      return res.status(400).json({
        success: false,
        message: "Student ID, Authority ID, and requestedBy are required"
      });
    }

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

    chat = await Chat.create({
      studentId,
      authorityId,
      leaveId,
      requestedBy,
      status: instantAccept ? 'accepted' : 'pending'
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

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = userType === 'student'
      ? { studentId: userId }
      : { authorityId: userId };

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
    const encryptedMessages = (chat.messages || []).map(msg => {
      const encryptedMsg = msg.message ? simpleEncrypt.encrypt(msg.message) : undefined;
      let encryptedFile = undefined;
      if (msg.file && msg.file.data) {
        encryptedFile = {
          name: msg.file.name,
          type: msg.file.type,
          data: simpleEncrypt.encrypt(msg.file.data),
        };
      }
      return {
        ...msg.toObject(),
        message: encryptedMsg,
        file: encryptedFile,
      };
    });
    res.json({
      success: true,
      chat,
      messages: encryptedMessages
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
    const { message, file } = req.body;
    const senderId = req.user?._id;
    const senderType = req.userType;

    if (!senderId || !senderType || (!message && !file)) {
      return res.status(400).json({
        success: false,
        message: "Sender ID, sender type, and either message or file are required"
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

    const storeMsg = message ? simpleEncrypt.decrypt(message) : undefined;
    let storeFile = undefined;
    if (file && file.data) {
      storeFile = {
        name: file.name,
        type: file.type,
        data: simpleEncrypt.decrypt(file.data)
      };
    }
    const newMessage = {
      senderId,
      senderType,
      senderName,
      message: storeMsg,
      file: storeFile,
    };
    chat.messages.push(newMessage);
    await chat.save();
    res.json({
      success: true,
      message: "Message sent successfully",
      messageData: {
        ...newMessage,
        message: message || undefined,
        file: file || undefined,
      }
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

