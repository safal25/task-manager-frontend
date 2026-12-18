# Task Manager — Web

React + TypeScript (Vite) web client for `task-manager-backend`.

## Local development
```bash
cp .env.example .env.local   # VITE_API_URL=http://localhost:8000
npm install
npm run dev                  # http://localhost:5173 (backend must be running)
npm run build && npm run lint
```

## Deploy (Vercel)
Import the repo in Vercel (framework preset: Vite) and set `VITE_API_URL` to the backend deployment URL.
Add this site's URL to the backend's `ALLOWED_ORIGINS`. `vercel.json` handles SPA routing.
