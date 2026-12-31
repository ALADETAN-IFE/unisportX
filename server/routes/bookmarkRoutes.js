/**
 * @module routes/bookmarkRoutes
 * @description Protected Express routes for user bookmarks.
 */
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { addBookmark, getBookmarks, removeBookmark } = require('../controllers/bookmarkController');

router.use(auth);
router.get('/', getBookmarks);
router.post('/', addBookmark);
router.delete('/:itemId', removeBookmark);

module.exports = router;
