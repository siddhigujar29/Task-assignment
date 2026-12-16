const API_BASE = import.meta.env.VITE_API_URL || '/api'
const STORAGE_KEY = 'taskflow_auth'

let unauthorizedHandler = null
let refreshPromise = null

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

export function getStoredAuth() {
  const raw = localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY)
  if (!raw) return null

  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function saveStoredAuth(authData, rememberMe) {
  clearStoredAuth()
  const storage = rememberMe ? localStorage : sessionStorage
  storage.setItem(STORAGE_KEY, JSON.stringify({ ...authData, rememberMe: Boolean(rememberMe) }))
}

export function clearStoredAuth() {
  localStorage.removeItem(STORAGE_KEY)
  sessionStorage.removeItem(STORAGE_KEY)
}

async function parseResponse(response) {
  const contentType = response.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    return null
  }

  return response.json().catch(() => null)
}

async function refreshAccessToken() {
  if (refreshPromise) {
    return refreshPromise
  }

  const stored = getStoredAuth()
  if (!stored?.refreshToken) {
    return null
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ refreshToken: stored.refreshToken }),
      })

      const body = await parseResponse(response)
      if (!response.ok || !body?.data?.accessToken) {
        clearStoredAuth()
        if (unauthorizedHandler) unauthorizedHandler()
        return null
      }

      const updated = {
        accessToken: body.data.accessToken,
        refreshToken: body.data.refreshToken,
        user: body.data.user,
      }
      saveStoredAuth(updated, stored.rememberMe)
      return updated.accessToken
    } catch {
      return null
    } finally {
      refreshPromise = null
    }
  })()

  return refreshPromise
}

export async function apiRequest(path, options = {}, retryOn401 = true) {
  const stored = getStoredAuth()
  const headers = {
    Accept: 'application/json',
    ...options.headers,
  }

  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }

  if (stored?.accessToken) {
    headers.Authorization = `Bearer ${stored.accessToken}`
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    body: options.body && typeof options.body !== 'string' ? JSON.stringify(options.body) : options.body,
  })

  if (response.status === 401 && retryOn401 && !path.startsWith('/auth/login') && !path.startsWith('/auth/refresh')) {
    const newToken = await refreshAccessToken()
    if (newToken) {
      return apiRequest(path, options, false)
    }

    clearStoredAuth()
    if (unauthorizedHandler) unauthorizedHandler()
  }

  const body = await parseResponse(response)
  if (!response.ok) {
    const error = new Error(body?.message || `Request failed with status ${response.status}.`)
    error.status = response.status
    error.data = body
    throw error
  }

  return body
}

export const authApi = {
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: payload }, false),
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: payload }, false),
  logout: (refreshToken) => apiRequest('/auth/logout', { method: 'POST', body: { refreshToken } }, false),
  me: () => apiRequest('/auth/me'),
  forgotPassword: (email) => apiRequest('/auth/forgot-password', { method: 'POST', body: { email } }, false),
  resetPassword: (payload) => apiRequest('/auth/reset-password', { method: 'POST', body: payload }, false),
}

export const tasksApi = {
  list: (scope = 'all') => apiRequest(`/tasks?scope=${encodeURIComponent(scope)}`),
  create: (payload) => apiRequest('/tasks', { method: 'POST', body: payload }),
  update: (id, payload) => apiRequest(`/tasks/${id}`, { method: 'PUT', body: payload }),
  updateStatus: (id, status) => apiRequest(`/tasks/${id}/status`, { method: 'PATCH', body: { status } }),
  remove: (id) => apiRequest(`/tasks/${id}`, { method: 'DELETE' }),
}

export const usersApi = {
  list: () => apiRequest('/users'),
  update: (id, payload) => apiRequest(`/users/${id}`, { method: 'PUT', body: payload }),
  remove: (id) => apiRequest(`/users/${id}`, { method: 'DELETE' }),
}

export const auditApi = {
  list: (limit = 50) => apiRequest(`/audit-logs?limit=${limit}`),
}
