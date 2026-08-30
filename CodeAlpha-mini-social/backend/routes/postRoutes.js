const express = require('express');
const router = express.Router();
const {
  createPost,
  getAllPosts,
  getFeed,
  getPostById,
  updatePost,
  deletePost,
  toggleLike,
} = require('../controllers/postController');
const { addComment, getComments } = require('../controllers/commentController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/feed', protect, getFeed);
router.get('/', getAllPosts);
router.post('/', protect, upload.single('image'), createPost);

router.get('/:id', getPostById);
router.put('/:id', protect, upload.single('image'), updatePost);
router.delete('/:id', protect, deletePost);
router.put('/:id/like', protect, toggleLike);

// Nested comment routes
router.get('/:postId/comments', getComments);
router.post('/:postId/comments', protect, addComment);

module.exports = router;
