/**
 * @module controllers/bookmarkController
 * @description CRUD handlers for saving and listing user bookmarks.
 */
const mongoose = require('mongoose');
const Bookmark = require('../models/Bookmark');

exports.addBookmark = async (req, res) => {
  try {
    const { itemType, itemId } = req.body;
    const userId = req.user.id;

    if (!['post', 'video'].includes(itemType)) {
      return res.status(400).json({ message: 'itemType must be "post" or "video"' });
    }
    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({ message: 'Valid itemId is required' });
    }

    const existing = await Bookmark.findOne({ user: userId, itemType, itemId }).lean();
    if (existing) {
      return res.status(200).json({ message: 'Already bookmarked', bookmark: existing });
    }

    const bookmark = await Bookmark.create({ user: userId, itemType, itemId });
    res.status(201).json({ message: 'Bookmark saved', bookmark });
  } catch (error) {
    console.error('Error saving bookmark:', error);
    res.status(500).json({ message: 'Failed to save bookmark' });
  }
};
