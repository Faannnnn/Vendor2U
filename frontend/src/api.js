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

  getListings: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    });
    return request(`/listings?${qs.toString()}`);
  },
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

  getReservations: () => request('/reservations'),
  createReservation: (payload) => request('/reservations', { method: 'POST', body: JSON.stringify(payload) }),
  updateReservation: (id, status) =>
    request(`/reservations/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  getEnquiries: () => request('/enquiries'),
  createEnquiry: (payload) => request('/enquiries', { method: 'POST', body: JSON.stringify(payload) }),
  replyEnquiry: (id, reply) =>
    request(`/enquiries/${id}/reply`, { method: 'PATCH', body: JSON.stringify({ reply }) }),

  getReports: () => request('/reports'),
  createReport: (payload) => request('/reports', { method: 'POST', body: JSON.stringify(payload) }),
  resolveReport: (id, action) =>
    request(`/reports/${id}`, { method: 'PATCH', body: JSON.stringify({ action }) }),

  getNotifications: () => request('/notifications'),
  markAllNotificationsRead: () => request('/notifications/read-all', { method: 'POST' }),
  resetDemo: () => request('/demo/reset', { method: 'POST' })
};
