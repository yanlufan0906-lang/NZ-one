const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8080').replace(/\/$/, '');
const API_TIMEOUT_MS = Number(import.meta.env.VITE_API_TIMEOUT_MS || 10000);

const AUTH_STORAGE_KEY = 'nz-one-auth';
const LEGACY_LOGIN_KEY = 'nz-one-login';

export class ApiError extends Error {
  constructor(message, { status, code, body, network = false } = {}) {
    super(message || 'API request failed');
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.body = body;
    this.network = network;
  }
}

export function getApiBaseUrl() {
  return API_BASE_URL;
}

export function getStoredAuth() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || 'null');
  } catch {
    return null;
  }
}

export function getAccessToken() {
  return getStoredAuth()?.accessToken || null;
}

export function saveAuth(session) {
  const auth = {
    accessToken: session.access_token,
    refreshToken: session.refresh_token,
    sessionId: session.session_id,
    user: session.user,
    savedAt: new Date().toISOString()
  };
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
  localStorage.setItem(LEGACY_LOGIN_KEY, 'true');
  return auth;
}

export function enterDemoMode() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  localStorage.setItem(LEGACY_LOGIN_KEY, 'true');
}

export function clearAuth() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  localStorage.removeItem(LEGACY_LOGIN_KEY);
}

export function isAuthenticated() {
  return Boolean(getAccessToken()) || localStorage.getItem(LEGACY_LOGIN_KEY) === 'true';
}

export function isDemoMode() {
  return !getAccessToken() && localStorage.getItem(LEGACY_LOGIN_KEY) === 'true';
}

function buildUrl(path, query) {
  const url = new URL(`${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`);
  Object.entries(query || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, value);
    }
  });
  return url.toString();
}

function buildBody(body, headers) {
  if (body === undefined || body === null) return undefined;
  if (body instanceof FormData) return body;
  headers.set('Content-Type', 'application/json');
  return JSON.stringify(body);
}

async function parseBody(response) {
  if (response.status === 204) return null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }
  if (contentType.includes('text/')) return response.text();
  return response.blob();
}

function getErrorMessage(error, path) {
  if (error?.name === 'AbortError') {
    return `API request timed out after ${API_TIMEOUT_MS / 1000}s: ${path}`;
  }
  if (error instanceof TypeError) {
    return `Cannot reach API at ${API_BASE_URL}. Check that the backend is running and CORS is enabled.`;
  }
  return error?.message || `Cannot reach API at ${API_BASE_URL}`;
}

export async function apiRequest(path, { method = 'GET', query, body, headers = {}, auth = true, timeoutMs = API_TIMEOUT_MS } = {}) {
  const requestHeaders = new Headers(headers);
  requestHeaders.set('Accept', 'application/json');

  const token = getAccessToken();
  if (auth && token) {
    requestHeaders.set('Authorization', `Bearer ${token}`);
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers: requestHeaders,
      body: buildBody(body, requestHeaders),
      signal: controller.signal
    });
  } catch (error) {
    throw new ApiError(getErrorMessage(error, path), { status: 0, network: true, body: error });
  } finally {
    window.clearTimeout(timeoutId);
  }

  const parsedBody = await parseBody(response);

  if (!response.ok) {
    if (response.status === 401) localStorage.removeItem(AUTH_STORAGE_KEY);
    const message = parsedBody?.message || parsedBody?.error || `Request failed with status ${response.status}`;
    throw new ApiError(message, { status: response.status, code: parsedBody?.code, body: parsedBody });
  }

  return parsedBody;
}

export const api = {
  get: (path, options) => apiRequest(path, { ...options, method: 'GET' }),
  post: (path, body, options) => apiRequest(path, { ...options, method: 'POST', body }),
  put: (path, body, options) => apiRequest(path, { ...options, method: 'PUT', body }),
  delete: (path, options) => apiRequest(path, { ...options, method: 'DELETE' })
};
