const express = require("express");
const router = express.Router();

// 🔥 SAFE IMPORT (no destructuring bug)
const taskController = require("../controllers/taskController");

const authMiddleware = require("../middleware/authMiddleware");


// ================= CREATE =================
router.post("/", authMiddleware, taskController.createTask);

// ================= GET =================
router.get("/", taskController.getTasks);

router.get("/mytasks", authMiddleware, taskController.getMyTasks);

router.get("/accepted", authMiddleware, taskController.getAcceptedTasks);

// ================= ACCEPT =================
router.put("/:id/accept", authMiddleware, taskController.acceptTask);

// ================= START =================
router.put("/:id/start", authMiddleware, taskController.startTask);

// ================= COMPLETE =================
router.put("/:id/complete", authMiddleware, taskController.completeTask);

// ================= APPROVE =================
router.put("/:id/approve", authMiddleware, taskController.approveTask);

// ================= REJECT =================
router.put("/:id/reject", authMiddleware, taskController.rejectTask);

// ================= DELETE =================
router.delete("/:id", authMiddleware, taskController.deleteTask);

// ================= OFFER =================
router.post("/:id/offer", authMiddleware, taskController.sendOffer);


module.exports = router;