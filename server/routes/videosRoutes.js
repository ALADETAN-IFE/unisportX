/**
 * @module routes/videosRoutes
 * @description Express router for resumable YouTube upload endpoints and video queries.
 */
const express = require('express');
const router = express.Router();
const multer = require('multer');
const auth = require('../middleware/auth');
const { uploadVideo, getVideos, initResumableUpload, completeResumableUpload } = require('../controllers/videoController');
const { searchVideos } = require('../controllers/searchController');

const videoFileFilter = (req, file, cb) => {
  if (file.mimetype && file.mimetype.startsWith('video/')) {
    cb(null, true);
  } else {
    cb(new Error('Only video files are allowed!'), false);
  }
};

const upload = multer({
  dest: 'uploads/',
  fileFilter: videoFileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  },
});

router.post('/init-upload', auth, initResumableUpload);
router.post('/complete-upload', auth, completeResumableUpload);
router.post('/upload-youtube', [auth, upload.single('video')], uploadVideo);

router.get('/get-videos', getVideos);
router.get('/search', searchVideos);

module.exports = router;
