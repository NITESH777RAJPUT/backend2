const Review = require("../models/Review");
const User = require("../models/User");
const Task = require("../models/Task");

exports.createReview = async (req, res) => {
  try {
    const { taskId, helperId, rating, comment } = req.body;

    // 1. Basic input validation
    if (!taskId || !helperId) {
      return res.status(400).json({ message: "taskId and helperId are required" });
    }

    if (!rating || typeof rating !== "number" || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be a number between 1 and 5" });
    }

    // 2. Task exist karti hai ya nahi
    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    // 3. Sirf task owner hi review daal sakta hai
    if (task.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Only the task poster/owner can submit a review" });
    }

    // 4. Self-rating bilkul nahi (double check)
    if (req.user.id === helperId) {
      return res.status(400).json({ message: "You cannot rate yourself" });
    }

    // 5. Yeh helper hi assigned hai is task ka?
    if (!task.helper || task.helper.toString() !== helperId) {
      return res.status(400).json({ message: "This user is not the assigned helper for this task" });
    }

    // 6. Task completed honi chahiye
    if (task.status !== "completed") {
      return res.status(400).json({ message: "Cannot review until the task is marked as completed" });
    }

    // 7. Already reviewed toh nahi?
    const existingReview = await Review.findOne({
      task: taskId,
      reviewer: req.user.id,
    });

    if (existingReview) {
      return res.status(400).json({ message: "You have already reviewed this task" });
    }

    // 8. Review create karo
    const review = await Review.create({
      task: taskId,
      reviewer: req.user.id,
      helper: helperId,
      rating: Number(rating), // ensure number
      comment: comment?.trim() || "", // optional comment
    });

    // 9. Task ko reviewed mark kar do → UI mein button hide karne ke liye
    await Task.findByIdAndUpdate(taskId, { reviewed: true });

    // 10. Helper ka naya average rating calculate + update
    const allReviewsForHelper = await Review.find({ helper: helperId }).select("rating");

    let newAverage = 0;
    if (allReviewsForHelper.length > 0) {
      const sum = allReviewsForHelper.reduce((acc, r) => acc + r.rating, 0);
      newAverage = Number((sum / allReviewsForHelper.length).toFixed(1));
    }

    await User.findByIdAndUpdate(helperId, {
      rating: newAverage,
    });

    // 11. Success response (frontend ko useful info do)
    res.status(201).json({
      message: "Review submitted successfully",
      review: {
        id: review._id,
        task: review.task,
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt,
      },
      helperNewRating: newAverage,
    });
  } catch (error) {
    console.error("Review creation error:", error);
    res.status(500).json({
      message: "Server error while submitting review",
      error: error.message,
    });
  }
};