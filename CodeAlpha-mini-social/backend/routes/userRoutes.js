const express = require('express');
const router = express.Router();
const {
  searchUsers,
  getUserProfile,
  updateProfile,
  followUser,
  unfollowUser,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// NOTE: /search must come before /:username so it isn't captured as a username
router.get('/search', searchUsers);
router.put('/profile', protect, upload.single('profileImage'), updateProfile);
router.put('/follow/:id', protect, followUser);
router.put('/unfollow/:id', protect, unfollowUser);
router.get('/:username', getUserProfile);

module.exports = router;
