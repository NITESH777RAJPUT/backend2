const express = require("express");
const router = express.Router();

const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

// -----------------------------
// Get all users
// -----------------------------
router.get("/", async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (error) {
    res.status(500).json({
      message: "Error fetching users",
      error: error.message
    });
  }
});


// -----------------------------
// ⭐ ADMIN WALLET (NEW)
// -----------------------------
router.get("/admin-wallet", async (req, res) => {
  try {

    const admin = await User.findOne({ role: "admin" });

    if (!admin) {
      return res.status(404).json({
        message: "Admin not found"
      });
    }

    res.json({
      wallet: admin.wallet || 0
    });

  } catch (error) {

    console.error("Admin wallet error:", error);

    res.status(500).json({
      message: "Error fetching admin wallet",
      error: error.message
    });

  }
});


// -----------------------------
// Get nearby helpers
// -----------------------------
router.get("/nearby", async (req, res) => {
  try {
    const { lng, lat, distance } = req.query;

    if (!lng || !lat) {
      return res.status(400).json({
        message: "Longitude and Latitude required"
      });
    }

    const parsedLng = parseFloat(lng);
    const parsedLat = parseFloat(lat);

    if (isNaN(parsedLng) || isNaN(parsedLat)) {
      return res.status(400).json({ message: "Invalid longitude or latitude" });
    }

    const radius = distance ? parseInt(distance) : 5000;

    const helpers = await User.find({
      "location.type": "Point",
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [parsedLng, parsedLat]
          },
          $maxDistance: radius
        }
      }
    }).select("-password");

    res.json(helpers);

  } catch (error) {

    console.error("Nearby helpers error:", error);

    res.status(500).json({
      message: "Error finding nearby helpers",
      error: error.message
    });

  }
});


// -----------------------------
// Get logged-in user profile
// -----------------------------
router.get("/profile", authMiddleware, async (req, res) => {

  try {

    const user = await User
      .findById(req.user.id)
      .select("-password");

    if (!user) {

      return res.status(404).json({
        message: "User not found"
      });

    }

    res.json(user);

  } catch (error) {

    res.status(500).json({
      message: "Error fetching profile",
      error: error.message
    });

  }

});


// -----------------------------
// Update user profile
// -----------------------------
router.put("/profile", authMiddleware, async (req, res) => {

  try {

    const { name, skills, bio } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      {
        name,
        skills,
        bio
      },
      { new: true }
    ).select("-password");

    res.json(updatedUser);

  } catch (error) {

    res.status(500).json({
      message: "Error updating profile",
      error: error.message
    });

  }

});


// -----------------------------
// Get wallet balance
// -----------------------------
router.get("/wallet", authMiddleware, async (req, res) => {

  try {

    const user = await User
      .findById(req.user.id)
      .select("wallet");

    res.json({
      wallet: user.wallet
    });

  } catch (error) {

    res.status(500).json({
      message: "Error fetching wallet",
      error: error.message
    });

  }

});

module.exports = router;