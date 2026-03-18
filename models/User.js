const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

  name: {
    type: String,
    required: true,
    trim: true
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },

  password: {
    type: String,
    required: false, // Google OAuth users ke liye
    select: false
  },

  // 🔥 ROLE (Admin + User)
  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user"
  },

  skills: {
    type: [String],
    default: []
  },

  bio: {
    type: String,
    default: ""
  },

  helpsAccepted: {
    type: Number,
    default: 0
  },

  // 💰 Wallet
  wallet: {
    type: Number,
    default: 0,
    min: 0
  },

  // 🌍 Location
  location: {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point"
    },
    coordinates: {
      type: [Number],
      default: [0, 0]
    }
  },

  // ⭐ Rating
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  }

},
{
  timestamps: true
});

// 📍 Geo index
userSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("User", userSchema);