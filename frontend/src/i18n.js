export const translations = {
  en: {
    appTagline: 'UMS Campus Live & Passive Marketplace',
    discover: 'Discover',
    sellerStudio: 'Seller Studio',
    orders: 'My Activity',
    admin: 'Moderation',
    searchPlaceholder: 'Search mochi, nasi lemak, calculator, FKI...',
    allModes: 'All Modes',
    liveMarket: 'Live Market',
    passiveMarket: 'Passive Market',
    allCategories: 'All Categories',
    radiusAll: 'All UMS',
    available: 'Available',
    lowStock: 'Low Stock',
    soldOut: 'Sold Out',
    staleWarning: 'Status may be stale (>45m since update)',
    boosted: 'Peak Boost',
    noSsmBadge: '0% Commission · No SSM Required',
    signIn: 'Sign In',
    signOut: 'Sign Out',
    checkInLive: 'Go Live (Check In)',
    createPassive: 'Post Passive Item',
    reservePickup: 'Reserve & Pick Pickup Slot',
    sendEnquiry: 'Send Direct Enquiry',
    reportListing: 'Report Listing'
  },
  ms: {
    appTagline: 'Pasaran Kampus Langsung & Pasif UMS',
    discover: 'Teroka',
    sellerStudio: 'Studio Penjual',
    orders: 'Aktiviti Saya',
    admin: 'Moderasi',
    searchPlaceholder: 'Cari mochi, nasi lemak, kalkulator, FKI...',
    allModes: 'Semua Mod',
    liveMarket: 'Pasaran Langsung',
    passiveMarket: 'Pasaran Pasif',
    allCategories: 'Semua Kategori',
    radiusAll: 'Seluruh UMS',
    available: 'Tersedia',
    lowStock: 'Stok Terhad',
    soldOut: 'Habis Dijual',
    staleWarning: 'Status mungkin lama (>45m tidak dikemas kini)',
    boosted: 'Lonjakan Puncak',
    noSsmBadge: '0% Komisen · Tanpa SSM',
    signIn: 'Log Masuk',
    signOut: 'Log Keluar',
    checkInLive: 'Daftar Masuk Langsung',
    createPassive: 'Iklan Pasif Baru',
    reservePickup: 'Tempah & Pilih Slot Ambil',
    sendEnquiry: 'Hantar Pertanyaan Terus',
    reportListing: 'Lapor Iklan'
  }
};

export function formatRelativeTime(isoString) {
  if (!isoString) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoString).getTime()) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

export function formatCountdown(isoString) {
  if (!isoString) return '';
  const ms = new Date(isoString).getTime() - Date.now();
  if (ms <= 0) return 'Expired';
  const totalMin = Math.floor(ms / 60000);
  const hrs = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  if (hrs >= 24) return `${Math.floor(hrs / 24)}d left`;
  return hrs > 0 ? `${hrs}h ${mins}m left` : `${mins}m left`;
}

export function formatDistance(meters) {
  if (meters === null || meters === undefined) return null;
  if (meters < 1000) return `${meters}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}
