# Vendor2U (V2U) — UMS Campus Marketplace Prototype

Location-based campus marketplace prototype for **Universiti Malaysia Sabah (UMS), Kota Kinabalu**, built from [`sourcedoc/srs/Vendor2U_SRS.md`](./sourcedoc/srs/Vendor2U_SRS.md) (v1.0) and [`sourcedoc/srs/Vendor2U_SRS_Update_v1.1.md`](./sourcedoc/srs/Vendor2U_SRS_Update_v1.1.md) (v1.1).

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

## Implemented SRS Modules (v1.0 + v1.1)
- **FR-AUTH (`backend/server.js`, `frontend/src/components/AuthModal.jsx`)**: Buyer/Seller registration (no SSM required), login/logout, password reset, profile role switch, stateless HMAC tokens, and 1-click demo accounts (`Aisyah Rahman`, `Hamizan (S2-05)`, `V2U Moderator` with `role: "mod"`).
- **FR-ACT (`backend/server.js`, `frontend/src/components/MyActivityView.jsx`)**: Append-only `activities` collection capped at 200 per account, strict per-account read scoping (`GET /api/activities`), and seeded seller/buyer history.
- **FR-MOD (`backend/server.js`, `frontend/src/components/AdminConsole.jsx`)**: `mod`-only navigation & API enforcement (`isModerator`), force-hide/restore, force-remove, bounded suspension (15m–24h), mute/unmute, stale-flag approval with 45m cooldown, and `auditLog`.
- **FR-ITEM (`shared/stallUtils.js`, `backend/server.js`, `frontend/src/components/SellerDashboard.jsx`, `frontend/src/components/ListingDetailModal.jsx`)**: Multi-item stalls (`items[]`), derived stall `stockStatus` & `priceLabel`, seller Item Editor (−/+ stock, add/edit/remove), buyer item quantity steppers, and reservation stock decrement/restore.
- **FR-CHAT (`backend/server.js`, `frontend/src/components/InboxView.jsx`, `frontend/src/components/ChatThread.jsx`)**: Participant-only threaded chat (`chats[]`), Inbox tab with unread badges, 2.5s polling with `visibilitychange` pause, quick-reply chips, item context chips, and seller mute guard.
- **FR-MAP & FR-PIN (`frontend/src/components/CampusMap.jsx`, `frontend/src/components/PinOverflowMenu.jsx`)**: Listing-to-map scroll & `flyTo` focus with occlusion offset, blur-free docked stall sheet (bottom sheet on mobile, side panel on desktop), and `PIN_PROXIMITY_PX = 5` overlapping-pin selector with co-located Anjung Siswa stalls.
- **FR-DISC, FR-LIVE, FR-PASS, FR-BOOST, LOC-01**: Interactive UMS campus map, radius filtering (`300m`, `500m`, `1km`), background expiry worker, simulated RM 1–2 peak boost, and English (`EN`) / Bahasa Melayu (`MS`) toggle.
