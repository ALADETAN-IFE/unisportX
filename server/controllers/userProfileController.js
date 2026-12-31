/**
 * @module controllers/userProfileController
 * @description Public user profile lookup and authenticated profile update handlers.
 */
const mongoose = require('mongoose');
const User = require('../models/User');
const Post = require('../models/Post');
const Video = require('../models/Video');

exports.getUserProfile = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }

    const user = await User.findById(id)
      .select('username profilePicture bio faculty createdAt isActive')
      .lean();
    if (!user || user.isActive === false) {
      return res.status(404).json({ message: 'User not found' });
    }

    const [postCount, videoCount] = await Promise.all([
      Post.countDocuments({ author: id, isPublic: true }),
      Video.countDocuments({ uploadedBy: id }),
    ]);

    res.status(200).json({ user, stats: { postCount, videoCount } });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({ message: 'Failed to load profile' });
  }
};
