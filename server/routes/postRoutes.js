/**
 * @module routes/postRoutes
 * @description Express router for social feed posts, reactions, and comments.
 */
const express = require('express');
const router = express.Router();
const { 
  createPost, 
  getPosts, 
  getPost, 
  updatePost, 
  deletePost,
  reactToPost,
  removeReaction,
  addComment,
  removeComment,
  getUserPosts
} = require('../controllers/postController');
const { searchPosts } = require('../controllers/searchController');
const { uploadSingle, uploadMultiple } = require('../middleware/upload');
const auth = require('../middleware/auth');

// Public routes
router.get('/', getPosts);
router.get('/search', searchPosts);
router.get('/:postId', getPost);
router.get('/user/:userId', getUserPosts);

// Protected routes (require authentication)
router.use(auth);

// Post CRUD operations
router.post('/', uploadSingle, createPost);
router.post('/multiple', uploadMultiple, createPost);
router.put('/:id', uploadSingle, updatePost);
router.delete('/:id', deletePost);

// Reactions
router.post('/:id/react', reactToPost);
router.delete('/:id/react', removeReaction);

// Comments
router.post('/:id/comments', addComment);
router.delete('/:id/comments/:commentId', removeComment);

module.exports = router; 