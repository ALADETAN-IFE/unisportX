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

exports.searchVideos = async (req, res) => {
  try {
    const regex = buildSearchRegex(req.query.q);
    if (!regex) {
      return res.status(400).json({ message: 'Valid search query (1-100 chars) is required' });
    }
    const { page, limit, skip } = parsePagination(req.query);
    const filter = {
      $or: [
        { title: regex },
        { description: regex },
        { tags: regex },
        { 'school.name': regex },
      ],
    };
    if (typeof req.query.faculty === 'string' && req.query.faculty !== 'all' && req.query.faculty.trim()) {
      filter['school.faculty'] = req.query.faculty.trim();
    }

    const [videos, totalVideos] = await Promise.all([
      Video.find(filter)
        .populate('uploadedBy', 'username email profilePicture')
        .sort({ uploadTime: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Video.countDocuments(filter),
    ]);

    res.status(200).json({
      videos,
      currentPage: page,
      totalPages: Math.ceil(totalVideos / limit),
      totalVideos,
    });
  } catch (error) {
    console.error('Error searching videos:', error);
    res.status(500).json({ message: 'Error searching videos' });
  }
};
