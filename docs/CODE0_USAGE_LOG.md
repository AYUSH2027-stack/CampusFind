# CampusFind — Code0 Usage Log

Record of genuine Code0 (`frigga.code0`) activities performed during development, including independent verification and actual outcomes.

---

### Code0 Activity 1 — Project Structure & Scaffold Review

- **Date/time:** 2026-12-23 ~8:45 PM IST
- **Goal:** Review the initial MERN + Vite + Tailwind CSS project structure and confirm frontend/backend separation before writing Phase 2 backend code.
- **Prompt used:** Inspect the CampusFind repository. Explain its current frontend and backend structure. Do not modify any files.
- **Code0 assistance:**
  - Mapped the `client/` (React 18.3.1, Vite 6, Tailwind CSS 3.4.17, `react-router-dom`) and `server/` (Express, Mongoose, `cors`, `dotenv`, `express-rate-limit`) architecture.
  - Identified entry points (`client/src/main.jsx`, `client/src/App.jsx`, `server/src/server.js`, `server/src/app.js`), CORS/100kb JSON middleware, and the starter `GET /api/v1/health` route.
  - Confirmed empty scaffold folders (`.gitkeep`) and that MongoDB connection and CRUD routes were not implemented yet.
- **Files affected/inspected:** `README.md`, `client/package.json`, `client/vite.config.js`, `client/src/main.jsx`, `client/src/App.jsx`, `server/package.json`, `server/src/server.js`, `server/src/app.js`, `docs/` (no files modified).
- **My independent verification:**
  - Inspected `server/src/app.js`, `server/src/server.js`, `client/src/main.jsx`, and `client/src/App.jsx` manually to confirm ports (`5000` backend, `5173` frontend) and `CLIENT_ORIGIN` CORS settings.
  - Installed dependencies and verified `GET http://localhost:5000/api/v1/health` returned `200 OK` (`database: "connected"` after Phase 2 DB setup).
- **Outcome:** Structure confirmed clean and separated for Phase 2 implementation.
- **Evidence:** Code0 read-only structure breakdown and `GET /api/v1/health` response.

---

### Code0 Activity 2 — Mongoose Schemas, Validation & Privacy Review

- **Date/time:** 2026-12-23 ~9:30 PM IST
- **Goal:** Audit Mongoose `Item` and `Claim` schemas, field validations, indexes, and public DTO privacy guarantees.
- **Prompt used:** Review the Mongoose Item and Claim schemas (`server/src/models/Item.js`, `server/src/models/Claim.js`) and public response mappers (`server/src/utils/mappers.js`) for CampusFind. Check required fields, enums, maximum lengths, date/email/URL validation, timestamps, references, and indexes. Check that sensitive contact fields (`reporterEmail`, `claimantEmail`) are not unintentionally returned by public item APIs. Identify concrete problems and propose the smallest safe changes. Do not modify files yet; explain each proposed change first.
- **Code0 assistance:**
  - Confirmed `select: false` on both email fields and explicit allowlist mappers (`toPublicItem`, `toPublicClaimAck`) exclude private contact fields from public responses.
  - Proposed: (1) removing `{ status: 1, createdAt: -1 }` index in `Item.js` as a redundant left-prefix, (2) adding schema-level `toJSON` transforms to delete `reporterEmail` and `claimantEmail`, and (3) optionally adding a unique `{ item, claimantEmail }` index in `Claim.js`.
  - Applied only the `toJSON` transforms in `server/src/models/Item.js` (+3 lines) and `server/src/models/Claim.js` (+3 lines) after review.
- **Files affected/inspected:** `server/src/models/Item.js` (modified), `server/src/models/Claim.js` (modified), `server/src/utils/mappers.js` (inspected).
- **My independent verification:**
  - Checked `Item.js` indexes and rejected Change 1 because `status` is the 3rd key in `{ type: 1, category: 1, status: 1, createdAt: -1 }`, not a left-prefix. Also skipped the unique claim index so re-claims/corrections remain allowed in demo scope.
  - Reviewed the applied `toJSON` diffs in `Item.js` and `Claim.js`.
  - Ran `Invoke-RestMethod` against `POST /api/v1/items` with invalid payload `{"title":"Hi"}` (`400 Validation failed`) and a valid Found item (`201`, confirming `reporterEmail` was absent from `data`), plus `POST /api/v1/items/:id/claims` (`201`).
- **Outcome:** Defense-in-depth `toJSON` transforms applied cleanly; incorrect index-removal suggestion caught and rejected; schema validation and email privacy verified working against live MongoDB.
- **Evidence:** `Item.js` and `Claim.js` `+3/-0` diffs; PowerShell `Invoke-RestMethod` `400` and `201` outputs.

---

### Code0 Activity 3 — REST API & Error Handling Review

- **Date/time:** 2026-12-23 ~9:32 PM IST
- **Goal:** Audit Express routes, controllers, HTTP status codes (`200/201/400/404/409/500`), ObjectId checks, and central error handling.
- **Prompt used:** Review the CampusFind Express API routes, controllers, and middleware (`server/src/routes/`, `server/src/controllers/`, `server/src/middleware/`, `server/src/app.js`). Check HTTP methods/status codes (`200`, `201`, `400`, `404`, `409`, `500`), ObjectId validation, missing-record handling, request validation, response consistency, and central error handling. Focus on `GET /api/v1/items`, `GET /api/v1/items/:id`, `POST /api/v1/items`, `POST /api/v1/items/:id/claims`, `PATCH /api/v1/items/:id/status`, and `GET /api/v1/stats`. Report any issues with file paths and suggest minimal corrections without editing files yet.
- **Code0 assistance:**
  - Confirmed route structure and public response privacy, and flagged potential missing upfront body validation (claiming `Item.create` would throw `500`), potential `validateObjectId` gaps, and generic 404 wording.
- **Files affected/inspected:** `server/src/app.js`, `server/src/routes/*`, `server/src/controllers/*`, `server/src/middleware/*` (no files modified).
- **My independent verification:**
  - Inspected `server/src/middleware/errorHandler.js` and `server/src/middleware/validateObjectId.js` directly and verified `ValidationError` and invalid `ObjectId` already map to `400`, not `500`.
  - Tested live endpoints via PowerShell `Invoke-RestMethod`: `GET /api/v1/health` (`200`, `database=connected`), `GET /api/v1/items/not-a-valid-id` (`400 Invalid id format`), `POST /api/v1/items` invalid payload (`400 Validation failed`), `PATCH /api/v1/items/:id/status` (`200`), `POST /api/v1/items/:id/claims` on recovered item (`409 Conflict`), and `GET /api/v1/stats` (`totalReports=1, recovered=1`).
- **Outcome:** Rejected unnecessary duplicate validation because live testing proved existing middleware handles `400`, `404`, `409`, `200`, and `201` consistently without leaking stack traces.
- **Evidence:** PowerShell `Invoke-RestMethod` test outputs for `health`, `stats`, `400`, `201`, `200`, and `409`.

---

### Code0 Activity 4 — Focused Maintainability / Refactor Review

- **Date/time:** 2026-12-23 ~11:37 PM IST
- **Goal:** Review both `client/src/` and `server/src/` for maintainability improvements without altering working behaviour.
- **Prompt used:** Review the CampusFind `client/src/` and `server/src/` code for up to three focused maintainability improvements (such as duplicated validation, unclear naming, or missing edge-case handling). Do not change working behaviour and do not edit files yet. Explain the risk and verification steps for each suggestion.
- **Code0 assistance:**
  - Flagged three areas: (1) validation logic duplication between React (`ReportItem.jsx`, `ItemDetails.jsx`) and Mongoose schemas (`Item.js`, `Claim.js`), (2) perceived route versioning inconsistency (`healthRoutes.js` defining `/` vs `/api/v1/`), and (3) lack of duplicate-claim prevention per claimant email on the same item.
- **Files affected/inspected:** `client/src/pages/ReportItem.jsx`, `client/src/pages/ItemDetails.jsx`, `client/src/api/campusApi.js`, `server/src/app.js`, `server/src/routes/healthRoutes.js`, `server/src/routes/statsRoutes.js`, `server/src/controllers/claimController.js`, `server/src/models/Claim.js` (no files modified).
- **My independent verification:**
  - Verified `server/src/app.js` line 20 mounts `healthRoutes` at `app.use('/api/v1/health', healthRoutes)`, confirming `/api/v1/health` is already consistently versioned alongside `/api/v1/stats`, `/api/v1/items`, and `/api/v1/moderator`.
  - Confirmed dual client/server validation is intentional (client-side for instant form UX, server-side Mongoose validation as authoritative enforcement) and kept multiple claims allowed in demo scope with `writeActionLimiter` spam protection.
  - Verified frontend production build passes (`npm --prefix client run build` → 50 modules built in 2.67s).
- **Outcome:** Documented observations and kept existing stable behaviour intact ahead of final submission.
- **Evidence:** Inspected `server/src/app.js`, verified `npm --prefix client run build` output (`dist/` built cleanly).
