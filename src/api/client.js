// Thin fetch wrapper: base URL, auth handling, error normalization.
// Every other api/*.js file (repositories.js, skills.js, etc.) calls
// through this instead of using fetch directly.

export const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

// Auth handoff: the backend OAuth callback returns a single-use code exchanged for a JWT that the frontend
// holds in localStorage and attaches as `Authorization: Bearer <jwt>` on
// every request. The GitHub access token never touches the frontend.
const AUTH_TOKEN_KEY = "aevor.jwt";
export const SESSION_CHANGED = "aevor:session-changed";
let suppressed = false;

function getAuthToken() {
  if (suppressed) return null;
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

function setAuthToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(AUTH_TOKEN_KEY, token);
      suppressed = false;
    } else {
      suppressed = true;
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
    }
    window.dispatchEvent(new Event(SESSION_CHANGED));
    return true;
  } catch {
    if (!token) { suppressed = true; window.dispatchEvent(new Event(SESSION_CHANGED)); }
    return false;
  }
}

function clearAuthToken() {
  setAuthToken(null);
}

class ApiError extends Error {
  constructor(message, status, body) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

async function request(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch {
    throw new ApiError("Network error — check your connection or the API is down.", 0, null);
  }

  const text = await response.text();
  let body = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }

  if (!response.ok) {
    // Only the Platform authentication middleware's 401 expires our session;
    // an upstream GitHub credential failure is a separate permission problem.
    if (response.status === 401 && body?.error === "unauthorized" && token && getAuthToken() === token) {
      clearAuthToken();
    }
    const message =
      (body && typeof body === "object" && body.message) ||
      `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, body);
  }

  return body;
}

export const apiClient = {
  get: (path) => request(path, { method: "GET" }),
  post: (path, data) => request(path, { method: "POST", body: JSON.stringify(data) }),
  put: (path, data) => request(path, { method: "PUT", body: JSON.stringify(data) }),
  delete: (path) => request(path, { method: "DELETE" }),
};

export { ApiError, getAuthToken, setAuthToken, clearAuthToken };
