/**
 * @module controllers/videoController
 * @description Direct resumable YouTube upload initialization/completion and paginated video queries.
 */
const fs = require("fs");
const axios = require("axios");
const mongoose = require("mongoose");
const youtube = require("../config/youtubeAuth"); // Adjust path if needed
const Video = require("../models/Video");
const User = require('../models/User');

exports.uploadVideo = async (req, res) => {
  try {
    const filePath = req.file?.path;
    const {
      title,
      country,
      schoolName,
      schoolDepartment,
      schoolFaculty,
      schoolCampus,
      eventType,
      participants,
      tags,
      description
    } = req.body;
    const userId = req.user.id;
    const year = new Date().getFullYear();

    // Validate required fields
    if (!title || !country || !schoolName || !description || !filePath) {
      return res.status(400).json({
        error:
          !title ? "Please provide a title"
            : !country ? "Please provide a country"
            : !schoolName ? "Please provide the school name"
            : !filePath ? "Please provide the video file"
            : !description ? "Please provide a description" : "Missing required fields"
      });
    }
    const existingUser = await User.findById(userId);
    if (!existingUser) {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      return res.status(401).json({ error: "User not found" });
    }

    // Playlist logic (can use schoolName or faculty for playlist)
    const playlistName = `${schoolFaculty || eventType} (${schoolName}) (${year})`;

    // STEP 1: Check if playlist exists
    const playlists = await youtube.playlists.list({
      part: "snippet",
      mine: true,
      maxResults: 50,
    });

    let playlistId;
    const existing = playlists.data.items.find(
      (p) => p.snippet.title === playlistName
    );

    // STEP 2: Create if not exists
    if (!existing) {
      const newPlaylist = await youtube.playlists.insert({
        part: "snippet,status",
        requestBody: {
          snippet: {
            title: playlistName,
            description: `Playlist for ${schoolFaculty ? `${schoolFaculty} Games` : eventType} (${year})`,
          },
          status: {
            privacyStatus: "unlisted",
          },
        },
      });
      playlistId = newPlaylist.data.id;
    } else {
      playlistId = existing.id;
    }

    // STEP 3: Upload the video
    const response = await youtube.videos.insert({
      part: "snippet,status",
      requestBody: {
        snippet: {
          title,
          description: description || `School: ${schoolName}`,
          tags: [
            "UnisportX",
            "sportsweek",
            "university",
            schoolFaculty,
            year,
            schoolName,
            ...(Array.isArray(tags) ? tags : (tags ? tags.split(',').map(t => t.trim()) : []))
          ],
        },
        status: {
          privacyStatus: "unlisted",
        },
      },
      media: {
        body: fs.createReadStream(filePath),
      },
    });

    const videoId = response.data.id;

    // STEP 4: Add video to playlist
    await youtube.playlistItems.insert({
      part: "snippet",
      requestBody: {
        snippet: {
          playlistId,
          resourceId: {
            kind: "youtube#video",
            videoId,
          },
        },
      },
    });

    // Clean up local file
    fs.unlinkSync(filePath);

    // Prepare participants array if provided
    let participantsArr = [];
    if (participants) {
      try {
        participantsArr = typeof participants === 'string' ? JSON.parse(participants) : participants;
      } catch (e) {
        participantsArr = [];
      }
    }

    // Save to DB
    const video = await Video.create({
      title,
      country,
      school: {
        name: schoolName,
        department: schoolDepartment,
        faculty: schoolFaculty,
        campus: schoolCampus
      },
      eventType: eventType || 'General',
      participants: participantsArr,
      tags: Array.isArray(tags) ? tags : (tags ? tags.split(',').map(t => t.trim()) : []),
      youtubeLink: `https://www.youtube.com/watch?v=${videoId}`,
      description,
      uploadedBy: existingUser._id
    });

    res.json({ success: true, video, res: response });
  } catch (err) {
    console.error('Video upload error:', err);
    
    // Clean up local file if it exists
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (cleanupErr) {
        console.error('Error cleaning up file:', cleanupErr);
      }
    }

    // Handle specific YouTube API errors
    if (err.code === 404 && err.message === 'Channel not found.') {
      return res.status(400).json({
        success: false,
        error: "YouTube channel not found",
        message: "The YouTube channel associated with this account could not be found. Please ensure the YouTube account is properly set up and has a channel created."
      });
    }

    if (err.code === 401 || err.code === 403) {
      return res.status(400).json({
        success: false,
        error: "YouTube authentication failed",
        message: "YouTube API authentication has expired or is invalid. Please contact the administrator to refresh the YouTube integration."
      });
    }

    if (err.code === 400) {
      return res.status(400).json({
        success: false,
        error: "YouTube API error",
        message: "There was an issue with the YouTube API. Please try again or contact support."
      });
    }

    res.status(500).json({ 
      success: false, 
      error: "Upload failed", 
      message: "An unexpected error occurred during video upload. Please try again."
    });
  }
};

async function getOrCreatePlaylist({ schoolFaculty, eventType, schoolName, year }) {
  const playlistName = `${schoolFaculty || eventType} (${schoolName}) (${year})`;
  const playlists = await youtube.playlists.list({
    part: "snippet",
    mine: true,
    maxResults: 50,
  });

  const existing = playlists.data.items.find(
    (p) => p.snippet.title === playlistName
  );
  if (existing) {
    return existing.id;
  }

  const newPlaylist = await youtube.playlists.insert({
    part: "snippet,status",
    requestBody: {
      snippet: {
        title: playlistName,
        description: `Playlist for ${schoolFaculty ? `${schoolFaculty} Games` : eventType} (${year})`,
      },
      status: {
        privacyStatus: "unlisted",
      },
    },
  });
  return newPlaylist.data.id;
}

exports.initResumableUpload = async (req, res) => {
  try {
    const {
      title,
      country,
      schoolName,
      schoolFaculty,
      eventType,
      tags,
      description,
      mimeType,
      fileSize,
    } = req.body;
    const userId = req.user.id;
    const year = new Date().getFullYear();

    if (
      typeof title !== "string" || !title.trim() ||
      typeof country !== "string" || !country.trim() ||
      typeof schoolName !== "string" || !schoolName.trim() ||
      typeof description !== "string" || !description.trim()
    ) {
      return res.status(400).json({ error: "Missing required video metadata fields" });
    }
    if (title.trim().length > 150 || description.trim().length > 5000) {
      return res.status(400).json({ error: "Video title or description exceeds allowed length" });
    }
    if (typeof mimeType !== "string" || !mimeType.startsWith("video/")) {
      return res.status(400).json({ error: "Valid video MIME type is required" });
    }
    if (typeof fileSize !== "number" || fileSize <= 0) {
      return res.status(400).json({ error: "Valid positive fileSize is required" });
    }

    const existingUser = await User.findById(userId);
    if (!existingUser) {
      return res.status(401).json({ error: "User not found" });
    }

    const playlistId = await getOrCreatePlaylist({
      schoolFaculty,
      eventType: eventType || "General",
      schoolName,
      year,
    });

    const { token: accessToken } = await youtube.oauth2Client.getAccessToken();
    if (!accessToken) {
      return res.status(500).json({ error: "Failed to acquire YouTube access token" });
    }

    const parsedTags = Array.isArray(tags)
      ? tags
      : tags
        ? String(tags).split(",").map((t) => t.trim()).filter(Boolean)
        : [];

    const ytRes = await axios.post(
      "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
      {
        snippet: {
          title,
          description: description || `School: ${schoolName}`,
          tags: ["UnisportX", "sportsweek", "university", schoolFaculty, year, schoolName, ...parsedTags].filter(Boolean),
        },
        status: {
          privacyStatus: "unlisted",
        },
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json; charset=UTF-8",
          "X-Upload-Content-Length": String(fileSize),
          "X-Upload-Content-Type": mimeType,
          ...(req.headers.origin ? { Origin: req.headers.origin } : {}),
        },
      }
    );

    const uploadUrl = ytRes.headers.location;
    if (!uploadUrl) {
      return res.status(502).json({ error: "YouTube did not return a resumable upload URL" });
    }

    res.status(200).json({ success: true, uploadUrl, playlistId });
  } catch (err) {
    console.error("Resumable init error:", err?.response?.data || err.message);
    res.status(500).json({ error: "Failed to initialize resumable YouTube upload" });
  }
};

exports.completeResumableUpload = async (req, res) => {
  try {
    const {
      videoId,
      playlistId,
      title,
      country,
      schoolName,
      schoolDepartment,
      schoolFaculty,
      schoolCampus,
      eventType,
      participants,
      tags,
      description,
    } = req.body;
    const userId = req.user.id;

    if (typeof videoId !== "string" || !videoId.trim()) {
      return res.status(400).json({ error: "Valid YouTube videoId is required" });
    }
    if (!title || !country || !schoolName || !description) {
      return res.status(400).json({ error: "Missing required video metadata fields" });
    }

    const existingUser = await User.findById(userId);
    if (!existingUser) {
      return res.status(401).json({ error: "User not found" });
    }

    if (typeof playlistId === "string" && playlistId.trim()) {
      await youtube.playlistItems.insert({
        part: "snippet",
        requestBody: {
          snippet: {
            playlistId: playlistId.trim(),
            resourceId: {
              kind: "youtube#video",
              videoId: videoId.trim(),
            },
          },
        },
      });
    }

    let participantsArr = [];
    if (participants) {
      try {
        participantsArr = typeof participants === "string" ? JSON.parse(participants) : participants;
      } catch {
        participantsArr = [];
      }
    }

    const video = await Video.create({
      title,
      country,
      school: {
        name: schoolName,
        department: schoolDepartment,
        faculty: schoolFaculty,
        campus: schoolCampus,
      },
      eventType: eventType || "General",
      participants: participantsArr,
      tags: Array.isArray(tags)
        ? tags
        : tags
          ? String(tags).split(",").map((t) => t.trim()).filter(Boolean)
          : [],
      youtubeLink: `https://www.youtube.com/watch?v=${videoId.trim()}`,
      description,
      uploadedBy: existingUser._id,
    });

    res.status(201).json({ success: true, video });
  } catch (err) {
    console.error("Resumable complete error:", err?.response?.data || err.message);
    res.status(500).json({ error: "Failed to finalize resumable YouTube upload" });
  }
};

exports.getVideos = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));

    const [videos, totalVideos] = await Promise.all([
      Video.find()
        .sort({ uploadTime: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('uploadedBy', 'username email profilePicture')
        .lean(),
      Video.countDocuments(),
    ]);

    res.status(200).json({
      videos: videos || [],
      currentPage: page,
      totalPages: Math.ceil(totalVideos / limit),
      totalVideos,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Something went wrong' });
  }
}; 

exports.getOneVideo = async (req, res) => {
  try {
    const videoId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(videoId)) {
      return res.status(400).json({ message: 'Invalid video ID' });
    }
    const video = await Video.findById(videoId).lean();
    if (!video) {
      return res.status(404).json({ message: 'Video not found' });
    }
    res.status(200).json(video);
  } catch (error) {
    console.error(error); 
    res.status(500).json({ message: 'Something went wrong' });
  }
}