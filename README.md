# AlgoPulse — Personal DSA Tracker & Coding Progress Dashboard

A full-stack personal Data Structures & Algorithms command center built with **React + Vite**, **Tailwind CSS**, **Framer Motion**, **Recharts**, **Lucide React**, **Node.js + Express**, **MongoDB + Mongoose**, and **JWT Authentication**.

## Visual Themes

Switch instantaneously between two distinct built-in themes (via the top-bar button, **Settings**, or pressing **`T`**):

- **Midnight Glass (Dark — Default):** Deep navy canvas, subtle purple/cyan/blue ambient gradients, frosted glassmorphism cards, electric accents.
- **Neo-Brutalist Lime (Light):** Warm cream paper background, crisp thick black borders, hard offset drop shadows, bold ink typography, electric lime-yellow accents.

## Features

- **Main Dashboard:** 8 real-time stat cards (Total/Easy/Medium/Hard Solved, Attempted, Current Streak, Longest Streak, Solved This Week), GitHub-style 26-week activity heatmap, difficulty donut chart, weekly/monthly progress toggle, topic breakdown, last 14 days activity chart, Revise Today, and Recent Problems.
- **Problem Tracker (Full CRUD):** Track name, external link (auto-detects LeetCode, GeeksforGeeks, Codeforces, Code360, HackerRank), platform, topic, subtopic, difficulty, status, date solved, time taken, attempts, solution approach, personal notes, observations, revision toggle, and bookmark tags. Search, multi-filter, sort, inline mark-solved/difficulty edit, delete confirmation, detail drawer, and CSV export.
- **22 DSA Topics Tracker:** Dedicated progress cards for all 22 core topics showing total added, solved, remaining, completion %, and Easy/Medium/Hard distribution. Click any topic to open its filtered problem list.
- **Daily Goals & Consistency:** Configurable daily and weekly targets, live motivational banner, customizable daily checklist (defaults to the 5 core DSA habits), and 28-day consistency strip.
- **Smart Spaced-Repetition Revision:** Automatic revision scheduling (`1 → 3 → 7 → 15 → 30` days), dedicated **Revise Today** queue, overdue alerts, upcoming list, reschedule modal, and revision history.
- **Bookmarks:** Filterable collection organized by `Must Do`, `Interview Important`, `Difficult`, `Conceptual`, and `Revision Priority`.
- **Monthly Calendar View:** Month navigation showing solved counts, missed days, goal completions, and scheduled revisions per date with a daily detail panel.
- **Analytics & Insights:** Cumulative growth curve, average problems/day, weekly consistency %, average solve time, revision completion rate, strongest vs. weakest/slowest topics, platform breakdown, and difficulty mix.
- **Settings & Persistence:** Profile & default targets, theme preference synced to MongoDB, CSV export, full JSON backup & restore, and keyboard shortcuts.
- **Keyboard Shortcuts:** `Ctrl+K` (search), `N` (quick add), `T` (toggle theme), `G` then `D/P/T/R/A/C/B` (navigate), `Esc` (close modal).

## Project Structure

```text
dsatracker/
├── package.json              # Root scripts (dev, build, start)
├── client/                   # React + Vite + Tailwind + Framer Motion + Recharts
│   ├── src/api/              # REST API client with JWT auth
│   ├── src/components/       # Reusable UI primitives, layout, heatmap, problem modal/drawer
│   ├── src/constants/        # 22 DSA topics, platforms, intervals, shortcuts
│   ├── src/context/          # Theme, Toast, and Auth providers
│   └── src/pages/            # All 9 application pages + Auth page
└── server/                   # Express + Mongoose + JWT API
    ├── src/config/db.js      # Strict local MongoDB connection
    ├── src/middleware/       # JWT auth guard & centralized error handler
    ├── src/models/           # User, Problem, DailyActivity, Revision, DailyGoal
    ├── src/routes/           # auth, problems, topics, goals, revisions, analytics, backup
    └── src/utils/            # DailyActivity recalculation & streak engine
```

## Getting Started

### Prerequisites

- Node.js 18+
- Local MongoDB running on `mongodb://127.0.0.1:27017`

### 1. Environment Variables

Create `server/.env` (see `server/.env.example`):

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/dsatracker
JWT_SECRET=your-long-random-secret
CLIENT_URL=http://localhost:5173
```

*(A local `server/.env` is already generated for immediate development.)*

### 2. Install Dependencies

```bash
npm install
npm run install:all
```

### 3. Run in Development

Start both the Express API (`http://localhost:5000`) and Vite frontend (`http://localhost:5173`):

```bash
npm run dev
```

Or run them separately:

```bash
npm run dev:server
npm run dev:client
```

### 4. Production Build

```bash
npm run build
```

Serve `client/dist` via any static host (Vercel, Netlify, Nginx) with `VITE_API_URL` pointing to your deployed Express backend, and run the server with `npm start` against your MongoDB instance.

## Data Integrity

There are **zero hardcoded or dummy statistics** anywhere in AlgoPulse. Every KPI card, chart, heatmap square, streak count, calendar cell, and topic weakness insight is calculated directly from your MongoDB documents.
