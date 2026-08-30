const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    content: {
      type: String,
      required: [true, 'Post content cannot be empty'],
      trim: true,
      maxlength: 500,
    },
    image: {
      type: String,
      default: '', // relative path e.g. /uploads/post-xxx.jpg
    },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true } // adds createdAt & updatedAt
);

module.exports = mongoose.model('Post', postSchema);
