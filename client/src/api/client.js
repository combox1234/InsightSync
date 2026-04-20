const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";
const TOKEN_KEY = "insightsync_token";

let token = localStorage.getItem(TOKEN_KEY) || "";

export function setAuthToken(nextToken) {
  token = nextToken || "";
  if (!nextToken) {
    localStorage.removeItem(TOKEN_KEY);
    return;
  }
  localStorage.setItem(TOKEN_KEY, nextToken);
}

export function getAuthToken() {
  return token;
}

class ApiHttpError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.name = "ApiHttpError";
    this.status = status;
    this.details = details;
  }
}

async function request(path, options = {}) {
  const { method = "GET", body, signal } = options;
  const headers = {
    "Content-Type": "application/json"
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    credentials: "include",
    signal
  });

  let payload = {};
  try {
    payload = await response.json();
  } catch {
    payload = {};
  }

  if (!response.ok) {
    throw new ApiHttpError(
      payload.message || `Request failed with status ${response.status}`,
      response.status,
      payload.details || null
    );
  }

  return payload;
}

export const api = {
  auth: {
    register: (body) => request("/auth/register", { method: "POST", body }),
    login: (body) => request("/auth/login", { method: "POST", body }),
    me: () => request("/auth/me"),
    logout: () => request("/auth/logout", { method: "POST" })
  },
  dashboard: {
    get: () => request("/dashboard")
  },
  analytics: {
    get: (query = "") => request(`/analytics${query ? `?${query}` : ""}`)
  },
  reports: {
    list: () => request("/reports"),
    create: (body) => request("/reports", { method: "POST", body })
  },
  integrations: {
    list: () => request("/integrations"),
    update: (id, action) => request(`/integrations/${id}`, { method: "PATCH", body: { action } })
  },
  notifications: {
    list: () => request("/notifications"),
    read: (id) => request(`/notifications/${id}/read`, { method: "PATCH" }),
    readAll: () => request("/notifications/read-all", { method: "PATCH" })
  },
  profile: {
    get: () => request("/profile"),
    update: (body) => request("/profile", { method: "PUT", body })
  }
};

export { ApiHttpError };

