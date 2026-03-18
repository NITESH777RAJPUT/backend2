const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const passport = require("passport");

const {
  registerUser,
  loginUser
} = require("../controllers/authController");


// ---------------- NORMAL AUTH ----------------

// Register user
router.post("/register", registerUser);

// Login user
router.post("/login", loginUser);


// ---------------- GOOGLE AUTH ----------------

// Step 1: Start Google login
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"]
  })
);


// Step 2: Google callback
router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: "https://help-x-xi.vercel.app/"
  }),
  (req, res) => {

    const user = req.user;

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Encode data for URL
    const id = encodeURIComponent(user._id);
    const name = encodeURIComponent(user.name);
    const email = encodeURIComponent(user.email);

    // Redirect to frontend (🔥 FIXED)
    res.redirect(
      `https://help-x-xi.vercel.app/google-success?token=${token}&id=${id}&name=${name}&email=${email}`
    );

  }
);

module.exports = router;