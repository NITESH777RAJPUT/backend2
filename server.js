const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

// ---------------- ROUTES ----------------
const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");
const messageRoutes = require("./routes/messageRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const userRoutes = require("./routes/userRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const withdrawRoutes = require("./routes/withdrawRoutes");
const dashboardRoutes = require("./routes/dashboard");

// 🔥 NEW ADMIN ROUTES
const adminRoutes = require("./routes/adminRoutes");

// ---------------- MODELS ----------------
const Message = require("./models/Message");

// 🔥 NEW (AUTO RELEASE)
const Task = require("./models/Task");
const User = require("./models/User");

// ---------------- SOCKET ----------------
const http = require("http");
const { Server } = require("socket.io");

// ---------------- AUTH ----------------
const passport = require("passport");
require("./config/passport");

// 🔥 NEW CRON
const cron = require("node-cron");

// ---------------- INIT ----------------
connectDB();

const app = express();

// ---------------- MIDDLEWARE ----------------
app.use(cors());
app.use(express.json());
app.use(passport.initialize());

// ---------------- API ROUTES ----------------
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/users", userRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/withdraw", withdrawRoutes);
app.use("/api/dashboard", dashboardRoutes);

// 🔥 ADMIN ROUTE (IMPORTANT)
app.use("/api/admin", adminRoutes);

// ---------------- HEALTH CHECK ----------------
app.get("/", (req, res) => {
  res.send("HelpX API Running 🚀");
});

// ---------------- SOCKET.IO ----------------
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

io.on("connection", (socket) => {

  console.log("User connected:", socket.id);

  // Join room
  socket.on("join_room", (room) => {
    socket.join(room);
    console.log(`User ${socket.id} joined room: ${room}`);
  });

  // Send message
  socket.on("send_message", async (data) => {
    try {

      const { room, senderId, text } = data;

      if (!room || !senderId || !text) return;

      const message = await Message.create({
        taskId: room,
        sender: senderId,
        text
      });

      const populated = await message.populate("sender", "name");

      io.to(room).emit("receive_message", populated);

    } catch (error) {
      console.error("Socket message error:", error);
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });

});


// ================= AUTO PAYMENT RELEASE (🔥 ADDED, NOTHING REMOVED) =================
cron.schedule("*/10 * * * *", async () => {
  try {

    console.log("⏳ Checking pending payments...");

    const tasks = await Task.find({
      status: "pending_review",
      paymentStatus: "held"
    });

    for (let task of tasks) {

      if (!task.completedAt) continue;

      const diffHours =
        (new Date() - task.completedAt) / (1000 * 60 * 60);

      // ⏳ 2 HOURS AUTO RELEASE
      if (diffHours >= 2) {

        const helper = await User.findById(task.helper);

        if (!helper) continue;

        helper.wallet = (helper.wallet || 0) + task.payment;

        task.status = "completed";
        task.paymentStatus = "released";

        await helper.save();
        await task.save();

        console.log("💸 Auto payment released:", task._id);
      }
    }

  } catch (error) {
    console.error("Auto release error:", error);
  }
});


// ---------------- START SERVER ----------------
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT} 🔥`);
});