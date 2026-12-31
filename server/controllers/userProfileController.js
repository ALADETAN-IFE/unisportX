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

exports.updateMyProfile = async (req, res) => {
  try {
    const { bio, faculty, profilePicture } = req.body;
    const updates = {};

    if (bio !== undefined) {
      if (typeof bio !== 'string' || bio.length > 300) {
        return res.status(400).json({ message: 'Bio must be 300 characters or fewer' });
      }
      updates.bio = bio.trim();
    }
    if (faculty !== undefined) {
      if (typeof faculty !== 'string' || faculty.length > 100) {
        return res.status(400).json({ message: 'Faculty must be 100 characters or fewer' });
      }
      updates.faculty = faculty.trim();
    }
    if (profilePicture !== undefined) {
      if (typeof profilePicture !== 'string') {
        return res.status(400).json({ message: 'Invalid profilePicture URL' });
      }
      updates.profilePicture = profilePicture.trim();
    }

    const updatedUser = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      select: 'username email profilePicture bio faculty role isVerified',
    }).lean();

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json({ message: 'Profile updated', user: updatedUser });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ message: 'Failed to update profile' });
  }
};
