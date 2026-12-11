# Vendor2U (V2U) — UMS Campus Marketplace Prototype

Location-based campus marketplace prototype for **Universiti Malaysia Sabah (UMS), Kota Kinabalu**, built from [`sourcedoc/srs/Vendor2U_SRS.md`](./sourcedoc/srs/Vendor2U_SRS.md) (v1.0), [`sourcedoc/srs/Vendor2U_SRS_Update_v1.1.md`](./sourcedoc/srs/Vendor2U_SRS_Update_v1.1.md) (v1.1) and [`sourcedoc/srs/Vendor2U_SRS_Update_v1.2.md`](./sourcedoc/srs/Vendor2U_SRS_Update_v1.2.md) (v1.2).

## Quick Start (For Teammates & Contributors)

1. **Clone the repository**
   ```bash
   git clone https://github.com/Faannnnn/Vendor2U.git
   cd Vendor2U
   ```

2. **Install all dependencies (backend + frontend)**
   ```bash
   npm run install:all
   ```

3. **Run the app locally (2 terminals)**
   - **Terminal 1 — Backend API (`http://localhost:4000`):**
     ```bash
     npm run start:backend
     ```
   - **Terminal 2 — Frontend Web App (`http://localhost:5173`):**
     ```bash
     npm run dev:frontend
     ```

4. **Open in browser:** `http://localhost:5173`

## Production Build
```bash
npm run build
```

## Deploying to Vercel
1. Import the repo in Vercel. Build settings come from `vercel.json`, and the API runs in `sin1` (Singapore).
2. **Persistent data (required for a working demo):** Vercel → Storage → Marketplace → **Upstash for Redis** → create a free database in a Singapore region (`ap-southeast-1`) and connect it to this project. This adds `KV_REST_API_URL` / `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`), which the backend picks up automatically.
3. Optional: set `V2U_SECRET` to a long random string so login tokens are not signed with the default secret.
4. Redeploy. Without Redis the API falls back to `/tmp`, which is not shared between serverless instances and resets on cold starts.

## Implemented SRS Modules (v1.0 + v1.1 + v1.2)
- **FR-AUTH (`backend/server.js`, `frontend/src/components/AuthModal.jsx`)**: Buyer/Seller registration (no SSM required), login/logout, password reset, profile role switch, stateless HMAC tokens, and 1-click demo accounts (`Aisyah Rahman`, `Hamizan (S2-05)`, `V2U Moderator` with `role: "mod"`).
- **FR-ACT (`backend/server.js`, `frontend/src/components/MyActivityView.jsx`)**: Append-only `activities` collection capped at 200 per account, strict per-account read scoping (`GET /api/activities`), and seeded seller/buyer history.
- **FR-MOD (`backend/server.js`, `frontend/src/components/AdminConsole.jsx`)**: `mod`-only navigation & API enforcement (`isModerator`), force-hide/restore, force-remove, bounded suspension (15m–24h), mute/unmute, stale-flag approval with 45m cooldown, and `auditLog`.
- **FR-ITEM (`shared/stallUtils.js`, `backend/server.js`, `frontend/src/components/SellerDashboard.jsx`, `frontend/src/components/ListingDetailModal.jsx`)**: Multi-item stalls (`items[]`), derived stall `stockStatus` & `priceLabel`, seller Item Editor (−/+ stock, add/edit/remove), single-item Passive flow (CR-11), buyer item quantity steppers, and reservation stock decrement/restore.
- **FR-CHAT (`backend/server.js`, `frontend/src/components/InboxView.jsx`, `frontend/src/components/ChatThread.jsx`)**: Participant-only threaded chat (`chats[]`), Inbox tab with unread badges, 2.5s polling with `visibilitychange` pause, quick-reply chips, item context chips, and seller mute guard.
- **FR-MAP & FR-PIN (`shared/stallUtils.js`, `frontend/src/components/CampusMap.jsx`, `frontend/src/components/PinOverflowMenu.jsx`)**: `buildPinStackGroups()` with Peak-Boost priority, `+N` badge and layered shadow (CR-07), single settling camera transaction with `invalidateSize()` and precomputed clearance offset (CR-08), and portalled, available-space scrollable stack selector with drag isolation (CR-10).
- **FR-LAYOUT (`frontend/src/App.jsx`, `frontend/src/components/ListingDetailModal.jsx`, `frontend/src/index.css`)**: Unified mobile gutter contract, horizontal overflow guard, balanced filter pills, and safe-area sheet/nav padding (CR-09).
- **FR-PUB (`frontend/src/components/PinDropMap.jsx`, `frontend/src/data/samplePhotos.js`, `frontend/src/components/SellerDashboard.jsx`, `frontend/src/i18n.js`)**: Interactive pin-drop mini-map with GPS & nearest-landmark resolution, sample photo picker, mode-specific Prefill Demo, Live multi-item builder, and single-item Passive publish flow (CR-11).
- **FR-SYNC (`backend/server.js`, `frontend/src/api.js`, `frontend/src/App.jsx`, `frontend/src/components/SellerDashboard.jsx`)**: Canonical `normalizeListing()` contract (Appendix B.1.7), `GET /api/listings/:id`, extended `PUT /api/listings/:id` whitelist with immutable `mode`, visibility badges in Seller Studio, and immediate post-mutation Discover sync (CR-12).
- **FR-DISC, FR-LIVE, FR-PASS, FR-BOOST, LOC-01**: Interactive UMS campus map, radius filtering (`300m`, `500m`, `1km`), background expiry worker, simulated RM 1–2 peak boost, and English (`EN`) / Bahasa Melayu (`MS`) toggle.
