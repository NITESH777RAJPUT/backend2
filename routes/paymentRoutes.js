const express = require("express");
const router = express.Router();
const Razorpay = require("razorpay");
const crypto = require("crypto");

const Task = require("../models/Task");
const User = require("../models/User");

// ---------------- RAZORPAY INIT ----------------
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});


// ---------------- CREATE ORDER ----------------
router.post("/create-order", async (req, res) => {
  try {

    const { amount } = req.body;

    console.log("👉 Incoming amount:", amount);

    if (!amount || amount <= 0) {
      return res.status(400).json({
        message: "Invalid amount"
      });
    }

    const options = {
      amount: Number(amount) * 100,
      currency: "INR",
      receipt: "receipt_" + Date.now()
    };

    const order = await razorpay.orders.create(options);

    console.log("✅ Order created:", order);

    res.status(200).json(order);

  } catch (error) {

    console.error("🔥 Create order error:", error);

    res.status(500).json({
      message: "Failed to create Razorpay order",
      error: error.message
    });

  }
});


// ---------------- VERIFY PAYMENT ----------------
router.post("/verify-payment", async (req, res) => {

  try {

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      taskId
    } = req.body;

    console.log("👉 Verifying payment for task:", taskId);

    const sign = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest("hex");

    if (expectedSign !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Invalid signature"
      });
    }

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    // 🚫 prevent double payment
    if (task.paid) {
      return res.json({
        success: true,
        message: "Already paid"
      });
    }

    // ✅ mark as paid + completed
    task.paid = true;
    task.status = "completed";
    await task.save();

    console.log("✅ Task marked as completed");

    // 💸 helper + admin wallet update
    if (task.helper) {

      const helperId = task.helper._id || task.helper;

      // 💰 Helper earning
      await User.findByIdAndUpdate(helperId, {
        $inc: { wallet: task.payment }
      });

      console.log("💰 Helper wallet updated:", helperId);

      // 💸 Admin commission (10%)
      const platformFee = Math.ceil(task.payment * 0.1);

      await User.findOneAndUpdate(
        { role: "admin" },
        {
          $inc: { wallet: platformFee }
        }
      );

      console.log("💸 Admin commission added:", platformFee);
    }

    return res.json({
      success: true,
      message: "Payment verified, task completed & commission added 💸"
    });

  } catch (error) {

    console.error("🔥 Verify payment error:", error);

    res.status(500).json({
      message: "Payment verification failed",
      error: error.message
    });

  }

});

module.exports = router;