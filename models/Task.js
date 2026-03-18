const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },

  description: {
    type: String,
    required: true,
  },

  category: {
    type: String,
    trim: true,
  },

  // 🔥 Location
  location: {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point",
    },
    coordinates: {
      type: [Number],
      default: [0, 0],
    },
    address: {
      type: String,
      trim: true,
    },
  },

  taskType: {
    type: String,
    enum: ["nearby", "global"],
    default: "global",
    required: true,
  },

  exactAddress: {
    type: String,
    trim: true,
    default: "",
  },

  payment: {
    type: Number,
    default: 0,
    min: 0,
  },

  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  helper: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },

  // 🔥 UPDATED STATUS FLOW
  status: {
    type: String,
    enum: [
      "open",              // task created
      "accepted",          // helper accepted
      "in_progress",       // started
      "pending_review",    // helper completed
      "rework",            // rejected → redo
      "completed"          // approved / auto release
    ],
    default: "open",
  },

  // 🔥 PAYMENT SYSTEM
  paymentStatus: {
    type: String,
    enum: ["pending", "held", "released"],
    default: "pending",
  },

  // ⏱️ TIMER SYSTEM
  startedAt: {
    type: Date,
    default: null,
  },

  completedAt: {
    type: Date,
    default: null,
  },

  // 🔁 REJECT CONTROL
  rejectCount: {
    type: Number,
    default: 0,
  },

  deadline: {
    type: Date,
  },

  reviewed: {
    type: Boolean,
    default: false,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },

  offer: {
    type: Number,
    default: null,
  }

});

// 🔥 Indexes
taskSchema.index({ location: "2dsphere" });
taskSchema.index({ taskType: 1, status: 1 });

module.exports = mongoose.model("Task", taskSchema);