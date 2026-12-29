<p align="center">
  <img src="docs/images/hero.svg" alt="dbi-eng-mastery" width="100%">
</p>

<p align="center"><img alt=".NET" src="https://img.shields.io/badge/.NET-512BD4?style=for-the-badge&logo=dotnet&logoColor=white"> <img alt="React" src="https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=white"> <img alt="SQLite · SQL Server" src="https://img.shields.io/badge/SQLite%20·%20SQL%20Server-0B1F4B?style=for-the-badge"> <img alt="Docker · systemd" src="https://img.shields.io/badge/Docker%20·%20systemd-2496ED?style=for-the-badge&logo=docker&logoColor=white"></p>

---

# EngMastery

**A self-hosted English learning studio for Vietnamese-speaking engineers: spaced repetition, technical vocabulary, speaking and writing practice — with AI only when you ask for it.**

EngMastery combines a true SM-2 review engine with beginner lessons, sentence drills, shadowing, typing, TOEIC practice, and optional Gemini-powered polishing. It runs as a single self-hosted web app with SQLite or SQL Server, works offline for core study, and keeps your data on your own machine.

## What's inside

### Guided learning path

- **Daily session** — Up to two due warm-up sentences plus one new lesson, with 12 curated foundation lessons and 36 practical sentences.
- **Step-by-step practice** — Vietnamese explanations, meaning choices, cloze, word ordering, independent recall, and optional speaking.
- **No-pressure feedback** — Hints and retries; independent recall counts only on the first attempt without hints.
- **My Own Sentences** — Translate a personal thought, practise it through the guided flow, and save it into the sentence-drill schedule.
- Progress is stored per lesson on the server and reschedules itself: 1/3/7/14 days for successful repeats, next day after a weak independent recall.

### Vocabulary, listening and speaking

- **SRS Review** — SM-2 scheduling with Again/Hard/Good/Easy, flip-card 3D and cloze modes, keyboard shortcuts, and text-to-speech.
- **Typing Practice** — Normalized comparison with Levenshtein similarity, accepted paraphrases, mistake tracking, and daily attempt budgets that adapt to your reflex level.
- **Sentence Drills** — Vietnamese-to-English translation with offline token and similarity grading.
- **Shadowing Studio** — Native TTS at 1.0× and 0.8×, microphone recording, speech recognition, and word-by-word colour feedback.

### TOEIC and the rest of the toolbox

- **TOEIC Practice** — 125 original questions covering Parts 1–7, 10 short reading sets, 34 dictation sentences, Vietnamese explanations and translations, and per-part progress saved in the browser.
- **AI Polish and Translator** — On-demand grammar correction, naturalness score, casual/professional variants, and rough Vietnamese-to-English translation with vocabulary breakdown; translated phrases can be saved straight to the SRS deck.
- **Dashboard and heatmap** — Streak, due counts, mastered cards, seven-day forecast, study heatmap, and leech table.
- **Card Manager** — CRUD, search/filter, JSON export/import (import adds missing items without overwriting existing records).

## Quick start

Backend (.NET):

```powershell
dotnet run --project backend/EngMastery.Api
# http://localhost:8090 · Swagger at /swagger
```

Frontend (Node 22.6+):

```powershell
cd frontend
npm install
npm run dev
# http://localhost:5173
```

SQLite is created, migrated, and seeded automatically. The app ships with foundation lessons, 64 vocabulary cards across Software & Dev, Industrial & Automation, Meetings & Standup, 18 sentence drills, and the TOEIC question bank.

## Docker deployment

```bash
docker compose up -d --build
# Web UI (nginx):  http://home-server:8091
# API direct:      http://home-server:8090
# Data:            ./data/engmastery.db
```

For SQL Server, use the optional `mssql` service in `docker-compose.yml` and configure the provider and connection string.

## Configuration

Settings live in `backend/EngMastery.Api/appsettings.json` or environment variables:

| Key | Default | Purpose |
| --- | --- | --- |
| `Database:Provider` | `auto` | `sqlite`, `sqlserver`, or `auto` (uses SQL Server when configured) |
| `ConnectionStrings:Sqlite` | `Data Source=engmastery.db` | SQLite file path |
| `ConnectionStrings:SqlServer` | empty | SQL Server connection string |
| `Urls` | `http://*:8090` | API listening address |
| `Auth:Password` / `Auth:PasswordHash` | empty | Access-gate password or PBKDF2 hash |
| `Auth:SessionDays` | `7` | Days before a device asks for the password again |
| `Cors:AllowedOrigins` | `[]` | Extra cross-origin origins; empty means same-origin only |

### Access gate

Every page and `/api/*` route requires sign-in when a password is configured. A device stays signed in for `Auth:SessionDays`; changing the password invalidates existing sessions.

```powershell
# Plain-text password (environment variable)
$env:Auth__Password = "a-long-random-passphrase"

# Or a PBKDF2 hash (recommended)
dotnet run --project backend/EngMastery.Api -- --hash-password "a-long-random-passphrase"
# Copy the printed Auth__PasswordHash=... value
```

If no password is configured, EngMastery refuses to start in Production. Failed logins are rate-limited per IP, and session cookies are invalidated when the password changes.

### AI settings

Add your Gemini API key in **Settings** inside the app. The model list is loaded live from `GET /api/ai/models`; without a key, a built-in default list is shown. AI calls happen only when you press the AI buttons — lessons, reviews, drills, typing, shadowing, and TOEIC practice do not use AI.

## Deployment scripts

`deploy/` contains a systemd service unit and a PowerShell deploy script for a Linux server that publishes a self-contained `linux-x64` build, preserves `engmastery.db`, and restarts the service. The first deploy generates an access password and stores it in `auth.env` outside the application folder.

## Verification

```powershell
dotnet build backend/EngMastery.Api
node scripts/verify-learning-api.mjs
cd frontend
npm test
npm run lint
npm run build
```

The API integration script creates isolated temporary SQLite databases on port `8190` and never opens the real learner database.

---

<p align="center"><img src="docs/images/dbi-logo.png" alt="DBI" height="36"> <strong>DBI</strong> · <a href="https://dbivn.com">dbivn.com</a></p>
