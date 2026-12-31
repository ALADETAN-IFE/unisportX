# UniSportX Architecture

## Overview

UniSportX is split into two primary applications:

- **Client (`client/`):** React 19 + TypeScript + Vite + Tailwind CSS + Redux Persist + Socket.IO client.
- **Server (`server/`):** Node.js + Express + Mongoose (MongoDB) + Socket.IO + Brevo + Cloudinary + YouTube Data API v3.

## Key Data Flows

1. **Authentication:** HttpOnly JWT cookie issued on `/api/auth/login` or `/api/auth/google`; verified by `server/middleware/auth.js`.
2. **Social Feed & Real-Time Comments:** `GET /api/posts` merges public `Post` and `Video` documents; Socket.IO rooms (`post-<id>`, `user-<id>`) deliver live updates.
3. **Direct Resumable Video Uploads:** Client initializes a YouTube resumable session via `POST /api/videos/init-upload`, uploads binary bytes directly to YouTube, and finalizes metadata via `POST /api/videos/complete-upload`.
