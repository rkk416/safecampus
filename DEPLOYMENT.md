# Deployment Guide — Render Node.js Web Service

SafeCampus deploys as a single **Render Node.js Web Service** (`runtime: node`) where Express serves both `/api/*` and the Vite React production build (`dist/`).

---

## 1. Blueprint Configuration (`render.yaml`)
- **Service type:** `web` (`runtime: node`)
- **Build command:** `npm ci && npm run build`
- **Start command:** `npm start` (`node server/index.js`, binds `0.0.0.0:$PORT`, `trust proxy` enabled)
- **Health check path:** `/api/health`

## 2. Environment Variables to Set on Render
- `NODE_ENV` = `production` *(set in `render.yaml`)*
- `VITE_SUPABASE_URL` = Your Supabase Project URL
- `VITE_SUPABASE_ANON_KEY` = Your Supabase anon/public key
- `SUPABASE_URL` = Your Supabase Project URL
- `SUPABASE_ANON_KEY` = Your Supabase anon/public key
- `SUPABASE_SERVICE_ROLE_KEY` = *(Optional — leave blank unless needed)*

> Never commit `.env` or real credentials to GitHub or `render.yaml`.

## 3. Deploy Steps
1. Push your updated repository to GitHub.
2. In [dashboard.render.com](https://dashboard.render.com), choose **New → Blueprint** (or **New → Web Service**).
3. Connect your repository, enter the environment variables, and click **Apply**.
4. Keep any previous Static Site untouched until you have verified `/api/health`, `/api/ready`, and direct React Router navigation (`/dashboard`, `/atlas`) on the new Web Service.
