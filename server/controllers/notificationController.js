/**
 * @module controllers/notificationController
 * @description Handlers for fetching and marking user notifications as read.
 */
const mongoose = require('mongoose');
const Notification = require('../models/Notification');

exports.getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const [notifications, unreadCount] = await Promise.all([
      Notification.find({ recipient: userId })
        .populate('actor', 'username profilePicture')
        .sort({ createdAt: -1 })
        .limit(30)
        .lean(),
      Notification.countDocuments({ recipient: userId, isRead: false }),
    ]);

    res.status(200).json({ notifications, unreadCount });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: 'Failed to fetch notifications' });
  }
};
