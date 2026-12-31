
const express = require("express");
const Post = require("../models/Post");

const router = express.Router();

// Check whether a user is logged in
function requireLogin(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({
            message: "Please log in first."
        });
    }

    next();
}


// CREATE A POST
router.post("/", requireLogin, async (req, res) => {
    try {
        const { content, image } = req.body;

        if (!content || !content.trim()) {
            return res.status(400).json({
                message: "Post content cannot be empty."
            });
        }

        const newPost = await Post.create({
            author: req.session.userId,
            content: content.trim(),
            image: image || ""
        });

        res.status(201).json({
            message: "Post created successfully!",
            post: newPost
        });

    } catch (error) {
        console.error("Post creation error:", error);

        res.status(500).json({
            message: "Could not create post."
        });
    }
});


// GET ALL POSTS
router.get("/", async (req, res) => {
    try {
        const posts = await Post.find()
            .populate("author", "username profilePicture")
            .sort({ createdAt: -1 });

        res.json(posts);

    } catch (error) {
        console.error("Fetching posts error:", error);

        res.status(500).json({
            message: "Could not fetch posts."
        });
    }
});

// LIKE AND UNLIKE A POST
router.post("/:id/like", requireLogin, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                message: "Post not found."
            });
        }

        const userId = req.session.userId;

        const alreadyLiked = post.likes.some(
            (id) => id.toString() === userId
        );

        if (alreadyLiked) {
            post.likes.pull(userId);
        } else {
            post.likes.push(userId);
        }

        await post.save();

        res.json({
            message: alreadyLiked ? "Like removed." : "Post liked!",
            likes: post.likes.length
        });

    } catch (error) {
        console.error("Like error:", error);

        res.status(500).json({
            message: "Could not update like."
        });
    }
});


// ADD A COMMENT
router.post("/:id/comment", requireLogin, async (req, res) => {
    try {
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({
                message: "Comment cannot be empty."
            });
        }

        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                message: "Post not found."
            });
        }

        post.comments.push({
            user: req.session.userId,
            text: text.trim()
        });

        await post.save();

        res.status(201).json({
            message: "Comment added successfully!"
        });

    } catch (error) {
        console.error("Comment error:", error);

        res.status(500).json({
            message: "Could not add comment."
        });
    }
});


// DELETE OWN POST
router.delete("/:id", requireLogin, async (req, res) => {
    try {
        const post = await Post.findOne({
            _id: req.params.id,
            author: req.session.userId
        });

        if (!post) {
            return res.status(404).json({
                message: "Post not found or you are not allowed to delete it."
            });
        }

        await Post.findByIdAndDelete(post._id);

        res.json({
            message: "Post deleted successfully!"
        });

    } catch (error) {
        console.error("Delete post error:", error);

        res.status(500).json({
            message: "Could not delete post."
        });
    }
});

module.exports = router;
