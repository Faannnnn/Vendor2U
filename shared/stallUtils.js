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
