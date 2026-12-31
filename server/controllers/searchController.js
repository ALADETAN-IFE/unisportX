/**
 * @module controllers/searchController
 * @description Search handlers for posts and sports highlight videos.
 */
const Post = require('../models/Post');
const Video = require('../models/Video');
const { buildSearchRegex, parsePagination } = require('../utils/searchHelpers');

exports.searchPosts = async (req, res) => {
  try {
    const regex = buildSearchRegex(req.query.q);
    if (!regex) {
      return res.status(400).json({ message: 'Valid search query (1-100 chars) is required' });
    }
    const { page, limit, skip } = parsePagination(req.query);
    const filter = {
      isPublic: true,
      $or: [{ content: regex }, { tags: regex }],
    };
    if (typeof req.query.category === 'string' && req.query.category !== 'all' && req.query.category.trim()) {
      filter.category = req.query.category.trim();
    }

    const [posts, totalPosts] = await Promise.all([
      Post.find(filter)
        .populate('author', 'username email profilePicture')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Post.countDocuments(filter),
    ]);

    res.status(200).json({
      posts,
      currentPage: page,
      totalPages: Math.ceil(totalPosts / limit),
      totalPosts,
    });
  } catch (error) {
    console.error('Error searching posts:', error);
    res.status(500).json({ message: 'Error searching posts' });
  }
};
