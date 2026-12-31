# UniSportX Deployment Guide

## Backend (`server/`)

- Set all variables listed in `server/.env.example` (`NODE_ENV=production`, `CLIENT_URL`, `MONGODB_URI`, `JWT_SECRET`, `BREVO_API_KEY`, Cloudinary & YouTube credentials).
- Start command: `npm start` (`node index.js`).
- Ensure `CLIENT_URL` includes all allowed frontend origins (comma-separated).

## Frontend (`client/`)

- Set `VITE_SERVER_URL`, `VITE_SERVER_URL2`, and `VITE_GOOGLE_CLIENT_ID` per `client/.env.example`.
- Build command: `npm run build` (`tsc -b && vite build`).
