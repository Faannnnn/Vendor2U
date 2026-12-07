import express from 'express';
import cors from 'cors';
import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { createInitialData, UMS_LANDMARKS } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.VERCEL ? path.join(os.tmpdir(), 'vendor2u-data') : path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

// Stateless HMAC-signed token helpers (works across Vercel serverless instances)
const TOKEN_SECRET = process.env.V2U_SECRET || 'v2u-ums-pilot-secret-2026';

function signToken(user) {
  const payload = Buffer.from(
    JSON.stringify({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      whatsapp: user.whatsapp,
      handle: user.handle,
      faculty: user.faculty,
      iat: Date.now()
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  if (sig !== expected) return null;
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'));
  } catch {
    return null;
  }
}

function loadStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialData();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
  try {
    return JSON.parse(fs.readFileSync(STORE_PATH, 'utf-8'));
  } catch {
    const initial = createInitialData();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
}

let db = loadStore();

function saveStore() {
  fs.writeFileSync(STORE_PATH, JSON.stringify(db, null, 2));
}

// Haversine distance in meters (FR-DISC-05)
function haversineMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function sanitizeUser(user) {
  if (!user) return null;
  const { password, ...rest } = user;
  return rest;
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }
  let user = db.users.find((u) => u.id === decoded.id);
  if (!user) {
    // Rehydrate user in stateless serverless environments
    user = { ...decoded, password: '' };
    db.users.push(user);
  }
  req.user = user;
  req.token = token;
  next();
}

function optionalAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const decoded = verifyToken(token);
  if (decoded) {
    req.user = db.users.find((u) => u.id === decoded.id) || decoded;
  }
  next();
}

// Background Expiry Worker (CON-TECH-02, FR-LIVE-06, FR-BOOST-03, FR-NOTIF-02)
function runExpiryWorker() {
  const now = Date.now();
  let changed = false;

  for (const listing of db.listings) {
    if (listing.status === 'Active' || listing.status === 'Reserved') {
      if (listing.expiresAt && new Date(listing.expiresAt).getTime() <= now) {
        listing.status = 'Expired';
        changed = true;
      } else if (
        listing.mode === 'live' &&
        listing.expiresAt &&
        !listing.expiryWarned &&
        new Date(listing.expiresAt).getTime() - now <= 15 * 60 * 1000
      ) {
        listing.expiryWarned = true;
        db.notifications.unshift({
          id: `notif-${crypto.randomUUID().slice(0, 8)}`,
          userId: listing.sellerId,
          title: 'Live Pin Expiring Soon',
          message: `Your live listing "${listing.title}" expires in under 15 minutes.`,
          read: false,
          createdAt: new Date().toISOString()
        });
        changed = true;
      }
    }

    if (listing.boostedUntil && new Date(listing.boostedUntil).getTime() <= now) {
      listing.boostedUntil = null;
      listing.boostTier = null;
      changed = true;
    }
  }

  if (changed) saveStore();
}

runExpiryWorker();
if (!process.env.VERCEL) {
  setInterval(runExpiryWorker, 15000);
}

// Health & Landmarks
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'Vendor2U API', timestamp: new Date().toISOString() });
});

app.get('/api/landmarks', (_req, res) => {
  res.json({ landmarks: UMS_LANDMARKS });
});

// Auth endpoints (FR-AUTH-01..05)
app.get('/api/auth/demo-accounts', (_req, res) => {
  res.json({ accounts: db.users.map(sanitizeUser) });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, role, phone, handle, faculty } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }
  const normalizedRole = role === 'seller' ? 'seller' : 'buyer';
  if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }
  const cleanPhone = (phone || '+60120000000').trim();
  const newUser = {
    id: `u-${crypto.randomUUID().slice(0, 8)}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    role: normalizedRole,
    phone: cleanPhone,
    whatsapp: cleanPhone.replace(/[^0-9]/g, ''),
    handle: handle?.trim() || `@${name.trim().toLowerCase().replace(/\s+/g, '_')}`,
    faculty: faculty?.trim() || 'UMS Campus',
    createdAt: new Date().toISOString()
  };
  db.users.push(newUser);
  saveStore();

  const token = signToken(newUser);
  res.status(201).json({ token, user: sanitizeUser(newUser) });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(
    (u) => u.email.toLowerCase() === (email || '').toLowerCase() && u.password === password
  );
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  const token = signToken(user);
  res.json({ token, user: sanitizeUser(user) });
});

app.post('/api/auth/demo-login', (req, res) => {
  const { userId } = req.body;
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'Demo user not found.' });
  }
  const token = signToken(user);
  res.json({ token, user: sanitizeUser(user) });
});

app.post('/api/auth/logout', authMiddleware, (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/auth/me', authMiddleware, (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

app.patch('/api/auth/profile', authMiddleware, (req, res) => {
  const { name, phone, handle, faculty, role } = req.body;
  if (name) req.user.name = name.trim();
  if (phone) {
    req.user.phone = phone.trim();
    req.user.whatsapp = phone.replace(/[^0-9]/g, '');
  }
  if (handle) req.user.handle = handle.trim();
  if (faculty) req.user.faculty = faculty.trim();
  if (role && ['buyer', 'seller'].includes(role) && req.user.role !== 'admin') {
    req.user.role = role;
  }
  // Propagate seller display info to their active listings
  for (const l of db.listings) {
    if (l.sellerId === req.user.id) {
      l.sellerName = req.user.name;
      l.sellerPhone = req.user.phone;
      l.sellerWhatsapp = req.user.whatsapp;
      l.sellerHandle = req.user.handle;
    }
  }
  saveStore();
  res.json({ user: sanitizeUser(req.user) });
});

app.post('/api/auth/reset-password', (req, res) => {
  const { email, newPassword } = req.body;
  const user = db.users.find((u) => u.email.toLowerCase() === (email || '').toLowerCase());
  if (!user) {
    return res.status(404).json({ error: 'No account found with that email.' });
  }
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters.' });
  }
  user.password = newPassword;
  saveStore();
  res.json({ ok: true, message: 'Password updated successfully.' });
});

// Listings (FR-DISC, FR-LIVE, FR-PASS, FR-STOCK, FR-BOOST)
app.get('/api/listings', optionalAuth, (req, res) => {
  runExpiryWorker();
  const { mode, category, q, stockStatus, lat, lng, radiusMeters, includeExpired, sellerId } = req.query;
  const now = Date.now();
  const buyerLat = lat ? parseFloat(lat) : null;
  const buyerLng = lng ? parseFloat(lng) : null;
  const maxRadius = radiusMeters ? parseFloat(radiusMeters) : null;

  let results = db.listings.map((l) => {
    const distanceMeters =
      buyerLat !== null && buyerLng !== null ? haversineMeters(buyerLat, buyerLng, l.lat, l.lng) : null;
    const isBoosted = Boolean(l.boostedUntil && new Date(l.boostedUntil).getTime() > now);
    const msSinceUpdate = now - new Date(l.lastUpdatedAt).getTime();
    const isStale = l.mode === 'live' && l.status === 'Active' && msSinceUpdate > 45 * 60 * 1000;
    const isFollowed = req.user ? (l.followers || []).includes(req.user.id) : false;
    return {
      ...l,
      distanceMeters,
      isBoosted,
      isStale,
      isFollowed
    };
  });

  if (includeExpired !== 'true') {
    results = results.filter((l) => l.status !== 'Expired' && l.status !== 'Removed');
  }
  if (sellerId) {
    results = results.filter((l) => l.sellerId === sellerId);
  }
  if (mode && mode !== 'all') {
    results = results.filter((l) => l.mode === mode);
  }
  if (category && category !== 'all') {
    results = results.filter((l) => l.category.toLowerCase() === category.toLowerCase());
  }
  if (stockStatus && stockStatus !== 'all') {
    results = results.filter((l) => l.stockStatus === stockStatus);
  }
  if (q && q.trim()) {
    const term = q.trim().toLowerCase();
    results = results.filter(
      (l) =>
        l.title.toLowerCase().includes(term) ||
        l.description.toLowerCase().includes(term) ||
        l.sellerName.toLowerCase().includes(term) ||
        l.locationName.toLowerCase().includes(term) ||
        l.category.toLowerCase().includes(term)
    );
  }
  if (maxRadius && buyerLat !== null && buyerLng !== null) {
    results = results.filter((l) => l.distanceMeters <= maxRadius);
  }

  // Sort: Boosted first, then Live before Passive, then nearest / newest
  results.sort((a, b) => {
    if (a.isBoosted !== b.isBoosted) return a.isBoosted ? -1 : 1;
    if (a.distanceMeters !== null && b.distanceMeters !== null) {
      return a.distanceMeters - b.distanceMeters;
    }
    return new Date(b.lastUpdatedAt).getTime() - new Date(a.lastUpdatedAt).getTime();
  });

  res.json({ listings: results });
});

app.post('/api/listings', authMiddleware, (req, res) => {
  // FR-MOD-03: Enforce listing limit (max 8 active listings per seller)
  const activeCount = db.listings.filter(
    (l) => l.sellerId === req.user.id && (l.status === 'Active' || l.status === 'Reserved')
  ).length;
  if (activeCount >= 8 && req.user.role !== 'admin') {
    return res.status(429).json({
      error: 'Listing limit reached (max 8 active listings per student seller). Please end an older listing first.'
    });
  }

  const {
    mode,
    category,
    title,
    description,
    price,
    stockStatus,
    locationName,
    landmarkId,
    lat,
    lng,
    operatingHours,
    locationNotes,
    durationMinutes,
    imageUrl
  } = req.body;

  if (!title || !mode || !['live', 'passive'].includes(mode)) {
    return res.status(400).json({ error: 'Title and valid mode (live or passive) are required.' });
  }

  const now = Date.now();
  const parsedPrice = parseFloat(price) || 0;
  const duration = mode === 'live' ? Math.min(Math.max(parseInt(durationMinutes || 180, 10), 30), 720) : null;
  const expiresAt =
    mode === 'live'
      ? new Date(now + duration * 60 * 1000).toISOString()
      : new Date(now + 14 * 24 * 60 * 60 * 1000).toISOString();

  const landmark = UMS_LANDMARKS.find((lm) => lm.id === landmarkId);
  const finalLat = lat !== undefined ? parseFloat(lat) : landmark ? landmark.lat : 6.0367;
  const finalLng = lng !== undefined ? parseFloat(lng) : landmark ? landmark.lng : 116.1186;

  const newListing = {
    id: `lst-${crypto.randomUUID().slice(0, 8)}`,
    sellerId: req.user.id,
    sellerName: req.user.name,
    sellerPhone: req.user.phone,
    sellerWhatsapp: req.user.whatsapp,
    sellerHandle: req.user.handle,
    mode,
    category: category || (mode === 'live' ? 'Food Stall' : 'Second-hand'),
    title: title.trim(),
    description: (description || '').trim(),
    price: parsedPrice,
    priceLabel: `RM ${parsedPrice.toFixed(2)}`,
    stockStatus: stockStatus || 'Available',
    status: 'Active',
    locationName: (locationName || landmark?.name || 'UMS Campus').trim(),
    landmarkId: landmarkId || null,
    lat: finalLat,
    lng: finalLng,
    operatingHours: (operatingHours || (mode === 'live' ? `Open for ${Math.round(duration / 60)}h` : 'By Meetup')).trim(),
    locationNotes: (locationNotes || '').trim(),
    durationMinutes: duration,
    expiresAt,
    lastUpdatedAt: new Date(now).toISOString(),
    createdAt: new Date(now).toISOString(),
    boostedUntil: null,
    boostTier: null,
    imageUrl:
      imageUrl?.trim() ||
      (mode === 'live'
        ? 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80'
        : 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'),
    followers: []
  };

  db.listings.unshift(newListing);
  saveStore();
  res.status(201).json({ listing: newListing });
});

// Update stock status (FR-LIVE-04, FR-LIVE-05, FR-STOCK-02, FR-NOTIF-01)
app.patch('/api/listings/:id/stock', authMiddleware, (req, res) => {
  const listing = db.listings.find((l) => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  if (listing.sellerId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Only the listing owner can update stock status.' });
  }
  const { stockStatus } = req.body;
  if (!['Available', 'Low Stock', 'Sold Out'].includes(stockStatus)) {
    return res.status(400).json({ error: 'Invalid stock status.' });
  }
  listing.stockStatus = stockStatus;
  listing.lastUpdatedAt = new Date().toISOString();

  // Notify followers (FR-NOTIF-01)
  for (const followerId of listing.followers || []) {
    db.notifications.unshift({
      id: `notif-${crypto.randomUUID().slice(0, 8)}`,
      userId: followerId,
      title: 'Stock Status Changed',
      message: `${listing.sellerName} updated "${listing.title}" to ${stockStatus}.`,
      read: false,
      createdAt: new Date().toISOString()
    });
  }

  saveStore();
  res.json({ listing });
});

// Update live location when moving (FR-LIVE-03)
app.patch('/api/listings/:id/location', authMiddleware, (req, res) => {
  const listing = db.listings.find((l) => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  if (listing.sellerId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden.' });
  }
  const { lat, lng, locationName, landmarkId } = req.body;
  if (lat !== undefined) listing.lat = parseFloat(lat);
  if (lng !== undefined) listing.lng = parseFloat(lng);
  if (locationName) listing.locationName = locationName.trim();
  if (landmarkId !== undefined) listing.landmarkId = landmarkId;
  listing.lastUpdatedAt = new Date().toISOString();
  saveStore();
  res.json({ listing });
});

// Edit passive/live listing (FR-PASS-02, FR-PASS-04)
app.put('/api/listings/:id', authMiddleware, (req, res) => {
  const listing = db.listings.find((l) => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  if (listing.sellerId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden.' });
  }
  const fields = ['title', 'description', 'category', 'locationName', 'operatingHours', 'locationNotes', 'status', 'imageUrl'];
  for (const f of fields) {
    if (req.body[f] !== undefined) listing[f] = req.body[f];
  }
  if (req.body.price !== undefined) {
    const p = parseFloat(req.body.price) || 0;
    listing.price = p;
    listing.priceLabel = `RM ${p.toFixed(2)}`;
  }
  listing.lastUpdatedAt = new Date().toISOString();
  saveStore();
  res.json({ listing });
});

app.delete('/api/listings/:id', authMiddleware, (req, res) => {
  const idx = db.listings.findIndex((l) => l.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Listing not found.' });
  if (db.listings[idx].sellerId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden.' });
  }
  db.listings.splice(idx, 1);
  saveStore();
  res.json({ ok: true });
});

// Peak-Hour Boost (FR-BOOST-01..03)
app.post('/api/listings/:id/boost', authMiddleware, (req, res) => {
  const listing = db.listings.find((l) => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  if (listing.sellerId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Only the seller can boost their pin.' });
  }
  const { tier } = req.body; // 'rm1' (1 hr) or 'rm2' (3 hrs)
  const hours = tier === 'rm2' ? 3 : 1;
  const label = tier === 'rm2' ? 'RM 2 Peak (3h)' : 'RM 1 Peak (1h)';
  listing.boostedUntil = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
  listing.boostTier = label;
  saveStore();
  res.json({ listing, message: `Pin boosted (${label})!` });
});

// Follow / Unfollow for stock notifications (FR-NOTIF-01)
app.post('/api/listings/:id/follow', authMiddleware, (req, res) => {
  const listing = db.listings.find((l) => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  listing.followers = listing.followers || [];
  const idx = listing.followers.indexOf(req.user.id);
  let followed = false;
  if (idx === -1) {
    listing.followers.push(req.user.id);
    followed = true;
  } else {
    listing.followers.splice(idx, 1);
  }
  saveStore();
  res.json({ followed });
});

// Pre-Orders & Reservations (FR-PRE-01..03)
app.get('/api/reservations', authMiddleware, (req, res) => {
  const list = db.reservations.filter(
    (r) => r.buyerId === req.user.id || r.sellerId === req.user.id || req.user.role === 'admin'
  );
  res.json({ reservations: list });
});

app.post('/api/reservations', authMiddleware, (req, res) => {
  const { listingId, quantity, pickupSlot, note } = req.body;
  const listing = db.listings.find((l) => l.id === listingId);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  if (listing.stockStatus === 'Sold Out' || listing.status !== 'Active') {
    return res.status(400).json({ error: 'This item is currently unavailable for reservation.' });
  }
  if (!pickupSlot) {
    return res.status(400).json({ error: 'Please select a campus pickup slot.' });
  }
  const reservation = {
    id: `res-${crypto.randomUUID().slice(0, 8)}`,
    listingId: listing.id,
    listingTitle: listing.title,
    buyerId: req.user.id,
    buyerName: req.user.name,
    buyerPhone: req.user.phone,
    sellerId: listing.sellerId,
    quantity: Math.max(1, parseInt(quantity || 1, 10)),
    pickupSlot,
    note: (note || '').trim(),
    status: 'Pending',
    createdAt: new Date().toISOString()
  };
  db.reservations.unshift(reservation);
  db.notifications.unshift({
    id: `notif-${crypto.randomUUID().slice(0, 8)}`,
    userId: listing.sellerId,
    title: 'New Pre-Order Request',
    message: `${req.user.name} requested ${reservation.quantity}x "${listing.title}" for ${pickupSlot}.`,
    read: false,
    createdAt: new Date().toISOString()
  });
  saveStore();
  res.status(201).json({ reservation });
});

app.patch('/api/reservations/:id', authMiddleware, (req, res) => {
  const reservation = db.reservations.find((r) => r.id === req.params.id);
  if (!reservation) return res.status(404).json({ error: 'Reservation not found.' });
  if (reservation.sellerId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Only the seller can update reservation status.' });
  }
  const { status } = req.body;
  if (!['Accepted', 'Declined', 'Fulfilled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }
  reservation.status = status;
  db.notifications.unshift({
    id: `notif-${crypto.randomUUID().slice(0, 8)}`,
    userId: reservation.buyerId,
    title: `Reservation ${status}`,
    message: `Your pre-order for "${reservation.listingTitle}" (${reservation.pickupSlot}) was ${status.toLowerCase()}.`,
    read: false,
    createdAt: new Date().toISOString()
  });
  saveStore();
  res.json({ reservation });
});

// Direct Enquiries (FR-COMM-02)
app.get('/api/enquiries', authMiddleware, (req, res) => {
  const list = db.enquiries.filter(
    (e) => e.buyerId === req.user.id || e.sellerId === req.user.id || req.user.role === 'admin'
  );
  res.json({ enquiries: list });
});

app.post('/api/enquiries', authMiddleware, (req, res) => {
  const { listingId, message } = req.body;
  const listing = db.listings.find((l) => l.id === listingId);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  if (!message || !message.trim()) {
    return res.status(400).json({ error: 'Enquiry message cannot be empty.' });
  }
  const enquiry = {
    id: `enq-${crypto.randomUUID().slice(0, 8)}`,
    listingId: listing.id,
    listingTitle: listing.title,
    buyerId: req.user.id,
    buyerName: req.user.name,
    sellerId: listing.sellerId,
    message: message.trim(),
    reply: null,
    createdAt: new Date().toISOString()
  };
  db.enquiries.unshift(enquiry);
  db.notifications.unshift({
    id: `notif-${crypto.randomUUID().slice(0, 8)}`,
    userId: listing.sellerId,
    title: 'New Buyer Enquiry',
    message: `${req.user.name} asked about "${listing.title}": "${enquiry.message.slice(0, 60)}"`,
    read: false,
    createdAt: new Date().toISOString()
  });
  saveStore();
  res.status(201).json({ enquiry });
});

app.patch('/api/enquiries/:id/reply', authMiddleware, (req, res) => {
  const enquiry = db.enquiries.find((e) => e.id === req.params.id);
  if (!enquiry) return res.status(404).json({ error: 'Enquiry not found.' });
  if (enquiry.sellerId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden.' });
  }
  enquiry.reply = (req.body.reply || '').trim();
  db.notifications.unshift({
    id: `notif-${crypto.randomUUID().slice(0, 8)}`,
    userId: enquiry.buyerId,
    title: 'Seller Replied',
    message: `Reply on "${enquiry.listingTitle}": "${enquiry.reply.slice(0, 60)}"`,
    read: false,
    createdAt: new Date().toISOString()
  });
  saveStore();
  res.json({ enquiry });
});

// Moderation & Reporting (FR-MOD-01..03)
app.get('/api/reports', authMiddleware, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required.' });
  }
  res.json({ reports: db.reports });
});

app.post('/api/reports', authMiddleware, (req, res) => {
  const { listingId, reason, details } = req.body;
  const listing = db.listings.find((l) => l.id === listingId);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  if (!reason) return res.status(400).json({ error: 'Report reason is required.' });
  const report = {
    id: `rep-${crypto.randomUUID().slice(0, 8)}`,
    listingId: listing.id,
    listingTitle: listing.title,
    reporterId: req.user.id,
    reporterName: req.user.name,
    reason,
    details: (details || '').trim(),
    status: 'Open',
    createdAt: new Date().toISOString()
  };
  db.reports.unshift(report);
  saveStore();
  res.status(201).json({ report });
});

app.patch('/api/reports/:id', authMiddleware, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required.' });
  }
  const report = db.reports.find((r) => r.id === req.params.id);
  if (!report) return res.status(404).json({ error: 'Report not found.' });
  const { action } = req.body; // 'dismiss' or 'remove_listing'
  if (action === 'remove_listing') {
    const listing = db.listings.find((l) => l.id === report.listingId);
    if (listing) {
      listing.status = 'Removed';
    }
    report.status = 'Resolved (Listing Removed)';
  } else {
    report.status = 'Dismissed';
  }
  saveStore();
  res.json({ report });
});

// Notifications (FR-NOTIF)
app.get('/api/notifications', authMiddleware, (req, res) => {
  const list = db.notifications.filter((n) => n.userId === req.user.id);
  res.json({ notifications: list });
});

app.post('/api/notifications/read-all', authMiddleware, (req, res) => {
  for (const n of db.notifications) {
    if (n.userId === req.user.id) n.read = true;
  }
  saveStore();
  res.json({ ok: true });
});

// Reset demo data
app.post('/api/demo/reset', (_req, res) => {
  db = createInitialData();
  saveStore();
  res.json({ ok: true });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Vendor2U API running on http://localhost:${PORT}`);
  });
}

export default app;
