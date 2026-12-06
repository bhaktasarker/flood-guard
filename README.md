# Flood Guard v2.0 (Full-Stack)

AI-based flood forecasting and early warning system for all 64 districts of Bangladesh.
Live data: **Open-Meteo** (weather) + **GloFAS Flood API** (river discharge).

## Architecture (`Flood Guard _Project/`)
- **Frontend (`frontend flood guard/`)**: React 18, TypeScript, Vite, Tailwind CSS, Leaflet interactive map, Lucide icons, 11+ languages (with RTL & custom languages), Dark/Light theme.
- **Backend (`backend flood guard/`)**: Node.js + Express.js REST API, HMAC-SHA256 JWT authentication, `scrypt` password hashing, Open-Meteo & GloFAS caching proxy.
- **Database (`data/flood-guard.db`)**: Built-in SQLite (`node:sqlite`) storing users, prediction history, AI model weights, custom languages, and live district cache.

## Quick Start (Development)
1. Copy `.env.example` to `.env` (optional for local dev).
2. Install dependencies:
   ```bash
   npm run setup
   ```
3. Run both API (`:5000`) and React dev server (`:5173`):
   ```bash
   npm run dev
   ```

## Production Build & Single-Server Start
```bash
npm run build
npm start
```
Express serves both `/api/*` and the built React app from `frontend flood guard/dist` on `http://localhost:5000` (or `PORT` env var).

## Default Accounts
- **Admin**: `admin@floodguard.bd` / `Admin@123`
- **Authority**: `authority@floodguard.bd` / `Auth@123`
- **Users**: Use "Create account" on the login screen.
