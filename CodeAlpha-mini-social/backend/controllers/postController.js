const Post = require('../models/Post');
const Comment = require('../models/Comment');
const User = require('../models/User');

// @route POST /api/posts
const createPost = async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Post content cannot be empty' });
    }

    const post = await Post.create({
      user: req.user._id,
      content,
      image: req.file ? `/uploads/${req.file.filename}` : '',
    });

    const populated = await post.populate('user', 'username name profileImage');
    res.status(201).json({ post: populated });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/posts   (all posts, latest first) - used for "Explore"
const getAllPosts = async (req, res, next) => {
  try {
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .populate('user', 'username name profileImage');
    res.json({ posts });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/posts/feed  (posts from users I follow + my own posts)
const getFeed = async (req, res, next) => {
  try {
    const currentUser = await User.findById(req.user._id);
    const authorIds = [...currentUser.following, currentUser._id];

    const posts = await Post.find({ user: { $in: authorIds } })
      .sort({ createdAt: -1 })
      .populate('user', 'username name profileImage');

    res.json({ posts });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/posts/:id
const getPostById = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate('user', 'username name profileImage');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json({ post });
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/posts/:id  (edit own post)
const updatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    if (String(post.user) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only edit your own posts' });
    }

    if (req.body.content !== undefined) post.content = req.body.content;
    if (req.file) post.image = `/uploads/${req.file.filename}`;

    await post.save();
    const populated = await post.populate('user', 'username name profileImage');
    res.json({ post: populated });
  } catch (err) {
    next(err);
  }
};

// @route DELETE /api/posts/:id  (delete own post)
const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    if (String(post.user) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only delete your own posts' });
    }

    await Comment.deleteMany({ post: post._id });
    await post.deleteOne();

    res.json({ message: 'Post deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/posts/:id/like  (toggle like/unlike)
const toggleLike = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const userId = String(req.user._id);
    const alreadyLiked = post.likes.some((id) => String(id) === userId);

    if (alreadyLiked) {
      post.likes = post.likes.filter((id) => String(id) !== userId);
    } else {
      post.likes.push(req.user._id);
    }

    await post.save();
    res.json({
      liked: !alreadyLiked,
      likesCount: post.likes.length,
      postId: post._id,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createPost,
  getAllPosts,
  getFeed,
  getPostById,
  updatePost,
  deletePost,
  toggleLike,
};
