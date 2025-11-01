const express = require("express");
const router = express.Router();
const {
  requestChat,
  acceptChat,
  declineChat,
  getChats,
  getChatMessages,
  sendMessage,
  closeChat
} = require("../controllers/chatController");
const { authenticate } = require("../middleware/auth");

// All chat routes require authentication
router.post("/request", authenticate, requestChat);
router.post("/accept/:chatId", authenticate, acceptChat);
router.post("/decline/:chatId", authenticate, declineChat);
router.get("/", authenticate, getChats);
router.get("/:chatId/messages", authenticate, getChatMessages);
router.post("/:chatId/send", authenticate, sendMessage);
router.post("/:chatId/close", authenticate, closeChat);

module.exports = router;

