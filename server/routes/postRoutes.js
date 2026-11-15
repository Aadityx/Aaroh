
const express = require("express");
const router = express.Router();

const {
  createPost,
  getPosts,
  updatePost,
  saveDraft,
  deletePost,
} = require("../controllers/postController");

// Create post
router.post("/", createPost);

// Retrieve post history
router.get("/", getPosts);

// Edit post
router.put("/:id", updatePost);

// Save draft
router.patch("/:id/draft", saveDraft);

// Delete post
router.delete("/:id", deletePost);

module.exports = router;
