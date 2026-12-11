import express from 'express';
import cors from 'cors';
import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { createInitialData, UMS_LANDMARKS } from './seed.js';
import { deriveStallStatus, getEffectiveItems } from '../shared/stallUtils.js';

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

function ensureStoreShape(data) {
  if (!Array.isArray(data.activities)) data.activities = [];
  if (!Array.isArray(data.chats)) data.chats = [];
  if (!Array.isArray(data.auditLog)) data.auditLog = [];
  if (!Array.isArray(data.reports)) data.reports = [];
  if (!Array.isArray(data.notifications)) data.notifications = [];
  if (!Array.isArray(data.reservations)) data.reservations = [];
  if (!Array.isArray(data.enquiries)) data.enquiries = [];
  for (const l of data.listings || []) {
    if (!l.moderation) {
      l.moderation = {
        state: l.status === 'Removed' ? 'Removed' : 'Active',
        reason: null,
        suspendedUntil: null,
        flagged: false,
        flagClearedAt: null,
        updatedAt: l.lastUpdatedAt || new Date().toISOString(),
        updatedBy: null
      };
    }
  }
  return data;
}

// ---------------------------------------------------------------------------
// Persistence layer
//  - Local dev: backend/data/store.json, owned by one long-running process.
//  - Vercel + Upstash Redis (UPSTASH_REDIS_REST_URL/TOKEN or KV_REST_API_URL/TOKEN):
//    each request loads the shared store from Redis and writes it back after a
//    mutation, so every serverless instance sees the same data across cold starts.
//  - Vercel without Redis: falls back to /tmp (per-instance, resets on cold start).
// ---------------------------------------------------------------------------
const REDIS_URL = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').trim().replace(/\/+$/, '');
const REDIS_TOKEN = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '').trim();
const USE_REDIS = Boolean(REDIS_URL && REDIS_TOKEN);
const REDIS_KEY = process.env.V2U_STORE_KEY || 'vendor2u:store';

if (process.env.VERCEL && !USE_REDIS) {
  console.warn(
    'Vendor2U: no Upstash Redis env vars found. Using /tmp storage, which is per-instance and resets on cold starts.'
  );
}

async function redisCommand(command) {
  const res = await fetch(REDIS_URL, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + REDIS_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(command)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    throw new Error('Upstash Redis error (' + res.status + '): ' + (data.error || 'unknown'));
  }
  return data.result;
}

function loadFileStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial = ensureStoreShape(createInitialData());
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
  try {
    return ensureStoreShape(JSON.parse(fs.readFileSync(STORE_PATH, 'utf-8')));
  } catch {
    const initial = ensureStoreShape(createInitialData());
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2));
    return initial;
  }
}

// In Redis mode this placeholder is replaced by the shared store on the first request.
let db = USE_REDIS ? ensureStoreShape(createInitialData()) : loadFileStore();
let localVersion = 0; // bumps on every local mutation
let redisDirty = false; // true when a mutation has not been written to Redis yet
let lastRedisSave = Promise.resolve(); // writes are chained so they land in order
let inFlightRefresh = null; // coalesces simultaneous reads on the same Fluid Compute instance

async function refreshStoreFromRedis() {
  if (inFlightRefresh) return inFlightRefresh;
  inFlightRefresh = (async () => {
    // Make sure this instance's own pending write lands before reading the store back
    await lastRedisSave.catch(() => {});
    const versionAtStart = localVersion;
    let raw = await redisCommand(['GET', REDIS_KEY]);
    if (raw === null || raw === undefined) {
      // First run: seed the shared store (NX so concurrent instances don't clobber each other)
      await redisCommand(['SET', REDIS_KEY, JSON.stringify(ensureStoreShape(createInitialData())), 'NX']);
      raw = await redisCommand(['GET', REDIS_KEY]);
    }
    // Don't overwrite mutations this instance made while the read was in flight
    if (versionAtStart !== localVersion || typeof raw !== 'string') return;
    db = ensureStoreShape(JSON.parse(raw));
  })().finally(() => {
    inFlightRefresh = null;
  });
  return inFlightRefresh;
}

function persistStoreToRedis() {
  const snapshot = JSON.stringify(db); // serialize now, not when the write runs
  lastRedisSave = lastRedisSave
    .catch(() => {})
    .then(() => redisCommand(['SET', REDIS_KEY, snapshot]));
  return lastRedisSave;
}

function saveStore() {
  localVersion += 1;
  if (USE_REDIS) {
    redisDirty = true; // flushed before the response is sent (see middleware below)
    return;
  }
  fs.writeFileSync(STORE_PATH, process.env.VERCEL ? JSON.stringify(db) : JSON.stringify(db, null, 2));
}

// Prevent stale proxy/browser caching of dynamic API responses on Vercel
app.use('/api', (req, res, next) => {
  if (req.path === '/landmarks') {
    res.setHeader('Cache-Control', 'public, max-age=300');
  } else {
    res.setHeader('Cache-Control', 'no-store');
  }
  next();
});

if (USE_REDIS) {
  app.use('/api', async (req, res, next) => {
    // Static or stateless endpoints, no store access needed
    if (req.path === '/health' || req.path === '/landmarks' || req.path === '/auth/logout') return next();
    try {
      await refreshStoreFromRedis();
    } catch (err) {
      console.error('Vendor2U: store refresh failed, serving in-memory copy:', err);
    }
    // Hold the response until any mutation from this request is safely in Redis
    const sendJson = res.json.bind(res);
    res.json = (body) => {
      let pending = lastRedisSave;
      if (redisDirty) {
        redisDirty = false;
        pending = persistStoreToRedis();
      }
      pending
        .catch((err) => console.error('Vendor2U: store save failed:', err))
        .then(() => sendJson(body));
      return res;
    };
    next();
  });
}

// Single authority helper for moderation (FR-MOD-05, CON-TECH-07, CON-TECH-13)
export function isModerator(user) {
  return Boolean(user && user.role === 'mod');
}

function requireModerator(req, res, next) {
  if (!isModerator(req.user)) {
    return res.status(403).json({ error: 'Moderator access required.' });
  }
  next();
}

// Single writer for activities (FR-ACT-01..06, CON-TECH-07)
function recordActivity(actor, action, entityType, entityId, entityLabel, summary, scope = 'account', meta = {}) {
  try {
    if (!actor || !actor.id) return;
    const entry = {
      id: `act-${crypto.randomUUID().slice(0, 8)}`,
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action,
      entityType,
      entityId,
      entityLabel,
      summary,
      scope,
      meta,
      createdAt: new Date().toISOString()
    };
    db.activities.unshift(entry);
    // Cap at 200 most recent records per actor (FR-ACT-07)
    let count = 0;
    db.activities = db.activities.filter((a) => {
      if (a.actorId !== actor.id) return true;
      count += 1;
      return count <= 200;
    });
  } catch (err) {
    console.error('Activity write error (non-blocking):', err);
  }
}

// Single writer for moderation auditLog (FR-MOD-11, CON-TECH-07)
function audit(actor, action, listing, reason, previousState, newState) {
  const entry = {
    id: `aud-${crypto.randomUUID().slice(0, 8)}`,
    actorId: actor.id,
    actorName: actor.name,
    action,
    listingId: listing.id,
    listingTitle: listing.title,
    reason,
    previousState,
    newState,
    createdAt: new Date().toISOString()
  };
  db.auditLog.unshift(entry);
  recordActivity(
    actor,
    `mod_${action}`,
    'listing',
    listing.id,
    listing.title,
    `Moderation ${action} on "${listing.title}": ${reason}`,
    'moderation',
    { previousState, newState }
  );
  return entry;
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
    user = { ...decoded, password: '' };
    db.users.push(user);
    saveStore();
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

// Lazy suspension & stale evaluation + expiry worker (CON-TECH-02, FR-MOD-08, NFR-REL-06)
function runExpiryWorker() {
  const now = Date.now();
  let changed = false;

  for (const listing of db.listings) {
    if (!listing.moderation) {
      listing.moderation = {
        state: 'Active',
        reason: null,
        suspendedUntil: null,
        flagged: false,
        flagClearedAt: null,
        updatedAt: listing.lastUpdatedAt || new Date().toISOString(),
        updatedBy: null
      };
    }

    // Release expired suspensions lazily on read or worker tick (FR-MOD-08)
    if (
      listing.moderation.state === 'Suspended' &&
      listing.moderation.suspendedUntil &&
      new Date(listing.moderation.suspendedUntil).getTime() <= now
    ) {
      listing.moderation.state = 'Active';
      listing.moderation.reason = null;
      listing.moderation.suspendedUntil = null;
      listing.moderation.updatedAt = new Date().toISOString();
      changed = true;
    }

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

    // 45-minute auto-stale flag with flagClearedAt cooldown (FR-MOD-10)
    const msSinceUpdate = now - new Date(listing.lastUpdatedAt).getTime();
    const isStaleCondition = listing.mode === 'live' && listing.status === 'Active' && msSinceUpdate > 45 * 60 * 1000;
    const clearedRecently =
      listing.moderation.flagClearedAt &&
      now - new Date(listing.moderation.flagClearedAt).getTime() < 45 * 60 * 1000;
    if (isStaleCondition && !clearedRecently && !listing.moderation.flagged) {
      listing.moderation.flagged = true;
      changed = true;
    }

    if (listing.boostedUntil && new Date(listing.boostedUntil).getTime() <= now) {
      listing.boostedUntil = null;
      listing.boostTier = null;
      changed = true;
    }
  }

  if (changed) saveStore();
}

// In Redis mode the worker runs lazily inside requests, after the shared store is loaded
if (!USE_REDIS) {
  runExpiryWorker();
}
if (!process.env.VERCEL) {
  setInterval(runExpiryWorker, 15000);
}

const UMS_BOUNDS = {
  minLat: 6.02,
  maxLat: 6.06,
  minLng: 116.1,
  maxLng: 116.14
};

function validateCoordinates(lat, lng) {
  const parsedLat = Number(lat);
  const parsedLng = Number(lng);
  if (!Number.isFinite(parsedLat) || !Number.isFinite(parsedLng)) {
    return { error: 'Pin coordinates are invalid.' };
  }
  if (
    parsedLat < UMS_BOUNDS.minLat ||
    parsedLat > UMS_BOUNDS.maxLat ||
    parsedLng < UMS_BOUNDS.minLng ||
    parsedLng > UMS_BOUNDS.maxLng
  ) {
    return { error: 'Pin must be inside the UMS campus area.' };
  }
  return { lat: parsedLat, lng: parsedLng };
}

function isValidImageUrl(url) {
  if (!url) return true;
  return /^https?:\/\//i.test(url) || url.startsWith('/');
}

function defaultImageForMode(mode) {
  return mode === 'live'
    ? 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80'
    : 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';
}

// Single canonical listing normaliser (CON-19, FR-SYNC-01, FR-SYNC-02, Appendix B.1.7)
function normalizeListing(l, buyerLat = null, buyerLng = null, userId = null) {
  const now = Date.now();
  const mode = l.mode === 'passive' ? 'passive' : 'live';
  const { photoUrl: legacyPhotoUrl, isPeakBoost: _dropPeakBoost, ...base } = l;

  const normalizedBase = {
    ...base,
    mode,
    category: l.category || (mode === 'live' ? 'Food Stall' : 'Second-hand'),
    title: (l.title || '').trim(),
    description: l.description ?? '',
    lat: Number.isFinite(Number(l.lat)) ? Number(l.lat) : 6.0367,
    lng: Number.isFinite(Number(l.lng)) ? Number(l.lng) : 116.1186,
    landmarkId: l.landmarkId ?? null,
    locationName: l.locationName || 'UMS Campus',
    locationNotes: l.locationNotes ?? '',
    operatingHours: l.operatingHours ?? '',
    durationMinutes: l.durationMinutes ?? null,
    expiresAt: l.expiresAt ?? null,
    status: l.status || 'Active',
    createdAt: l.createdAt || new Date(now).toISOString(),
    lastUpdatedAt: l.lastUpdatedAt || l.createdAt || new Date(now).toISOString(),
    boostedUntil: l.boostedUntil ?? null,
    boostTier: l.boostTier ?? null,
    imageUrl: (l.imageUrl || legacyPhotoUrl || '').trim() || defaultImageForMode(mode),
    followers: Array.isArray(l.followers) ? l.followers : [],
    items: getEffectiveItems(l),
    moderation: {
      state: 'Active',
      reason: null,
      suspendedUntil: null,
      flagged: false,
      flagClearedAt: null,
      updatedAt: l.lastUpdatedAt || l.createdAt || new Date(now).toISOString(),
      updatedBy: null,
      ...(l.moderation || {})
    }
  };

  const derived = deriveStallStatus(normalizedBase);
  const distanceMeters =
    buyerLat !== null && buyerLng !== null
      ? haversineMeters(buyerLat, buyerLng, normalizedBase.lat, normalizedBase.lng)
      : null;
  const isBoosted = Boolean(
    normalizedBase.boostedUntil && new Date(normalizedBase.boostedUntil).getTime() > now
  );
  const msSinceUpdate = now - new Date(normalizedBase.lastUpdatedAt).getTime();
  const clearedRecently =
    normalizedBase.moderation?.flagClearedAt &&
    now - new Date(normalizedBase.moderation.flagClearedAt).getTime() < 45 * 60 * 1000;
  const isStale =
    normalizedBase.mode === 'live' &&
    normalizedBase.status === 'Active' &&
    msSinceUpdate > 45 * 60 * 1000 &&
    !clearedRecently;
  const isFollowed = userId ? normalizedBase.followers.includes(userId) : false;

  return {
    ...normalizedBase,
    stockStatus: derived.stockStatus,
    price: derived.price,
    priceLabel: derived.priceLabel,
    distanceMeters,
    isBoosted,
    isStale,
    isFollowed
  };
}

// Alias kept for existing call sites (routes through normalizeListing)
function enrichListing(l, buyerLat = null, buyerLng = null, userId = null) {
  return normalizeListing(l, buyerLat, buyerLng, userId);
}

function isDiscoverable(l) {
  if (l.status !== 'Active') return false;
  const state = l.moderation?.state || 'Active';
  if (['Hidden', 'Removed', 'Muted', 'Suspended'].includes(state)) return false;
  return true;
}

// Health & Landmarks
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Vendor2U API v1.2',
    storage: USE_REDIS ? 'redis' : process.env.VERCEL ? 'tmp' : 'file',
    timestamp: new Date().toISOString()
  });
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
  if (role && ['buyer', 'seller'].includes(role) && !isModerator(req.user)) {
    req.user.role = role;
  }
  for (const l of db.listings) {
    if (l.sellerId === req.user.id) {
      l.sellerName = req.user.name;
      l.sellerPhone = req.user.phone;
      l.sellerWhatsapp = req.user.whatsapp;
      l.sellerHandle = req.user.handle;
    }
  }
  saveStore();
  res.json({ user: sanitizeUser(req.user), token: signToken(req.user) });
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

// Activity Log (SWI-05, FR-ACT-04) — strictly scoped to caller
app.get('/api/activities', authMiddleware, (req, res) => {
  const activities = db.activities
    .filter((a) => a.actorId === req.user.id)
    .slice(0, 200);
  res.json({ activities });
});

// Combined per-user bootstrap: one round-trip instead of five parallel requests
function listOwnListings(user) {
  return db.listings
    .filter((l) => l.sellerId === user.id && l.status !== 'Removed' && l.moderation?.state !== 'Removed')
    .map((l) => enrichListing(l, null, null, user.id))
    .sort((a, b) => {
      if (a.isBoosted !== b.isBoosted) return a.isBoosted ? -1 : 1;
      return new Date(b.lastUpdatedAt).getTime() - new Date(a.lastUpdatedAt).getTime();
    });
}

app.get('/api/sync', authMiddleware, (req, res) => {
  runExpiryWorker();
  const uid = req.user.id;
  res.json({
    activities: db.activities.filter((a) => a.actorId === uid).slice(0, 200),
    reservations: db.reservations.filter((r) => r.buyerId === uid || r.sellerId === uid),
    chats: db.chats
      .filter((c) => c.buyerId === uid || c.sellerId === uid)
      .map((c) => formatThreadForUser(c, uid))
      .sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()),
    notifications: db.notifications.filter((n) => n.userId === uid),
    sellerListings: req.user.role === 'seller' ? listOwnListings(req.user) : []
  });
});

// Listings (FR-DISC, FR-LIVE, FR-PASS, FR-STOCK, FR-BOOST, FR-ITEM)
app.get('/api/listings', optionalAuth, (req, res) => {
  runExpiryWorker();
  const { mode, category, q, stockStatus, lat, lng, radiusMeters, sellerId, includeOwn } = req.query;
  const buyerLat = lat ? parseFloat(lat) : null;
  const buyerLng = lng ? parseFloat(lng) : null;
  const maxRadius = radiusMeters ? parseFloat(radiusMeters) : null;

  let results = db.listings.filter((l) => {
    if (includeOwn === 'true' && req.user && l.sellerId === req.user.id) {
      return l.status !== 'Removed' && l.moderation?.state !== 'Removed';
    }
    return isDiscoverable(l);
  });

  results = results.map((l) => enrichListing(l, buyerLat, buyerLng, req.user?.id || null));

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
        l.category.toLowerCase().includes(term) ||
        (l.items || []).some((it) => it.name.toLowerCase().includes(term))
    );
  }
  if (maxRadius && buyerLat !== null && buyerLng !== null) {
    results = results.filter((l) => l.distanceMeters <= maxRadius);
  }

  results.sort((a, b) => {
    if (a.isBoosted !== b.isBoosted) return a.isBoosted ? -1 : 1;
    if (a.distanceMeters !== null && b.distanceMeters !== null) {
      return a.distanceMeters - b.distanceMeters;
    }
    return new Date(b.lastUpdatedAt).getTime() - new Date(a.lastUpdatedAt).getTime();
  });

  res.json({ listings: results });
});

// Read single listing in canonical shape (SWI-24, NFR-SEC-11)
app.get('/api/listings/:id', optionalAuth, (req, res) => {
  runExpiryWorker();
  const listing = db.listings.find((l) => l.id === req.params.id);
  if (!listing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }
  const canViewNonDiscoverable =
    req.user && (listing.sellerId === req.user.id || isModerator(req.user));
  if (!isDiscoverable(listing) && !canViewNonDiscoverable) {
    return res.status(404).json({ error: 'Listing not found.' });
  }
  const buyerLat = req.query.lat ? parseFloat(req.query.lat) : null;
  const buyerLng = req.query.lng ? parseFloat(req.query.lng) : null;
  res.json({
    listing: normalizeListing(
      listing,
      Number.isFinite(buyerLat) ? buyerLat : null,
      Number.isFinite(buyerLng) ? buyerLng : null,
      req.user?.id || null
    )
  });
});

function validateItemInput({ name, price, stock }) {
  const trimmedName = (name || '').trim();
  if (trimmedName.length < 2 || trimmedName.length > 60) {
    return { error: 'Item name must be between 2 and 60 characters.' };
  }
  const parsedPrice = Number(price);
  if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
    return { error: 'Item price must be greater than zero.' };
  }
  const parsedStock = Number(stock);
  if (!Number.isInteger(parsedStock) || parsedStock < 0 || parsedStock > 999) {
    return { error: 'Stock must be a whole number between 0 and 999.' };
  }
  return {
    name: trimmedName,
    price: Math.round(parsedPrice * 100) / 100,
    stock: parsedStock
  };
}

app.post('/api/listings', authMiddleware, (req, res) => {
  runExpiryWorker();
  // Check if seller has an active suspension on any stall
  const suspended = db.listings.find(
    (l) => l.sellerId === req.user.id && l.moderation?.state === 'Suspended'
  );
  if (suspended) {
    return res.status(403).json({ error: 'Your stall is currently suspended and cannot publish new listings.' });
  }

  const activeCount = db.listings.filter(
    (l) => l.sellerId === req.user.id && (l.status === 'Active' || l.status === 'Reserved') && l.moderation?.state !== 'Removed'
  ).length;
  if (activeCount >= 8 && !isModerator(req.user)) {
    return res.status(429).json({
      error: 'Listing limit reached (max 8 active listings per student seller). Please end an older listing first.'
    });
  }

  const {
    mode,
    category,
    title: rawTitle,
    stallTitle,
    name: rawListingName,
    description,
    price,
    stockStatus,
    locationName,
    landmarkId,
    lat,
    lng,
    operatingHours,
    locationNotes: rawLocationNotes,
    note,
    notes,
    durationMinutes,
    imageUrl: rawImageUrl,
    photoUrl,
    items
  } = req.body;

  const title = rawTitle ?? stallTitle ?? rawListingName;
  const locationNotes = rawLocationNotes ?? note ?? notes;
  const resolvedImageUrl = (rawImageUrl ?? photoUrl ?? '').trim();

  if (!title || !mode || !['live', 'passive'].includes(mode)) {
    return res.status(400).json({ error: 'Title and valid mode (live or passive) are required.' });
  }

  if (!isValidImageUrl(resolvedImageUrl)) {
    return res.status(400).json({ error: 'Photo reference is invalid.' });
  }

  // Validate coordinates when provided (3.1.3, FR-PUB-05)
  const landmark = UMS_LANDMARKS.find((lm) => lm.id === landmarkId);
  let finalLat = landmark ? landmark.lat : 6.0367;
  let finalLng = landmark ? landmark.lng : 116.1186;
  if (lat !== undefined || lng !== undefined) {
    const coordCheck = validateCoordinates(lat, lng);
    if (coordCheck.error) {
      return res.status(400).json({ error: coordCheck.error });
    }
    finalLat = coordCheck.lat;
    finalLng = coordCheck.lng;
  }

  // Build items array (FR-ITEM-01, FR-ITEM-11, FR-PUB-17, FR-PUB-18)
  let cleanItems = [];
  if (Array.isArray(items) && items.length > 0) {
    if (mode === 'passive' && items.length > 1) {
      return res.status(400).json({ error: 'A passive listing carries a single item.' });
    }
    if (items.length > 20) {
      return res.status(400).json({ error: 'A stall can hold at most 20 items (row index 20 exceeds limit).' });
    }
    for (let i = 0; i < items.length; i += 1) {
      const raw = items[i];
      const check = validateItemInput({
        name: raw?.name,
        price: raw?.price,
        stock: raw?.stock ?? raw?.qty
      });
      if (check.error) {
        return res.status(400).json({ error: `Item #${i + 1}: ${check.error}` });
      }
      cleanItems.push({
        id: `itm-${crypto.randomUUID().slice(0, 8)}`,
        name: check.name,
        price: check.price,
        stock: check.stock,
        isAvailable: check.stock > 0 && raw.isAvailable !== false
      });
    }
  } else {
    const parsedPrice = Math.max(0.5, parseFloat(price) || 5.0);
    const defaultStock = stockStatus === 'Sold Out' ? 0 : stockStatus === 'Low Stock' ? 2 : 10;
    cleanItems = [
      {
        id: `itm-${crypto.randomUUID().slice(0, 8)}`,
        name: title.trim().slice(0, 60),
        price: Math.round(parsedPrice * 100) / 100,
        stock: defaultStock,
        isAvailable: defaultStock > 0
      }
    ];
  }

  const now = Date.now();
  const duration = mode === 'live' ? Math.min(Math.max(parseInt(durationMinutes || 180, 10), 30), 720) : null;
  const expiresAt =
    mode === 'live'
      ? new Date(now + duration * 60 * 1000).toISOString()
      : new Date(now + 14 * 24 * 60 * 60 * 1000).toISOString();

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
    price: cleanItems[0].price,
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
    imageUrl: resolvedImageUrl || defaultImageForMode(mode),
    followers: [],
    items: cleanItems,
    moderation: {
      state: 'Active',
      reason: null,
      suspendedUntil: null,
      flagged: false,
      flagClearedAt: null,
      updatedAt: new Date(now).toISOString(),
      updatedBy: null
    }
  };

  db.listings.unshift(newListing);
  recordActivity(
    req.user,
    'stall_opened',
    'listing',
    newListing.id,
    newListing.title,
    `Opened ${mode} stall "${newListing.title}"`
  );
  saveStore();
  res.status(201).json({ listing: enrichListing(newListing) });
});

// Item CRUD & Stock Routes (SWI-16..19, FR-ITEM-02..05)
app.post('/api/listings/:id/items', authMiddleware, (req, res) => {
  runExpiryWorker();
  const listing = db.listings.find((l) => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  if (listing.sellerId !== req.user.id) {
    return res.status(403).json({ error: 'Only the listing owner can manage its items.' });
  }
  if (listing.moderation?.state === 'Suspended') {
    return res.status(403).json({ error: 'Cannot manage items while stall is suspended.' });
  }
  listing.items = Array.isArray(listing.items) ? listing.items : [];
  if (listing.mode === 'passive' && listing.items.length >= 1) {
    return res.status(400).json({ error: 'A passive listing carries a single item.' });
  }
  if (listing.items.length >= 20) {
    return res.status(400).json({ error: 'A stall can hold at most 20 items.' });
  }

  const check = validateItemInput({
    name: req.body.name,
    price: req.body.price,
    stock: req.body.stock ?? req.body.qty
  });
  if (check.error) return res.status(400).json({ error: check.error });

  const newItem = {
    id: `itm-${crypto.randomUUID().slice(0, 8)}`,
    name: check.name,
    price: check.price,
    stock: check.stock,
    isAvailable: check.stock > 0 && req.body.isAvailable !== false
  };
  listing.items.push(newItem);
  listing.lastUpdatedAt = new Date().toISOString();
  if (listing.moderation) listing.moderation.flagged = false;

  recordActivity(
    req.user,
    'item_added',
    'item',
    newItem.id,
    newItem.name,
    `Added item "${newItem.name}" (RM ${newItem.price.toFixed(2)})`,
    'account',
    { listingId: listing.id }
  );
  saveStore();
  res.status(201).json({ item: newItem, listing: enrichListing(listing) });
});

app.patch('/api/listings/:id/items/:itemId', authMiddleware, (req, res) => {
  runExpiryWorker();
  const listing = db.listings.find((l) => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  if (listing.sellerId !== req.user.id) {
    return res.status(403).json({ error: 'Only the listing owner can manage its items.' });
  }
  if (!Array.isArray(listing.items) || listing.items.length === 0) {
    return res.status(409).json({ error: 'Upgrade this listing by adding explicit items first.' });
  }
  if (listing.moderation?.state === 'Suspended') {
    return res.status(403).json({ error: 'Cannot update items while stall is suspended.' });
  }

  const item = listing.items.find((it) => it.id === req.params.itemId);
  if (!item) return res.status(404).json({ error: 'Item not found.' });

  const nextName = req.body.name !== undefined ? req.body.name : item.name;
  const nextPrice = req.body.price !== undefined ? req.body.price : item.price;
  const nextStock = req.body.stock !== undefined ? req.body.stock : item.stock;
  const check = validateItemInput({ name: nextName, price: nextPrice, stock: nextStock });
  if (check.error) return res.status(400).json({ error: check.error });

  const prevAvail = item.isAvailable;
  item.name = check.name;
  item.price = check.price;
  item.stock = check.stock;
  if (req.body.isAvailable !== undefined) {
    item.isAvailable = item.stock > 0 ? Boolean(req.body.isAvailable) : false;
  } else if (item.stock === 0) {
    item.isAvailable = false;
  }

  listing.lastUpdatedAt = new Date().toISOString();
  if (listing.moderation) listing.moderation.flagged = false;

  const actionName = prevAvail !== item.isAvailable ? 'item_availability_changed' : 'item_updated';
  recordActivity(
    req.user,
    actionName,
    'item',
    item.id,
    item.name,
    prevAvail !== item.isAvailable
      ? `Set "${item.name}" ${item.isAvailable ? 'Available' : 'Unavailable'}`
      : `Updated item "${item.name}" (RM ${item.price.toFixed(2)})`,
    'account',
    { listingId: listing.id }
  );
  saveStore();
  res.json({ item, listing: enrichListing(listing) });
});

app.patch('/api/listings/:id/items/:itemId/stock', authMiddleware, (req, res) => {
  runExpiryWorker();
  const listing = db.listings.find((l) => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  if (listing.sellerId !== req.user.id) {
    return res.status(403).json({ error: 'Only the listing owner can manage its items.' });
  }
  if (!Array.isArray(listing.items) || listing.items.length === 0) {
    return res.status(409).json({ error: 'Upgrade this listing by adding explicit items first.' });
  }
  if (listing.moderation?.state === 'Suspended') {
    return res.status(403).json({ error: 'Cannot update stock while stall is suspended.' });
  }

  const item = listing.items.find((it) => it.id === req.params.itemId);
  if (!item) return res.status(404).json({ error: 'Item not found.' });

  const prevStatus = deriveStallStatus(listing).stockStatus;
  const delta = parseInt(req.body.delta, 10);
  if (Number.isNaN(delta)) {
    return res.status(400).json({ error: 'Stock delta must be an integer.' });
  }

  const oldStock = item.stock;
  let warning = null;
  let newStock = oldStock + delta;
  if (newStock < 0) {
    newStock = 0;
    warning = 'Stock clamped to 0.';
  }
  if (newStock > 999) newStock = 999;

  item.stock = newStock;
  item.isAvailable = newStock > 0;
  listing.lastUpdatedAt = new Date().toISOString();
  if (listing.moderation) listing.moderation.flagged = false;

  const nextStatus = deriveStallStatus(listing).stockStatus;
  if (prevStatus === 'Sold Out' && nextStatus !== 'Sold Out') {
    for (const followerId of listing.followers || []) {
      db.notifications.unshift({
        id: `notif-${crypto.randomUUID().slice(0, 8)}`,
        userId: followerId,
        title: 'Restocked!',
        message: `${listing.sellerName} restocked "${listing.title}" (${nextStatus}).`,
        read: false,
        createdAt: new Date().toISOString()
      });
    }
  }

  recordActivity(
    req.user,
    'stock_updated',
    'item',
    item.id,
    item.name,
    `Updated stock: ${item.name} ${oldStock} → ${newStock}`,
    'account',
    { listingId: listing.id, from: oldStock, to: newStock }
  );
  saveStore();
  res.json({ item, listing: enrichListing(listing), ...(warning ? { warning } : {}) });
});

app.delete('/api/listings/:id/items/:itemId', authMiddleware, (req, res) => {
  const listing = db.listings.find((l) => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  if (listing.sellerId !== req.user.id) {
    return res.status(403).json({ error: 'Only the listing owner can manage its items.' });
  }
  if (!Array.isArray(listing.items) || listing.items.length === 0) {
    return res.status(409).json({ error: 'Upgrade this listing by adding explicit items first.' });
  }
  if (listing.items.length <= 1) {
    return res.status(400).json({ error: 'A stall must keep at least one item. End the listing instead.' });
  }
  const idx = listing.items.findIndex((it) => it.id === req.params.itemId);
  if (idx === -1) return res.status(404).json({ error: 'Item not found.' });

  const [removed] = listing.items.splice(idx, 1);
  listing.lastUpdatedAt = new Date().toISOString();
  recordActivity(
    req.user,
    'item_removed',
    'item',
    removed.id,
    removed.name,
    `Removed item "${removed.name}"`,
    'account',
    { listingId: listing.id }
  );
  saveStore();
  res.json({ listing: enrichListing(listing) });
});

// Stall-level quick stock status (updates all items cleanly)
app.patch('/api/listings/:id/stock', authMiddleware, (req, res) => {
  runExpiryWorker();
  const listing = db.listings.find((l) => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  if (listing.sellerId !== req.user.id) {
    return res.status(403).json({ error: 'Only the listing owner can update stock status.' });
  }
  if (listing.moderation?.state === 'Suspended') {
    return res.status(403).json({ error: 'Cannot update stock while stall is suspended.' });
  }
  const { stockStatus } = req.body;
  if (!['Available', 'Low Stock', 'Sold Out'].includes(stockStatus)) {
    return res.status(400).json({ error: 'Invalid stock status.' });
  }
  if (Array.isArray(listing.items) && listing.items.length > 0) {
    for (const it of listing.items) {
      if (stockStatus === 'Sold Out') {
        it.stock = 0;
        it.isAvailable = false;
      } else if (stockStatus === 'Low Stock') {
        it.stock = Math.min(Math.max(it.stock, 1), 2);
        it.isAvailable = true;
      } else {
        it.stock = Math.max(it.stock, 6);
        it.isAvailable = true;
      }
    }
  } else {
    listing.stockStatus = stockStatus;
  }
  listing.lastUpdatedAt = new Date().toISOString();
  if (listing.moderation) listing.moderation.flagged = false;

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

  recordActivity(
    req.user,
    'stock_updated',
    'listing',
    listing.id,
    listing.title,
    `Set stall "${listing.title}" stock to ${stockStatus}`
  );
  saveStore();
  res.json({ listing: enrichListing(listing) });
});

// Update live location when moving (FR-LIVE-03)
app.patch('/api/listings/:id/location', authMiddleware, (req, res) => {
  const listing = db.listings.find((l) => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  if (listing.sellerId !== req.user.id) {
    return res.status(403).json({ error: 'Forbidden.' });
  }
  const { lat, lng, locationName, landmarkId } = req.body;
  if (lat !== undefined || lng !== undefined) {
    const coordCheck = validateCoordinates(lat ?? listing.lat, lng ?? listing.lng);
    if (coordCheck.error) {
      return res.status(400).json({ error: coordCheck.error });
    }
    listing.lat = coordCheck.lat;
    listing.lng = coordCheck.lng;
  }
  if (locationName) listing.locationName = locationName.trim();
  if (landmarkId !== undefined) listing.landmarkId = landmarkId;
  listing.lastUpdatedAt = new Date().toISOString();
  recordActivity(
    req.user,
    'pin_moved',
    'listing',
    listing.id,
    listing.title,
    `Moved "${listing.title}" pin to ${listing.locationName}`
  );
  saveStore();
  res.json({ listing: normalizeListing(listing) });
});

// Edit passive/live listing (SWI-22, FR-SYNC-03)
app.put('/api/listings/:id', authMiddleware, (req, res) => {
  const listing = db.listings.find((l) => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  if (listing.sellerId !== req.user.id) {
    return res.status(403).json({ error: 'Forbidden.' });
  }
  if (req.body.mode !== undefined && req.body.mode !== listing.mode) {
    return res.status(400).json({ error: 'Stall mode cannot be changed after publishing.' });
  }

  const incomingImage = req.body.imageUrl ?? req.body.photoUrl;
  if (incomingImage !== undefined) {
    const trimmed = String(incomingImage).trim();
    if (!isValidImageUrl(trimmed)) {
      return res.status(400).json({ error: 'Photo reference is invalid.' });
    }
    listing.imageUrl = trimmed || defaultImageForMode(listing.mode);
  }

  if (req.body.lat !== undefined || req.body.lng !== undefined) {
    const coordCheck = validateCoordinates(
      req.body.lat !== undefined ? req.body.lat : listing.lat,
      req.body.lng !== undefined ? req.body.lng : listing.lng
    );
    if (coordCheck.error) {
      return res.status(400).json({ error: coordCheck.error });
    }
    listing.lat = coordCheck.lat;
    listing.lng = coordCheck.lng;
  }

  const incomingNotes = req.body.locationNotes ?? req.body.note ?? req.body.notes;
  if (incomingNotes !== undefined) {
    listing.locationNotes = String(incomingNotes).trim();
  }

  const fields = ['title', 'description', 'category', 'locationName', 'landmarkId', 'operatingHours', 'status'];
  for (const f of fields) {
    if (req.body[f] !== undefined) {
      listing[f] = typeof req.body[f] === 'string' ? req.body[f].trim() : req.body[f];
    }
  }

  listing.lastUpdatedAt = new Date().toISOString();
  recordActivity(
    req.user,
    'listing_edited',
    'listing',
    listing.id,
    listing.title,
    `Edited listing "${listing.title}"`
  );
  saveStore();
  res.json({ listing: normalizeListing(listing) });
});

app.delete('/api/listings/:id', authMiddleware, (req, res) => {
  const idx = db.listings.findIndex((l) => l.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Listing not found.' });
  if (db.listings[idx].sellerId !== req.user.id) {
    return res.status(403).json({ error: 'Forbidden.' });
  }
  const [removed] = db.listings.splice(idx, 1);
  recordActivity(
    req.user,
    'listing_ended',
    'listing',
    removed.id,
    removed.title,
    `Ended listing "${removed.title}"`
  );
  saveStore();
  res.json({ ok: true });
});

// Peak-Hour Boost (FR-BOOST-01..03)
app.post('/api/listings/:id/boost', authMiddleware, (req, res) => {
  runExpiryWorker();
  const listing = db.listings.find((l) => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  if (listing.sellerId !== req.user.id) {
    return res.status(403).json({ error: 'Only the seller can boost their pin.' });
  }
  if (listing.moderation?.state === 'Suspended') {
    return res.status(403).json({ error: 'Cannot boost a suspended listing.' });
  }
  const { tier } = req.body;
  const hours = tier === 'rm2' ? 3 : 1;
  const label = tier === 'rm2' ? 'RM 2 Peak (3h)' : 'RM 1 Peak (1h)';
  listing.boostedUntil = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
  listing.boostTier = label;
  recordActivity(
    req.user,
    'listing_boosted',
    'listing',
    listing.id,
    listing.title,
    `Activated ${label} on "${listing.title}"`
  );
  saveStore();
  res.json({ listing: enrichListing(listing), message: `Pin boosted (${label})!` });
});

// Follow / Unfollow for stock notifications (FR-NOTIF-01, FR-ACT-03)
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
  recordActivity(
    req.user,
    followed ? 'listing_followed' : 'listing_unfollowed',
    'listing',
    listing.id,
    listing.title,
    `${followed ? 'Followed' : 'Unfollowed'} "${listing.title}"`
  );
  saveStore();
  res.json({ followed });
});

// Pre-Orders & Reservations (SWI-20, FR-PRE-01..03, FR-ITEM-08..09, FR-ACT-05)
app.get('/api/reservations', authMiddleware, (req, res) => {
  // Scoped strictly to buyer or seller participant (FR-ACT-05: no moderator widening)
  const list = db.reservations.filter(
    (r) => r.buyerId === req.user.id || r.sellerId === req.user.id
  );
  res.json({ reservations: list });
});

app.post('/api/reservations', authMiddleware, (req, res) => {
  const { listingId, quantity, pickupSlot, note, items } = req.body;
  const listing = db.listings.find((l) => l.id === listingId);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  const derived = deriveStallStatus(listing);
  if (derived.stockStatus === 'Sold Out' || !isDiscoverable(listing)) {
    return res.status(400).json({ error: 'This item is currently unavailable for reservation.' });
  }
  if (!pickupSlot) {
    return res.status(400).json({ error: 'Please select a campus pickup slot.' });
  }

  let selectedItems = [];
  if (Array.isArray(items) && items.length > 0) {
    selectedItems = items
      .filter((it) => Number(it.qty) > 0)
      .map((it) => {
        const real = (listing.items || []).find((x) => x.id === it.itemId);
        return {
          itemId: it.itemId,
          name: real?.name || it.name,
          qty: Math.max(1, parseInt(it.qty, 10)),
          price: real?.price ?? Number(it.price || 0)
        };
      });
  }
  const totalQty =
    selectedItems.length > 0
      ? selectedItems.reduce((s, it) => s + it.qty, 0)
      : Math.max(1, parseInt(quantity || 1, 10));

  const reservation = {
    id: `res-${crypto.randomUUID().slice(0, 8)}`,
    listingId: listing.id,
    listingTitle: listing.title,
    buyerId: req.user.id,
    buyerName: req.user.name,
    buyerPhone: req.user.phone,
    sellerId: listing.sellerId,
    items: selectedItems,
    quantity: totalQty,
    pickupSlot,
    note: (note || '').trim(),
    status: 'Pending',
    createdAt: new Date().toISOString()
  };
  db.reservations.unshift(reservation);

  const itemSummary =
    selectedItems.length > 0
      ? selectedItems.map((it) => `${it.qty}x ${it.name}`).join(', ')
      : `${totalQty}x ${listing.title}`;

  db.notifications.unshift({
    id: `notif-${crypto.randomUUID().slice(0, 8)}`,
    userId: listing.sellerId,
    title: 'New Pre-Order Request',
    message: `${req.user.name} requested ${itemSummary} for ${pickupSlot}.`,
    read: false,
    createdAt: new Date().toISOString()
  });

  recordActivity(
    req.user,
    'reservation_created',
    'reservation',
    reservation.id,
    listing.title,
    `Reserved ${itemSummary} for ${pickupSlot}`,
    'account',
    { listingId: listing.id }
  );
  saveStore();
  res.status(201).json({ reservation });
});

app.patch('/api/reservations/:id', authMiddleware, (req, res) => {
  const reservation = db.reservations.find((r) => r.id === req.params.id);
  if (!reservation) return res.status(404).json({ error: 'Reservation not found.' });
  const { status } = req.body;
  const isBuyerCancel = status === 'Cancelled' && reservation.buyerId === req.user.id;
  if (reservation.sellerId !== req.user.id && !isBuyerCancel) {
    return res.status(403).json({ error: 'Only the seller can update reservation status.' });
  }
  if (!['Accepted', 'Declined', 'Fulfilled', 'Cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }

  const prevStatus = reservation.status;
  const listing = db.listings.find((l) => l.id === reservation.listingId);

  // FR-ITEM-09: decrement on Accept, restore on Decline/Cancel after Accept
  if (listing && Array.isArray(listing.items) && Array.isArray(reservation.items)) {
    if (status === 'Accepted' && prevStatus === 'Pending') {
      for (const reqItem of reservation.items) {
        const target = listing.items.find((it) => it.id === reqItem.itemId);
        if (target) {
          target.stock = Math.max(0, target.stock - reqItem.qty);
          target.isAvailable = target.stock > 0;
        }
      }
      listing.lastUpdatedAt = new Date().toISOString();
    } else if ((status === 'Declined' || status === 'Cancelled') && prevStatus === 'Accepted') {
      for (const reqItem of reservation.items) {
        const target = listing.items.find((it) => it.id === reqItem.itemId);
        if (target) {
          target.stock = Math.min(999, target.stock + reqItem.qty);
          target.isAvailable = target.stock > 0;
        }
      }
      listing.lastUpdatedAt = new Date().toISOString();
    }
  }

  reservation.status = status;
  const notifyTarget = isBuyerCancel ? reservation.sellerId : reservation.buyerId;
  db.notifications.unshift({
    id: `notif-${crypto.randomUUID().slice(0, 8)}`,
    userId: notifyTarget,
    title: `Reservation ${status}`,
    message: `Pre-order for "${reservation.listingTitle}" (${reservation.pickupSlot}) was ${status.toLowerCase()}.`,
    read: false,
    createdAt: new Date().toISOString()
  });

  recordActivity(
    req.user,
    `reservation_${status.toLowerCase()}`,
    'reservation',
    reservation.id,
    reservation.listingTitle,
    `${status} reservation for "${reservation.listingTitle}"`
  );
  saveStore();
  res.json({ reservation });
});

// Legacy Enquiries (FR-ACT-05 scoped strictly to participants)
app.get('/api/enquiries', authMiddleware, (req, res) => {
  const list = db.enquiries.filter(
    (e) => e.buyerId === req.user.id || e.sellerId === req.user.id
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
  saveStore();
  res.status(201).json({ enquiry });
});

app.patch('/api/enquiries/:id/reply', authMiddleware, (req, res) => {
  const enquiry = db.enquiries.find((e) => e.id === req.params.id);
  if (!enquiry) return res.status(404).json({ error: 'Enquiry not found.' });
  if (enquiry.sellerId !== req.user.id) {
    return res.status(403).json({ error: 'Forbidden.' });
  }
  enquiry.reply = (req.body.reply || '').trim();
  recordActivity(
    req.user,
    'seller_reply_sent',
    'enquiry',
    enquiry.id,
    enquiry.listingTitle,
    `Replied to ${enquiry.buyerName} on "${enquiry.listingTitle}"`
  );
  saveStore();
  res.json({ enquiry });
});

// In-App Chat Console (SWI-11..15, FR-CHAT-01..15)
const chatRateWindow = new Map();

function formatThreadForUser(thread, userId) {
  const readTime = thread.readAt?.[userId] ? new Date(thread.readAt[userId]).getTime() : 0;
  const unreadCount = (thread.messages || []).filter(
    (m) => m.senderId !== userId && new Date(m.createdAt).getTime() > readTime
  ).length;
  const lastMsg = thread.messages?.[thread.messages.length - 1] || null;
  const listing = db.listings.find((l) => l.id === thread.listingId);
  const modState = listing?.moderation?.state || 'Active';
  return {
    ...thread,
    unreadCount,
    lastMessage: lastMsg,
    listingModerationState: modState,
    isSellerMuted: modState === 'Muted' || modState === 'Suspended',
    isReadOnly: modState === 'Hidden' || modState === 'Removed'
  };
}

app.get('/api/chats', authMiddleware, (req, res) => {
  // Participant-only (FR-CHAT-13: moderators cannot list or read others' chats)
  const threads = db.chats
    .filter((c) => c.buyerId === req.user.id || c.sellerId === req.user.id)
    .map((c) => formatThreadForUser(c, req.user.id))
    .sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime());
  res.json({ chats: threads });
});

app.post('/api/chats', authMiddleware, (req, res) => {
  const { listingId, itemContext } = req.body;
  const listing = db.listings.find((l) => l.id === listingId);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  if (listing.sellerId === req.user.id) {
    return res.status(400).json({ error: 'Cannot start a buyer chat with your own stall.' });
  }

  let thread = db.chats.find((c) => c.listingId === listing.id && c.buyerId === req.user.id);
  const cleanContextItems = Array.isArray(itemContext)
    ? itemContext
        .filter((it) => Number(it.qty) > 0)
        .map((it) => ({ itemId: it.itemId, name: it.name, qty: Number(it.qty), price: Number(it.price || 0) }))
    : [];

  if (!thread) {
    // Import any legacy enquiry messages (FR-CHAT-02)
    const legacyMessages = [];
    const legacy = db.enquiries.filter((e) => e.listingId === listing.id && e.buyerId === req.user.id);
    for (const eq of legacy) {
      legacyMessages.push({
        id: `msg-leg-${eq.id}-q`,
        senderId: eq.buyerId,
        senderName: eq.buyerName,
        senderRole: 'buyer',
        body: eq.message,
        createdAt: eq.createdAt
      });
      if (eq.reply) {
        legacyMessages.push({
          id: `msg-leg-${eq.id}-r`,
          senderId: listing.sellerId,
          senderName: listing.sellerName,
          senderRole: 'seller',
          body: eq.reply,
          createdAt: eq.createdAt
        });
      }
    }

    const nowIso = new Date().toISOString();
    thread = {
      id: `chat-${crypto.randomUUID().slice(0, 8)}`,
      listingId: listing.id,
      stallName: listing.title,
      buyerId: req.user.id,
      buyerName: req.user.name,
      buyerHandle: req.user.handle,
      sellerId: listing.sellerId,
      sellerName: listing.sellerName,
      sellerHandle: listing.sellerHandle,
      itemContext: cleanContextItems.length > 0 ? [{ items: cleanContextItems, addedAt: nowIso }] : [],
      messages: legacyMessages,
      createdAt: nowIso,
      lastMessageAt: legacyMessages.length > 0 ? legacyMessages[legacyMessages.length - 1].createdAt : nowIso,
      readAt: {
        [req.user.id]: nowIso
      }
    };
    db.chats.unshift(thread);
    recordActivity(
      req.user,
      'chat_started',
      'chat',
      thread.id,
      listing.title,
      `Started chat about "${listing.title}"`,
      'account',
      { listingId: listing.id }
    );
  } else if (cleanContextItems.length > 0) {
    thread.itemContext.push({ items: cleanContextItems, addedAt: new Date().toISOString() });
  }

  saveStore();
  res.status(201).json({ chat: formatThreadForUser(thread, req.user.id) });
});

app.get('/api/chats/:id/messages', authMiddleware, (req, res) => {
  const thread = db.chats.find((c) => c.id === req.params.id);
  if (!thread) return res.status(404).json({ error: 'Conversation not found.' });
  if (thread.buyerId !== req.user.id && thread.sellerId !== req.user.id) {
    return res.status(403).json({ error: 'You do not have access to this conversation.' });
  }
  const { since } = req.query;
  let messages = thread.messages || [];
  if (since) {
    const sinceMs = new Date(since).getTime();
    if (!Number.isNaN(sinceMs)) {
      messages = messages.filter((m) => new Date(m.createdAt).getTime() > sinceMs);
    }
  }
  res.json({
    messages,
    chat: formatThreadForUser(thread, req.user.id)
  });
});

app.post('/api/chats/:id/messages', authMiddleware, (req, res) => {
  runExpiryWorker();
  const thread = db.chats.find((c) => c.id === req.params.id);
  if (!thread) return res.status(404).json({ error: 'Conversation not found.' });
  if (thread.buyerId !== req.user.id && thread.sellerId !== req.user.id) {
    return res.status(403).json({ error: 'You do not have access to this conversation.' });
  }

  const listing = db.listings.find((l) => l.id === thread.listingId);
  const modState = listing?.moderation?.state || 'Active';
  if (thread.sellerId === req.user.id && (modState === 'Muted' || modState === 'Suspended')) {
    return res.status(409).json({ error: 'Your stall is muted. You cannot reply until a moderator restores it.' });
  }

  // Rate limit: max 20 messages per 10 seconds
  const nowMs = Date.now();
  const timestamps = (chatRateWindow.get(req.user.id) || []).filter((ts) => nowMs - ts < 10000);
  if (timestamps.length >= 20) {
    return res.status(429).json({ error: 'You are sending messages too quickly. Please wait a moment.' });
  }
  timestamps.push(nowMs);
  chatRateWindow.set(req.user.id, timestamps);

  const body = (req.body.body || '').trim();
  if (!body) return res.status(400).json({ error: 'Message cannot be empty.' });
  if (body.length > 500) return res.status(400).json({ error: 'Message must be 500 characters or fewer.' });

  const senderRole = thread.sellerId === req.user.id ? 'seller' : 'buyer';
  const msg = {
    id: `msg-${crypto.randomUUID().slice(0, 8)}`,
    senderId: req.user.id,
    senderName: req.user.name,
    senderRole,
    body,
    createdAt: new Date().toISOString()
  };

  thread.messages.push(msg);
  if (thread.messages.length > 200) {
    thread.messages = thread.messages.slice(-200);
  }
  thread.lastMessageAt = msg.createdAt;
  thread.readAt = thread.readAt || {};
  thread.readAt[req.user.id] = msg.createdAt;

  const recipientId = senderRole === 'buyer' ? thread.sellerId : thread.buyerId;
  db.notifications.unshift({
    id: `notif-${crypto.randomUUID().slice(0, 8)}`,
    userId: recipientId,
    title: 'New Chat Message',
    message: `${req.user.name} (${thread.stallName}): "${body.slice(0, 60)}"`,
    read: false,
    createdAt: msg.createdAt
  });

  recordActivity(
    req.user,
    senderRole === 'seller' ? 'seller_reply_sent' : 'message_sent',
    'chat',
    thread.id,
    thread.stallName,
    `Sent message in "${thread.stallName}"`,
    'account',
    { listingId: thread.listingId }
  );
  saveStore();
  res.status(201).json({ message: msg });
});

app.post('/api/chats/:id/read', authMiddleware, (req, res) => {
  const thread = db.chats.find((c) => c.id === req.params.id);
  if (!thread) return res.status(404).json({ error: 'Conversation not found.' });
  if (thread.buyerId !== req.user.id && thread.sellerId !== req.user.id) {
    return res.status(403).json({ error: 'You do not have access to this conversation.' });
  }
  thread.readAt = thread.readAt || {};
  thread.readAt[req.user.id] = new Date().toISOString();
  saveStore();
  res.json({ ok: true });
});

// Moderation & Reporting (SWI-06..10, FR-MOD-01..13)
app.get('/api/reports', authMiddleware, requireModerator, (_req, res) => {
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
  if (listing.moderation) listing.moderation.flagged = true;
  recordActivity(
    req.user,
    'listing_reported',
    'report',
    report.id,
    listing.title,
    `Reported "${listing.title}"`
  );
  saveStore();
  res.status(201).json({ report });
});

app.get('/api/mod/listings', authMiddleware, requireModerator, (_req, res) => {
  runExpiryWorker();
  const listings = db.listings.map((l) => enrichListing(l));
  res.json({ listings });
});

app.get('/api/audit', authMiddleware, requireModerator, (_req, res) => {
  res.json({ auditLog: db.auditLog });
});

function validateModReason(reason) {
  const trimmed = (reason || '').trim();
  if (trimmed.length < 5) {
    return 'A reason of at least 5 characters is required.';
  }
  return null;
}

app.patch('/api/mod/listings/:id/visibility', authMiddleware, requireModerator, (req, res) => {
  const listing = db.listings.find((l) => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  if (listing.status === 'Removed' || listing.moderation?.state === 'Removed') {
    return res.status(409).json({ error: 'This listing has already been removed.' });
  }
  const { action, reason } = req.body; // 'hide' | 'restore' | 'remove'
  const errMsg = validateModReason(reason);
  if (errMsg) return res.status(400).json({ error: errMsg });

  const prevState = listing.moderation?.state || 'Active';
  let newState = prevState;
  if (action === 'hide') newState = 'Hidden';
  else if (action === 'restore') newState = 'Active';
  else if (action === 'remove') {
    newState = 'Removed';
    listing.status = 'Removed';
  } else {
    return res.status(400).json({ error: 'Invalid visibility action.' });
  }

  listing.moderation = {
    ...listing.moderation,
    state: newState,
    reason: reason.trim(),
    suspendedUntil: null,
    updatedAt: new Date().toISOString(),
    updatedBy: req.user.id
  };

  audit(req.user, action, listing, reason.trim(), prevState, newState);
  db.notifications.unshift({
    id: `notif-${crypto.randomUUID().slice(0, 8)}`,
    userId: listing.sellerId,
    title: `Moderation Notice: ${newState}`,
    message: `Your listing "${listing.title}" was set to ${newState}. Reason: ${reason.trim()}`,
    read: false,
    createdAt: new Date().toISOString()
  });
  saveStore();
  res.json({ listing: enrichListing(listing) });
});

app.post('/api/mod/listings/:id/suspend', authMiddleware, requireModerator, (req, res) => {
  const listing = db.listings.find((l) => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  if (listing.status === 'Removed' || listing.moderation?.state === 'Removed') {
    return res.status(409).json({ error: 'This listing has already been removed.' });
  }
  const { durationMinutes, reason } = req.body;
  const mins = Number(durationMinutes);
  if (Number.isNaN(mins) || mins < 15 || mins > 1440) {
    return res.status(400).json({ error: 'Suspension must be between 15 minutes and 24 hours.' });
  }
  const errMsg = validateModReason(reason);
  if (errMsg) return res.status(400).json({ error: errMsg });

  const prevState = listing.moderation?.state || 'Active';
  const suspendedUntil = new Date(Date.now() + mins * 60 * 1000).toISOString();
  listing.moderation = {
    ...listing.moderation,
    state: 'Suspended',
    reason: reason.trim(),
    suspendedUntil,
    updatedAt: new Date().toISOString(),
    updatedBy: req.user.id
  };

  audit(req.user, 'suspend', listing, reason.trim(), prevState, 'Suspended');
  db.notifications.unshift({
    id: `notif-${crypto.randomUUID().slice(0, 8)}`,
    userId: listing.sellerId,
    title: 'Stall Suspended',
    message: `"${listing.title}" suspended until ${new Date(suspendedUntil).toLocaleTimeString()}. Reason: ${reason.trim()}`,
    read: false,
    createdAt: new Date().toISOString()
  });
  saveStore();
  res.json({ listing: enrichListing(listing) });
});

app.post('/api/mod/listings/:id/mute', authMiddleware, requireModerator, (req, res) => {
  const listing = db.listings.find((l) => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  if (listing.status === 'Removed' || listing.moderation?.state === 'Removed') {
    return res.status(409).json({ error: 'This listing has already been removed.' });
  }
  const { muted, reason } = req.body;
  const errMsg = validateModReason(reason);
  if (errMsg) return res.status(400).json({ error: errMsg });

  const prevState = listing.moderation?.state || 'Active';
  const newState = muted === false ? 'Active' : 'Muted';
  listing.moderation = {
    ...listing.moderation,
    state: newState,
    reason: reason.trim(),
    suspendedUntil: null,
    updatedAt: new Date().toISOString(),
    updatedBy: req.user.id
  };

  audit(req.user, muted === false ? 'unmute' : 'mute', listing, reason.trim(), prevState, newState);
  db.notifications.unshift({
    id: `notif-${crypto.randomUUID().slice(0, 8)}`,
    userId: listing.sellerId,
    title: muted === false ? 'Stall Unmuted' : 'Stall Muted',
    message: `"${listing.title}" was ${muted === false ? 'unmuted' : 'muted'}. Reason: ${reason.trim()}`,
    read: false,
    createdAt: new Date().toISOString()
  });
  saveStore();
  res.json({ listing: enrichListing(listing) });
});

app.patch('/api/mod/reports/:id', authMiddleware, requireModerator, (req, res) => {
  const report = db.reports.find((r) => r.id === req.params.id);
  if (!report) return res.status(404).json({ error: 'Report not found.' });
  const { action, reason } = req.body; // 'approve' | 'dismiss' | 'remove_listing'
  const errMsg = validateModReason(reason || 'Moderator reviewed report');
  if (errMsg) return res.status(400).json({ error: errMsg });

  const listing = db.listings.find((l) => l.id === report.listingId);
  if (action === 'remove_listing' && listing) {
    const prevState = listing.moderation?.state || 'Active';
    listing.status = 'Removed';
    listing.moderation = {
      ...listing.moderation,
      state: 'Removed',
      reason: reason.trim(),
      updatedAt: new Date().toISOString(),
      updatedBy: req.user.id
    };
    report.status = 'Resolved (Listing Removed)';
    audit(req.user, 'remove', listing, reason.trim(), prevState, 'Removed');
  } else {
    if (listing) {
      listing.moderation = {
        ...listing.moderation,
        flagged: false,
        flagClearedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        updatedBy: req.user.id
      };
      audit(req.user, 'clear_flag', listing, reason.trim(), 'Flagged', listing.moderation.state);
    }
    report.status = action === 'approve' ? 'Approved (Flag Cleared)' : 'Dismissed';
  }
  saveStore();
  res.json({ report });
});

// Clear stale flag directly on a listing (FR-MOD-10)
app.post('/api/mod/listings/:id/clear-flag', authMiddleware, requireModerator, (req, res) => {
  const listing = db.listings.find((l) => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'Listing not found.' });
  const { reason } = req.body;
  const errMsg = validateModReason(reason);
  if (errMsg) return res.status(400).json({ error: errMsg });

  listing.moderation = {
    ...listing.moderation,
    flagged: false,
    flagClearedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    updatedBy: req.user.id
  };
  audit(req.user, 'clear_flag', listing, reason.trim(), 'Flagged', listing.moderation.state);
  saveStore();
  res.json({ listing: enrichListing(listing) });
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

// Reset demo data (FR-SEED-07)
app.post('/api/demo/reset', (_req, res) => {
  db = ensureStoreShape(createInitialData());
  saveStore();
  res.json({ ok: true });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Vendor2U API running on http://localhost:${PORT}`);
  });
}

export default app;
