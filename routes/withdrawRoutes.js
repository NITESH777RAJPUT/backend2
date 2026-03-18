const express = require("express");
const router = express.Router();

const Withdraw = require("../models/Withdraw");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");


// CREATE WITHDRAW REQUEST
router.post("/", authMiddleware, async (req, res) => {

  try {

    const { amount } = req.body;

    const user = await User.findById(req.user.id);

    if (amount > user.wallet) {
      return res.status(400).json({
        message: "Insufficient wallet balance"
      });
    }

    // Deduct wallet balance
    user.wallet -= amount;
    await user.save();

    // Create withdraw request
    const withdraw = await Withdraw.create({
      user: req.user.id,
      amount
    });

    res.json({
      message: "Withdraw request created",
      withdraw
    });

  } catch (error) {

    res.status(500).json({
      message: "Withdraw failed"
    });

  }

});

module.exports = router;