# CampusFind

A clean, searchable **MERN stack lost-and-found portal** for a college campus. Students can report lost or found belongings, search and filter listings stored in MongoDB, submit ownership claim requests, and mark items as recovered. Includes a demo role-gated **Moderator Claim Inbox** protected by a server-side `ADMIN_ACCESS_KEY`.

---

## Problem Statement

On many campuses, lost-and-found updates are scattered across WhatsApp groups, notice boards, and word of mouth. Students often do not know where to search, whether an item was already found, or how to submit an ownership claim without publicly exposing personal contact information. **CampusFind** centralizes these reports into one searchable directory with private server-side contact storage.

---

## Implemented Features

- **Dashboard (`/`)**
  - Live campus statistics (`Total Reports`, `Open Lost`, `Open Found`, `Recovered Items`) calculated directly from MongoDB via `GET /api/v1/stats`.
  - Tabbed listings (`Recent Items`, `Lost Items`, `Found Items`), Quick Actions, Campus Guidelines, and Recent Activity populated from live database records.
- **Browse, Search & Filter (`/items`)**
  - Backend-powered search (`q` across title, description, and campus location) and filters (`type`, `category`, `status`, `sort`, `page`, `limit`).
  - Quick filter tabs, URL-synced filter state, removable filter chips, Grid/List view toggle, and pagination.
  - Loading, empty, and error-with-retry UI states.
- **Report Lost / Found Item (`/report`)**
  - Required fields: type (`lost` / `found`), title, category, description, campus location (with quick campus location chips), date lost/found (no future dates), reporter name, and reporter email, plus optional `imageUrl`.
  - Live public card preview showing that reporter email is omitted from public listings.
  - Client-side validation for UX + authoritative server-side Mongoose validation.
- **Item Details & Claim Submission (`/items/:id`)**
  - Full public report view (`reporterEmail` never exposed in public API responses).
  - Quick View modal preview and local Watchlist / **Saved Items (`/saved`)** stored in `localStorage`.
  - **I Think This Is Mine** claim form (`claimantName`, `claimantEmail`, proof message) validated and persisted in MongoDB; rejects claims on nonexistent (`404`) or already recovered (`409`) items.
  - **Mark as Recovered** with two-step inline confirmation (`PATCH /api/v1/items/:id/status`).
- **Demo Role-Protected Moderator Claim Inbox (`/moderator`)**
  - Role switcher (`Student` vs `Campus Moderator`) protected by a server-side `ADMIN_ACCESS_KEY` sent in the `x-admin-key` header (never hard-coded in React).
  - View submitted claims with claimant details, update claim status (`pending` / `reviewed` / `resolved`), mark items recovered, reopen reports, or delete spam reports (`DELETE /api/v1/moderator/items/:id`).
- **Demo Dataset Seeder**
  - `npm run seed -- --reset` populates MongoDB with 16+ realistic synthetic campus items and sample claims (no hard-coded frontend arrays).

---

## Tech Stack

- **Frontend:** React 18, Vite 6, React Router DOM 6, Tailwind CSS 3 (JavaScript)
- **Backend:** Node.js, Express.js 4, Mongoose 8, `cors`, `dotenv`, `express-rate-limit`
- **Database:** MongoDB (local MongoDB or MongoDB Atlas)

---

## Architecture Flow

```text
React + Vite UI (http://localhost:5173)
        │  fetch JSON via VITE_API_BASE_URL (+ x-admin-key for moderator)
        ▼
Express.js REST API (http://localhost:5000/api/v1)
        │  validateObjectId, rateLimiter, controllers, toPublicItem DTO
        ▼
MongoDB via Mongoose (items & claims collections)
```

---

## Folder Structure

```text
CampusFind/
├── client/
│   ├── src/
│   │   ├── api/              # campusApi.js fetch client & ApiError
│   │   ├── components/       # AppShell, CategoryArt, CategoryIcon, Filters, ItemCard,
│   │   │                     # QuickViewModal, RoleSwitchModal, StateMessage, StatusBadge
│   │   ├── context/          # PortalContext (role gate, saved watchlist, toasts)
│   │   ├── pages/            # Dashboard, BrowseItems, ReportItem, ItemDetails,
│   │   │                     # SavedItems, ModeratorInbox
│   │   ├── utils/            # constants.js, formatters.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/           # db.js (MongoDB connection & status)
│   │   ├── controllers/      # healthController, statsController, itemController,
│   │   │                     # claimController, moderatorController
│   │   ├── middleware/       # errorHandler, rateLimiter, requireAdminKey, validateObjectId
│   │   ├── models/           # Item.js, Claim.js
│   │   ├── routes/           # healthRoutes, statsRoutes, itemRoutes, moderatorRoutes
│   │   ├── seed/             # seedDemoData.js
│   │   ├── utils/            # apiResponse.js, mappers.js, validators.js
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── screenshots/          # App screenshots
│   └── CODE0_USAGE_LOG.md    # Genuine Code0 activity log
├── .gitignore
└── README.md
```

---

## Prerequisites & Local Setup

1. **Install Node.js LTS** (v18+) and **MongoDB** (local MongoDB Server on `127.0.0.1:27017` or MongoDB Atlas).
2. **Clone and install dependencies:**
   ```powershell
   git clone https://github.com/AYUSH2027-stack/CampusFind.git
   cd CampusFind

   cd server
   npm install

   cd ..\client
   npm install
   ```
3. **Configure environment variables:**
   - Create `server/.env` from `server/.env.example`:
     ```env
     PORT=5000
     MONGODB_URI=mongodb://127.0.0.1:27017/campusfind
     CLIENT_ORIGIN=http://localhost:5173
     ADMIN_ACCESS_KEY=replace-with-a-long-random-local-demo-secret
     ```
   - Create `client/.env` from `client/.env.example`:
     ```env
     VITE_API_BASE_URL=http://localhost:5000/api/v1
     ```
4. **Seed synthetic demo data (optional, recommended for demo):**
   ```powershell
   cd server
   npm run seed -- --reset
   ```
5. **Run backend and frontend in separate terminals:**
   - Terminal 1 (`server/`): `npm run dev` → runs on `http://localhost:5000`
   - Terminal 2 (`client/`): `npm run dev` → runs on `http://localhost:5173`
6. **Verify health endpoint:** open `http://localhost:5000/api/v1/health`.
7. **Production frontend build:**
   ```powershell
   cd client
   npm run build
   ```

---

## REST API Summary (`/api/v1`)

| Method | Endpoint | Purpose | Auth / Notes |
|---|---|---|---|
| `GET` | `/api/v1/health` | API and MongoDB connection status | Public (`200` / `503`) |
| `GET` | `/api/v1/stats` | Live counts (`totalReports`, `openLost`, `openFound`, `recovered`) | Public |
| `GET` | `/api/v1/items` | List items with `q`, `type`, `category`, `status`, `sort`, `page`, `limit` | Public (`reporterEmail` excluded) |
| `GET` | `/api/v1/items/:id` | Get single item public details | Public (`400` invalid ID, `404` missing) |
| `POST` | `/api/v1/items` | Submit lost or found report | Public, rate-limited (`201` / `400`) |
| `PATCH` | `/api/v1/items/:id/status` | Update status (`open` / `recovered`) | Demo open (`409` if unchanged) |
| `POST` | `/api/v1/items/:id/claims` | Submit ownership claim for open item | Public, rate-limited (`409` if recovered) |
| `GET` | `/api/v1/moderator/verify` | Verify moderator access key | Requires `x-admin-key` (`401` / `503`) |
| `GET` | `/api/v1/moderator/claims` | List submitted claims with claimant details | Requires `x-admin-key` |
| `PATCH` | `/api/v1/moderator/claims/:claimId` | Update claim status (`pending` / `reviewed` / `resolved`) | Requires `x-admin-key` |
| `DELETE` | `/api/v1/moderator/items/:id` | Delete item report and related claims | Requires `x-admin-key` |

---

## Screenshots

### Dashboard
![CampusFind Dashboard](docs/screenshots/dashbaord.jpeg)

### Browse Items & Filters
![CampusFind Browse Items](docs/screenshots/browse%20items.jpeg)

### Report Lost / Found Item
![CampusFind Report Item Form](docs/screenshots/report%20form.jpeg)

---

## Testing Performed & Results

- **Backend API & Privacy Verification (PowerShell `Invoke-RestMethod` against live MongoDB):**
  - `GET /api/v1/health` → `200` (`status: ok`, `database: connected`).
  - `GET /api/v1/stats` → `200` (started at `0`, updated to `totalReports: 1, recovered: 1` after test actions).
  - `GET /api/v1/items/not-a-valid-id` → `400` (`Invalid id format`).
  - `POST /api/v1/items` with `{"title":"Hi"}` → `400` (`Validation failed` with per-field errors).
  - `POST /api/v1/items` with valid payload → `201` (`reporterEmail` confirmed absent from response).
  - `POST /api/v1/items/:id/claims` on open item → `201`; on recovered item → `409` (`Cannot submit a claim for an item that is already recovered`).
  - `PATCH /api/v1/items/:id/status` to `recovered` → `200`.
- **Database Seeding (`node server/src/seed/seedDemoData.js --reset`):**
  - Connected to MongoDB (`campusfind`), cleared test records, and seeded `18` synthetic items and `6` sample claims.
- **Frontend Production Build (`npm --prefix client run build`):**
  - `vite build` transformed `50` modules cleanly with zero errors (`dist/` built in `2.67s`).

---

## Known Limitations

- No full student registration/login or verified institutional identity (by assessment scope).
- Public `Mark as Recovered` status updates are open in demo mode and not ownership-locked.
- No email or SMS notifications; submitted claim requests are persisted in MongoDB only.
- No binary image upload/storage service; only an optional `http://`/`https://` image URL is accepted (with SVG category artwork fallback).
- Ownership verification must be performed by a human/moderator before item handover.
- The Moderator Inbox uses a shared `ADMIN_ACCESS_KEY` demo gate, not production RBAC/authentication.

---

## Code0 Development Experience

Full prompts, diffs, and independent verifications are recorded in [docs/CODE0_USAGE_LOG.md](docs/CODE0_USAGE_LOG.md).

| Activity | How Code0 helped | What I independently verified | Outcome |
|---|---|---|---|
| **1. Project structure review** | Mapped `client/` and `server/` entry points, CORS/JSON setup, and phased scaffold layout (read-only). | Opened entry files and verified `GET /api/v1/health` returned `200 OK` after DB setup. | Confirmed clean separation before Phase 2. |
| **2. Schema & privacy review** | Audited `Item.js`, `Claim.js`, and `mappers.js`; applied `toJSON` transforms to delete `reporterEmail` and `claimantEmail`. | Rejected Code0's index-removal claim (`status` is 3rd key, not left-prefix) and tested `POST /items` (`400` & `201` with no email leak). | Belt-and-suspenders privacy protection verified. |
| **3. REST API & error handling review** | Audited routes/controllers; flagged potential `500` on validation errors and `validateObjectId` checks. | Inspected `errorHandler.js` & `validateObjectId.js` and ran PowerShell tests (`400`, `201`, `200`, `409`). | Confirmed middleware already handles errors cleanly; avoided duplicate code. |
| **4. Maintainability review** | Highlighted client/server validation overlap, route versioning check (`healthRoutes.js`), and duplicate claims. | Verified `app.js` already mounts `healthRoutes` at `/api/v1/health` and ran `vite build` (`50` modules passed). | Kept stable dual validation and demo behaviour intact. |
