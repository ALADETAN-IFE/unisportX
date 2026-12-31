/**
 * @module routes/userRoutes
 * @description Express routes for viewing and updating user profiles.
 */
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getUserProfile, updateMyProfile } = require('../controllers/userProfileController');

router.get('/:id/profile', getUserProfile);
router.patch('/profile', auth, updateMyProfile);

module.exports = router;
