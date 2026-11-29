# SafeCampus — Safety Incident & SOS Reporting

SafeCampus is a full-stack campus safety companion and incident reporting web application built with **React 19**, **Vite 8**, **Node.js / Express**, and **Supabase (PostgreSQL + Auth + Row Level Security)**.

> **Demonstration Notice:** Campus locations, buildings, and emergency contact numbers included in this project are strictly fictional demonstration data. SafeCampus does not contact real emergency services or provide real-time emergency dispatch.

---

## Architecture Overview

- **Frontend (`src/`):** React 19 + Vite 8 + React Router v7 + Lucide React. Warm architectural UI with Student Companion and Security Response Desk views.
- **Backend (`server/`):** Express.js REST API using per-request user-scoped Supabase clients (`req.supabase`) so PostgreSQL RLS enforces every query, plus JWT verification, role authorization, Helmet CSP, proxy trust, and rate limiting. In production, Express serves `dist/`.
- **Database & Auth (`supabase/migrations/`, `SUPABASE_SETUP.sql`):** Supabase PostgreSQL with 6 tables, non-recursive RLS via `private.is_security_staff()`, atomic audit-logging RPCs, and column-level privileges.

---

## Quick Start (Local Development)

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Supabase
Follow [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) to create a Supabase project and run `SUPABASE_SETUP.sql` (or `supabase/migrations/001`–`004` in order).

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your Supabase credentials:
```bash
cp .env.example .env
```

### 4. Run Development Servers & Tests
```bash
npm run dev    # Vite (:5173) + Express (:3001) concurrently
npm test       # Node.js automated backend security & privacy tests
npm run lint   # ESLint across src/ and server/
npm run build  # Production Vite build into dist/
```

---

## Documentation

- [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) — Supabase setup, migration execution order, and SQL Editor security-role promotion
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) — Tables, non-recursive RLS design, atomic RPCs, and anonymous reporting privacy
- [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) — Express REST API endpoints, validation rules, and responses
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Render Node.js Web Service deployment via `render.yaml`
- [TESTING_AND_ISSUE_LOG.md](./TESTING_AND_ISSUE_LOG.md) — Executed tests, security fixes, and manual Supabase verification steps
