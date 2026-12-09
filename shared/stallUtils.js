/**
 * Shared stall item & status derivation helpers (CON-TECH-07, FR-ITEM-06, FR-ITEM-10).
 * Used identically by both backend/server.js and frontend components.
 */

export function getEffectiveItems(listing) {
  if (!listing) return [];
  if (Array.isArray(listing.items) && listing.items.length > 0) {
    return listing.items.map((item) => ({
      ...item,
      price: Number(item.price || 0),
      stock: Math.max(0, parseInt(item.stock ?? 0, 10)),
      isAvailable: Boolean(item.isAvailable) && parseInt(item.stock ?? 0, 10) > 0
    }));
  }
  const isSoldOut = listing.stockStatus === 'Sold Out';
  const isLow = listing.stockStatus === 'Low Stock';
  return [
    {
      id: `legacy-${listing.id}`,
      name: listing.title || 'Item',
      price: Number(listing.price || 0),
      stock: isSoldOut ? 0 : isLow ? 2 : 10,
      isAvailable: !isSoldOut,
      legacy: true
    }
  ];
}

export function deriveStallStatus(listing) {
  const items = getEffectiveItems(listing);
  if (items.length === 0) {
    return {
      stockStatus: 'Sold Out',
      price: Number(listing?.price || 0),
      priceLabel: `RM ${Number(listing?.price || 0).toFixed(2)}`
    };
  }

  const availableItems = items.filter((it) => it.isAvailable && it.stock > 0);
  let stockStatus = 'Available';
  if (availableItems.length === 0) {
    stockStatus = 'Sold Out';
  } else {
    const totalAvailableStock = availableItems.reduce((sum, it) => sum + it.stock, 0);
    const hasLowItem = availableItems.some((it) => it.stock <= 2);
    if (totalAvailableStock <= 5 || hasLowItem) {
      stockStatus = 'Low Stock';
    }
  }

  const prices = items.map((it) => Number(it.price || 0));
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceLabel =
    minPrice === maxPrice
      ? `RM ${minPrice.toFixed(2)}`
      : `RM ${minPrice.toFixed(2)} – RM ${maxPrice.toFixed(2)}`;

  return {
    stockStatus,
    price: minPrice,
    priceLabel
  };
}

export const PIN_PROXIMITY_PX = 5;

function remainingBoostMs(listing, nowMs) {
  if (!listing?.isBoosted || !listing?.boostedUntil) return 0;
  const end = Date.parse(listing.boostedUntil);
  if (!Number.isFinite(end)) return 0;
  return Math.max(0, end - nowMs);
}

/**
 * Deterministic primary-pin election comparator (FR-PIN-14):
 * 1. Peak Boost active
 * 2. Longer remaining boost time
 * 3. Smaller distanceMeters (when both non-null)
 * 4. Most recent lastUpdatedAt
 * 5. Lexicographic id
 */
export function comparePinPriority(a, b, nowMs = Date.now()) {
  const aBoost = Boolean(a?.isBoosted);
  const bBoost = Boolean(b?.isBoosted);
  if (aBoost !== bBoost) return aBoost ? -1 : 1;

  const aRem = remainingBoostMs(a, nowMs);
  const bRem = remainingBoostMs(b, nowMs);
  if (aRem !== bRem) return bRem - aRem;

  const aDist = a?.distanceMeters;
  const bDist = b?.distanceMeters;
  if (
    typeof aDist === 'number' &&
    Number.isFinite(aDist) &&
    typeof bDist === 'number' &&
    Number.isFinite(bDist) &&
    aDist !== bDist
  ) {
    return aDist - bDist;
  }

  const aUpdated = Date.parse(a?.lastUpdatedAt || 0) || 0;
  const bUpdated = Date.parse(b?.lastUpdatedAt || 0) || 0;
  if (aUpdated !== bUpdated) return bUpdated - aUpdated;

  return String(a?.id || '').localeCompare(String(b?.id || ''));
}

/**
 * Group listings into screen-proximity stacks (CR-07, FR-PIN-10..16, CON-18).
 * Returns [{ primary, point, members, size }] with members[0] === primary.
 */
export function buildPinStackGroups(listings, toPoint, threshold = PIN_PROXIMITY_PX, nowMs = Date.now()) {
  if (!Array.isArray(listings) || typeof toPoint !== 'function') return [];

  const points = [];
  for (const listing of listings) {
    if (!listing) continue;
    const lat = Number(listing.lat);
    const lng = Number(listing.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
    const p = toPoint([lat, lng]);
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
    points.push({ listing, p });
  }

  points.sort((a, b) => comparePinPriority(a.listing, b.listing, nowMs));

  const groups = [];
  for (const entry of points) {
    const host = groups.find((g) => {
      const dx = g.primary.p.x - entry.p.x;
      const dy = g.primary.p.y - entry.p.y;
      return Math.hypot(dx, dy) <= threshold;
    });
    if (host) {
      host.members.push(entry);
    } else {
      groups.push({ primary: entry, members: [entry] });
    }
  }

  return groups.map((g) => ({
    primary: g.primary.listing,
    point: g.primary.p,
    members: g.members.map((m) => m.listing),
    size: g.members.length
  }));
}
