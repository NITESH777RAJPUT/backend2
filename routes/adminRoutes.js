const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");

// 🔒 Hardcoded admin (BEST for now)
const ADMIN_EMAIL = "admin@gmail.com";
const ADMIN_PASSWORD = "123456";

router.post("/login", async (req, res) => {

  const { email, password } = req.body;

  if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
    return res.status(401).json({
      message: "Invalid admin credentials"
    });
  }

  const token = jwt.sign(
    { role: "admin" },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  res.json({
    token
  });

});

module.exports = router;