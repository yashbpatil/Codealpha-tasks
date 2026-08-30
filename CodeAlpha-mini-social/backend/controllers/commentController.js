const Comment = require('../models/Comment');
const Post = require('../models/Post');

// @route POST /api/posts/:postId/comments
const addComment = async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Comment cannot be empty' });
    }

    const post = await Post.findById(req.params.postId);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const comment = await Comment.create({
      post: post._id,
      user: req.user._id,
      content,
    });

    const populated = await comment.populate('user', 'username name profileImage');
    res.status(201).json({ comment: populated });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/posts/:postId/comments
const getComments = async (req, res, next) => {
  try {
    const comments = await Comment.find({ post: req.params.postId })
      .sort({ createdAt: 1 })
      .populate('user', 'username name profileImage');
    res.json({ comments });
  } catch (err) {
    next(err);
  }
};

// @route DELETE /api/comments/:id  (delete own comment)
const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    if (String(comment.user) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only delete your own comments' });
    }

    await comment.deleteOne();
    res.json({ message: 'Comment deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { addComment, getComments, deleteComment };
