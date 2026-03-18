const express = require("express");
const router = express.Router();

const Task = require("../models/Task");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

// -----------------------------
// Dashboard stats
// -----------------------------
router.get("/stats", authMiddleware, async (req, res) => {
  try {

    const userId = req.user.id;

    // Get user
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    // ✅ FIX 1: Correct field -> postedBy
    const tasksPosted = await Task.countDocuments({
      postedBy: userId
    });

    // ✅ FIX 2: Correct field -> helper (user who completed task)
    const tasksCompleted = await Task.countDocuments({
      helper: userId,
      status: "completed"
    });

    // ✅ FIX 3: frontend-friendly naming (camelCase)
    res.json({
      tasksPosted,
      tasksCompleted,
      totalEarnings: user.wallet || 0,
      rating: user.rating || 0
    });

  } catch (err) {

    console.error("Dashboard error:", err);

    res.status(500).json({
      message: "Server error",
      error: err.message
    });

  }
});

module.exports = router;