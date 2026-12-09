export const translations = {
  en: {
    appTagline: 'UMS Campus Live & Passive Marketplace',
    discover: 'Discover',
    sellerStudio: 'Seller Studio',
    inbox: 'Inbox',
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
    reservePickup: 'Reserve Selected Items',
    sendEnquiry: 'Direct Enquiry',
    reportListing: 'Report Listing',
    activityTimeline: 'Activity History',
    activityEmpty: 'No activity recorded yet for your account.',
    stallsHere: 'stalls at this location',
    selectItemsHint: 'Select items & quantities below:',
    chatQuickReplies: ['Still available?', 'On my way to Anjung Siswa', 'Can you hold 1 for me?'],
    chatPlaceholder: 'Type a message (Enter to send)...',
    chatSend: 'Send',
    chatEmpty: 'Select a conversation or tap Direct Enquiry on any stall.',
    chatReconnecting: 'Reconnecting…',
    chatJumpLatest: 'Jump to latest',
    chatMutedBanner: 'Your stall is muted. You cannot reply until a moderator restores it.',
    modConsoleTitle: 'Moderation & Trust Console',
    modAuditTitle: 'Moderator Audit Trail',
    modStaleQueue: 'Stale-Flag Queue (>45m)',
    itemsEditorTitle: 'Stall Items',
    prefillDemo: 'Prefill Demo',
    selectSamplePhoto: 'Select Sample Photo',
    clearPhoto: 'Remove Photo',
    useMyGps: 'Use My GPS',
    locatingGps: 'Locating...',
    nearPrefix: 'Near',
    pinOutsideBounds: 'Pin must be inside the UMS campus area.',
    addAnotherItem: '+ Add Another Item',
    priceRangePreview: 'Computed price range',
    duplicateItemWarning: 'Two items share the same name.',
    lastRowGuard: 'At least one item is required.',
    visibleToBuyers: 'Visible to buyers',
    notVisibleToBuyers: 'Not visible',
    manageItems: 'Manage items'
  },
  ms: {
    appTagline: 'Pasaran Kampus Langsung & Pasif UMS',
    discover: 'Teroka',
    sellerStudio: 'Studio Penjual',
    inbox: 'Peti Masuk',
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
    reservePickup: 'Tempah Item Dipilih',
    sendEnquiry: 'Pertanyaan Terus',
    reportListing: 'Lapor Iklan',
    activityTimeline: 'Sejarah Aktiviti',
    activityEmpty: 'Tiada aktiviti direkodkan lagi untuk akaun anda.',
    stallsHere: 'gerai di lokasi ini',
    selectItemsHint: 'Pilih item & kuantiti di bawah:',
    chatQuickReplies: ['Masih ada lagi?', 'Saya dalam perjalanan ke Anjung Siswa', 'Boleh simpan 1 untuk saya?'],
    chatPlaceholder: 'Taip mesej (Enter untuk hantar)...',
    chatSend: 'Hantar',
    chatEmpty: 'Pilih perbualan atau tekan Pertanyaan Terus pada mana-mana gerai.',
    chatReconnecting: 'Menyambung semula…',
    chatJumpLatest: 'Lompat ke terkini',
    chatMutedBanner: 'Gerai anda dibisukan. Anda tidak boleh membalas sehingga moderator memulihkannya.',
    modConsoleTitle: 'Konsol Moderasi & Kepercayaan',
    modAuditTitle: 'Jejak Audit Moderator',
    modStaleQueue: 'Baris Gilir Status Lama (>45m)',
    itemsEditorTitle: 'Item Gerai',
    prefillDemo: 'Isi Data Demo',
    selectSamplePhoto: 'Pilih Foto Contoh',
    clearPhoto: 'Buang Foto',
    useMyGps: 'Guna GPS Saya',
    locatingGps: 'Mengesan...',
    nearPrefix: 'Berhampiran',
    pinOutsideBounds: 'Pin mesti berada dalam kawasan kampus UMS.',
    addAnotherItem: '+ Tambah Item Lain',
    priceRangePreview: 'Julat harga dikira',
    duplicateItemWarning: 'Dua item mempunyai nama yang sama.',
    lastRowGuard: 'Sekurang-kurangnya satu item diperlukan.',
    visibleToBuyers: 'Kelihatan kepada pembeli',
    notVisibleToBuyers: 'Tidak kelihatan',
    manageItems: 'Urus item'
  }
};

export function tr(lang, key) {
  return translations[lang]?.[key] ?? translations.en[key] ?? key;
}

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
