const express = require("express");
const router = express.Router();
const razorpay = require("../utils/razorpay");

// -----------------------------
// CREATE ORDER
// -----------------------------
router.post("/create-order", async (req, res) => {
  try {
    const { amount } = req.body;

    console.log("👉 Incoming amount:", amount);

    // ❌ invalid amount check
    if (!amount || amount <= 0) {
      return res.status(400).json({
        message: "Invalid amount"
      });
    }

    // 🔥 Razorpay order create
    const order = await razorpay.orders.create({
      amount: Number(amount) * 100, // convert to paise
      currency: "INR",
      receipt: "receipt_" + Date.now()
    });

    console.log("✅ Order created:", order);

    res.status(200).json(order);

  } catch (error) {

    console.error("🔥 Razorpay ERROR FULL:", error);

    res.status(500).json({
      message: "Order creation failed",
      error: error.message || "Unknown error"
    });
  }
});

module.exports = router;