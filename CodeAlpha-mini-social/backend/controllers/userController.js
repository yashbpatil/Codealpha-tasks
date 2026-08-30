const User = require('../models/User');
const Post = require('../models/Post');
const { publicUser } = require('./authController');

// @route GET /api/users/search?q=term
// IMPORTANT: this must be defined/routed before /api/users/:username
const searchUsers = async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q) return res.json({ users: [] });

    const users = await User.find({
      username: { $regex: q, $options: 'i' },
    })
      .select('username name profileImage bio')
      .limit(20);

    res.json({ users });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/users/:username
const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .populate('followers', 'username name profileImage')
      .populate('following', 'username name profileImage');

    if (!user) return res.status(404).json({ message: 'User not found' });

    const posts = await Post.find({ user: user._id })
      .sort({ createdAt: -1 })
      .populate('user', 'username name profileImage');

    res.json({
      user: {
        ...publicUser(user),
        followers: user.followers,
        following: user.following,
        followersCount: user.followers.length,
        followingCount: user.following.length,
      },
      posts,
    });
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/users/profile  (edit own profile)
const updateProfile = async (req, res, next) => {
  try {
    const { name, bio } = req.body;
    const user = await User.findById(req.user._id);

    if (name !== undefined) user.name = name;
    if (bio !== undefined) user.bio = bio;

    if (req.file) {
      user.profileImage = `/uploads/${req.file.filename}`;
    }

    await user.save();
    res.json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/users/follow/:id
const followUser = async (req, res, next) => {
  try {
    const targetId = req.params.id;

    if (targetId === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot follow yourself' });
    }

    const targetUser = await User.findById(targetId);
    if (!targetUser) return res.status(404).json({ message: 'User not found' });

    const currentUser = await User.findById(req.user._id);

    if (currentUser.following.includes(targetId)) {
      return res.status(400).json({ message: 'Already following this user' });
    }

    currentUser.following.push(targetId);
    targetUser.followers.push(currentUser._id);

    await currentUser.save();
    await targetUser.save();

    res.json({
      message: `You are now following ${targetUser.username}`,
      followersCount: targetUser.followers.length,
      followingCount: currentUser.following.length,
    });
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/users/unfollow/:id
const unfollowUser = async (req, res, next) => {
  try {
    const targetId = req.params.id;
    const targetUser = await User.findById(targetId);
    if (!targetUser) return res.status(404).json({ message: 'User not found' });

    const currentUser = await User.findById(req.user._id);

    currentUser.following = currentUser.following.filter((id) => String(id) !== targetId);
    targetUser.followers = targetUser.followers.filter((id) => String(id) !== String(currentUser._id));

    await currentUser.save();
    await targetUser.save();

    res.json({
      message: `You unfollowed ${targetUser.username}`,
      followersCount: targetUser.followers.length,
      followingCount: currentUser.following.length,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  searchUsers,
  getUserProfile,
  updateProfile,
  followUser,
  unfollowUser,
};
