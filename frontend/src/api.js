const TOKEN_KEY = 'v2u_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };
  const res = await fetch(`/api${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getLandmarks: () => request('/landmarks'),
  getDemoAccounts: () => request('/auth/demo-accounts'),
  demoLogin: (userId) => request('/auth/demo-login', { method: 'POST', body: JSON.stringify({ userId }) }),
  login: (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
  updateProfile: (payload) => request('/auth/profile', { method: 'PATCH', body: JSON.stringify(payload) }),
  resetPassword: (email, newPassword) =>
    request('/auth/reset-password', { method: 'POST', body: JSON.stringify({ email, newPassword }) }),

  // Activity Log (SWI-05)
  getActivities: () => request('/activities'),
  // Combined per-user bootstrap (activities, reservations, chats, notifications, own listings)
  sync: () => request('/sync'),

  // Listings & Items (SWI-16..19)
  getListings: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    });
    return request(`/listings?${qs.toString()}`);
  },
  getListing: (id) => request(`/listings/${id}`),
  createListing: (payload) => request('/listings', { method: 'POST', body: JSON.stringify(payload) }),
  updateListing: (id, payload) => request(`/listings/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteListing: (id) => request(`/listings/${id}`, { method: 'DELETE' }),
  updateStock: (id, stockStatus) =>
    request(`/listings/${id}/stock`, { method: 'PATCH', body: JSON.stringify({ stockStatus }) }),
  updateLocation: (id, payload) =>
    request(`/listings/${id}/location`, { method: 'PATCH', body: JSON.stringify(payload) }),
  boostListing: (id, tier) =>
    request(`/listings/${id}/boost`, { method: 'POST', body: JSON.stringify({ tier }) }),
  followListing: (id) => request(`/listings/${id}/follow`, { method: 'POST' }),

  addItem: (listingId, payload) =>
    request(`/listings/${listingId}/items`, { method: 'POST', body: JSON.stringify(payload) }),
  updateItem: (listingId, itemId, payload) =>
    request(`/listings/${listingId}/items/${itemId}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteItem: (listingId, itemId) =>
    request(`/listings/${listingId}/items/${itemId}`, { method: 'DELETE' }),
  adjustItemStock: (listingId, itemId, delta) =>
    request(`/listings/${listingId}/items/${itemId}/stock`, { method: 'PATCH', body: JSON.stringify({ delta }) }),

  // Reservations (SWI-20)
  getReservations: () => request('/reservations'),
  createReservation: (payload) => request('/reservations', { method: 'POST', body: JSON.stringify(payload) }),
  updateReservation: (id, status) =>
    request(`/reservations/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  // Chat Console (SWI-11..15)
  getChats: () => request('/chats'),
  openChat: (listingId, itemContext = []) =>
    request('/chats', { method: 'POST', body: JSON.stringify({ listingId, itemContext }) }),
  getChatMessages: (chatId, since) => {
    const qs = since ? `?since=${encodeURIComponent(since)}` : '';
    return request(`/chats/${chatId}/messages${qs}`);
  },
  sendChatMessage: (chatId, body) =>
    request(`/chats/${chatId}/messages`, { method: 'POST', body: JSON.stringify({ body }) }),
  markChatRead: (chatId) => request(`/chats/${chatId}/read`, { method: 'POST' }),

  // Legacy enquiries
  getEnquiries: () => request('/enquiries'),

  // Moderation (SWI-06..10)
  getReports: () => request('/reports'),
  createReport: (payload) => request('/reports', { method: 'POST', body: JSON.stringify(payload) }),
  getModListings: () => request('/mod/listings'),
  setListingVisibility: (id, action, reason) =>
    request(`/mod/listings/${id}/visibility`, { method: 'PATCH', body: JSON.stringify({ action, reason }) }),
  suspendListing: (id, durationMinutes, reason) =>
    request(`/mod/listings/${id}/suspend`, { method: 'POST', body: JSON.stringify({ durationMinutes, reason }) }),
  muteListing: (id, muted, reason) =>
    request(`/mod/listings/${id}/mute`, { method: 'POST', body: JSON.stringify({ muted, reason }) }),
  resolveModReport: (id, action, reason) =>
    request(`/mod/reports/${id}`, { method: 'PATCH', body: JSON.stringify({ action, reason }) }),
  clearListingFlag: (id, reason) =>
    request(`/mod/listings/${id}/clear-flag`, { method: 'POST', body: JSON.stringify({ reason }) }),
  getAuditLog: () => request('/audit'),

  getNotifications: () => request('/notifications'),
  markAllNotificationsRead: () => request('/notifications/read-all', { method: 'POST' }),
  resetDemo: () => request('/demo/reset', { method: 'POST' })
};
