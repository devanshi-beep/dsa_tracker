const rawBase = (import.meta.env.VITE_API_URL || '/api').trim().replace(/\/+$/, '');
const API_BASE = rawBase.startsWith('http') && !rawBase.endsWith('/api') ? `${rawBase}/api` : rawBase;

export function getToken() {
  try {
    return localStorage.getItem('algopulse-token');
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem('algopulse-token', token);
    else localStorage.removeItem('algopulse-token');
  } catch {
    // ignore storage errors
  }
}

async function request(path, { method = 'GET', body, params } = {}) {
  let url = `${API_BASE}${path}`;
  if (params) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') query.append(k, String(v));
    });
    const qs = query.toString();
    if (qs) url += `?${qs}`;
  }

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const headers = isFormData ? {} : { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  auth: {
    register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
    login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
    forgotPassword: (payload) => request('/auth/forgot-password', { method: 'POST', body: payload }),
    resetPassword: (payload) => request('/auth/reset-password', { method: 'POST', body: payload }),
    changePassword: (payload) => request('/auth/password', { method: 'PATCH', body: payload }),
    me: () => request('/auth/me'),
    updateProfile: (payload) => request('/auth/profile', { method: 'PATCH', body: payload }),
  },
  problems: {
    dashboard: () => request('/problems/summary/dashboard'),
    list: (params) => request('/problems', { params }),
    get: (id) => request(`/problems/${id}`),
    create: (payload) => request('/problems', { method: 'POST', body: payload }),
    update: (id, payload) => request(`/problems/${id}`, { method: 'PUT', body: payload }),
    toggleRevision: (id, payload = {}) =>
      request(`/problems/${id}/revision`, { method: 'PATCH', body: payload }),
    remove: (id) => request(`/problems/${id}`, { method: 'DELETE' }),
    addApproach: (id, payload) =>
      request(`/problems/${id}/approaches`, { method: 'POST', body: payload }),
    updateApproach: (id, approachId, payload) =>
      request(`/problems/${id}/approaches/${approachId}`, { method: 'PUT', body: payload }),
    deleteApproach: (id, approachId) =>
      request(`/problems/${id}/approaches/${approachId}`, { method: 'DELETE' }),
    reorderApproaches: (id, order) =>
      request(`/problems/${id}/approaches/reorder`, { method: 'PATCH', body: { order } }),
  },
  topics: {
    summary: () => request('/topics/summary'),
    create: (payload) => request('/topics', { method: 'POST', body: payload }),
    remove: (id) => request(`/topics/${id}`, { method: 'DELETE' }),
  },
  ai: {
    status: () => request('/ai/status'),
    conversations: (problemId) =>
      request('/ai/conversations', { params: problemId ? { problemId } : undefined }),
    getConversation: (id) => request(`/ai/conversations/${id}`),
    chat: (payload) => request('/ai/chat', { method: 'POST', body: payload }),
    deleteConversation: (id) => request(`/ai/conversations/${id}`, { method: 'DELETE' }),
  },
};
