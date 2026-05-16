# Isooko News Hub

A full-stack news and media platform with user authentication, article management, categories, commenting, bookmarking, and trending article tracking.

## Architecture

- **Frontend**: React 18 + Vite, served on port 5000 in development
- **Backend**: Node.js + Express API, served on port 3001 in development
- **Database**: PostgreSQL (Replit built-in)
- **Styling**: Tailwind CSS

## Project Structure

```
isooko-frontend/   — React frontend application
isooko-backend/    — Express API server
```

## Development

Two workflows run in parallel:
- **Start application** — Vite dev server on port 5000 (frontend)
- **Backend API** — Express server on port 3001 (backend)

The frontend proxies `/api` requests to the backend at port 3001.

## Key Configuration

- `isooko-frontend/vite.config.js` — Vite config (port 5000, proxy to 3001)
- `isooko-backend/server.js` — Express entry point
- `isooko-backend/src/config/db.config.js` — PostgreSQL connection (uses DATABASE_URL env var)
- `isooko-backend/src/db/init.js` — Database schema initialization

## Database Setup

Run `npm run db:init` inside `isooko-backend/` to initialize all tables.

## Environment Variables

- `DATABASE_URL` — PostgreSQL connection string (auto-set by Replit)
- `JWT_SECRET` — Secret key for JWT tokens
- `CLIENT_URL` — Frontend URL for CORS
- `NODE_ENV` — development or production
- `PORT` — Backend port (default: 3001)

## Production Deployment

In production, the backend serves the built frontend from `../isooko-frontend/dist`.
The build command builds the frontend and installs backend dependencies.

## User Preferences

- Maintain separate frontend/backend directory structure
- Use PostgreSQL (Replit built-in) — original project used MySQL
