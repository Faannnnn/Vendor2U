# Vendor2U (V2U) — UMS Campus Marketplace Prototype

Location-based campus marketplace prototype for **Universiti Malaysia Sabah (UMS), Kota Kinabalu**, built directly from [`sourcedoc/srs/Vendor2U_SRS.md`](./sourcedoc/srs/Vendor2U_SRS.md).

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

## Contributing Improvements
1. Create a feature branch: `git checkout -b feat/your-feature-name`
2. Make your changes and test locally (`npm run build` + test both servers).
3. Commit and push: `git push -u origin feat/your-feature-name`
4. Open a Pull Request on GitHub!

## Implemented SRS Modules
- **FR-AUTH (`backend/server.js`, `frontend/src/components/AuthModal.jsx`)**: Buyer/Seller registration (no SSM required), login/logout, password reset, profile role switch, and 1-click demo accounts (including `Hamizan (S2-05)`).
- **FR-DISC (`frontend/src/components/CampusMap.jsx`, `frontend/src/App.jsx`)**: Interactive Leaflet UMS campus map, Live vs. Passive pins, keyword search, category filter, and Haversine nearby-radius filtering (`300m`, `500m`, `1km`).
- **FR-LIVE & FR-STOCK (`frontend/src/components/SellerDashboard.jsx`, `frontend/src/components/ListingCard.jsx`)**: Seller check-in with operating duration, 1-tap stock status updates (`Available` / `Low Stock` / `Sold Out`), live pin relocation, last-updated timestamps, stale warning (`>45m`), and automatic background expiry worker (`CON-TECH-02`).
- **FR-PASS**: Persistent listings for second-hand goods and handmade items with UMS campus meetup points.
- **FR-COMM & FR-PRE (`frontend/src/components/ListingDetailModal.jsx`, `frontend/src/components/MyActivityView.jsx`)**: Seller WhatsApp/call links, structured Direct Enquiries, and Pre-Order reservations with campus pickup slots.
- **FR-BOOST**: Optional simulated RM 1 (1h) / RM 2 (3h) Peak-Hour Pin Boost with golden map/feed priority.
- **FR-MOD & FR-NOTIF (`frontend/src/components/AdminConsole.jsx`)**: Listing reporting, Moderator review/removal console, 8-listing seller limit, and stock/expiry alerts.
- **LOC-01**: English (`EN`) and Bahasa Melayu (`MS`) language toggle.
