# TravelMate — Group Travel Matcher

TravelMate helps people find compatible travel companions before they book. It matches travellers by destination, overlapping dates, budget, shared interests, group capacity, and travel preferences, then gives group creators the tools to manage requests and coordinate a stay.

## Product highlights

- **Travel matching:** Discover groups with compatible destinations, dates, budgets, and interests.
- **Group management:** Create groups, send join requests, approve or reject travellers, and manage membership with separate seeker and creator roles.
- **Database design:** PostgreSQL schemas model users, trips, interests, groups, requests, memberships, hotel rooms, recommendations, and member expenses with foreign keys and many-to-many relationships.
- **Search optimization:** Destination discovery uses PostgreSQL `pg_trgm`, `tsvector`, and indexed queries. Redis caches repeat destination and match reads.
- **Real-time updates:** The dashboard refreshes with lightweight 15-second polling so request approvals and group changes appear without a full page reload.
- **Concurrency and reliability:** Transactional writes, row-level locks, and idempotency keys protect group membership, request review, and stay-finalization flows.

## Technology

- **Frontend:** React 18, Vite, responsive CSS
- **Backend:** Node.js, Express
- **Database:** PostgreSQL
- **Caching:** Redis
- **Authentication:** JWT and bcrypt

## Architecture

```mermaid
flowchart LR
    client[React Client] --> server[Node.js + Express Server]
    server --> postgres[(PostgreSQL)]
    server --> redis[(Redis Cache)]
```

The server uses PostgreSQL as the source of truth, Redis for short-lived read caching, and transaction/idempotency controls for safe concurrent writes.

## Folder structure

```
TravelMate/
├── backend/
│   ├── src/
│   │   ├── config/          # PostgreSQL pool and Redis cache client
│   │   ├── controllers/     # HTTP request/response orchestration
│   │   ├── database/        # Schema, migrations, and seed runner
│   │   ├── middleware/      # Auth, errors, idempotency, request logging
│   │   ├── routes/           # REST endpoint definitions
│   │   ├── services/        # Business logic and transactional queries
│   │   └── utils/            # Matching and auth helpers
│   └── package.json         # Backend scripts and dependencies
├── frontend/
│   ├── public/               # Static hotel imagery and attribution
│   └── src/
│       ├── assets/css/       # Tokens, layout, component, and responsive styles
│       ├── components/       # Header, hero, dialogs, match cards, form controls
│       ├── context/          # Session and dashboard state
│       ├── hooks/            # Shared async action state
│       ├── pages/            # Auth, trip planner, and journeys views
│       ├── services/         # Browser API client
│       └── utils/            # Formatting and DOM helpers
└── setup.ps1                 # Windows setup helper
```

## Local setup

Prerequisites: Node.js, PostgreSQL, Redis, and a local TravelMate database.

The backend accepts the existing `DATABASE_*` variables and the `POSTGRES_*` aliases. A local configuration can look like this:

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=chatwithpdf
DATABASE_USER=postgres
DATABASE_PASSWORD=
REDIS_URL=redis://localhost:6379
PORT=5000
JWT_SECRET=replace_with_a_long_random_secret
```

Copy `backend/.env.example` to `backend/.env`, then run:

```powershell
cd backend
npm install
npm run db:schema
npm run db:seed
npm run dev
```

Open [http://localhost:5000](http://localhost:5000). The Express server serves the built-in API and the TravelMate frontend. Check [http://localhost:5000/health](http://localhost:5000/health) for a health response.

## Main user flows

1. Create an account and choose at least two interests.
2. Save a seeker trip or create a group with a destination, date range, budget, and group size.
3. Review compatible groups using the match results and send a join request.
4. Group creators approve or reject incoming requests from **My journeys**.
5. Compare mock hotel rooms, recommend an option, finalize the group stay, and review each member’s estimated share.

Hotel recommendations use the supplied demo catalog. Finalizing a stay records the selected room and estimated split; it does not place a real reservation or collect payment.
