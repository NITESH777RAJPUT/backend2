const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getMessages,
  sendMessage
} = require("../controllers/messageController");

router.get("/:taskId",authMiddleware,getMessages);

router.post("/:taskId",authMiddleware,sendMessage);

module.exports = router;