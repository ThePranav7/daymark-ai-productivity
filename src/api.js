export const isDemoMode = import.meta.env.VITE_DEMO_MODE !== "false";
const tokenKey = "daymark.api.token";

export function getToken() {
  return window.localStorage.getItem(tokenKey);
}

export function setToken(token) {
  if (token) window.localStorage.setItem(tokenKey, token);
  else window.localStorage.removeItem(tokenKey);
}

export async function request(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has("content-type")) headers.set("content-type", "application/json");
  const token = getToken();
  if (token) headers.set("authorization", "Bearer " + token);
  let response;
  try {
    response = await fetch("/api/v1" + path, { ...options, headers });
  } catch {
    throw new Error("Could not reach Daymark's API. Check the server and try again.");
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body?.error?.message || "Something went wrong. Please try again.");
    error.code = body?.error?.code;
    error.status = response.status;
    throw error;
  }
  return body;
}

export const api = {
  register: (payload) => request("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload) => request("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  listTasks: () => request("/tasks"),
  createTask: (payload) => request("/tasks", { method: "POST", body: JSON.stringify(payload) }),
  updateTask: (id, payload) => request("/tasks/" + encodeURIComponent(id), { method: "PATCH", body: JSON.stringify(payload) }),
  deleteTask: (id) => request("/tasks/" + encodeURIComponent(id), { method: "DELETE" }),
  assist: (payload) => request("/ai/assist", { method: "POST", body: JSON.stringify(payload) }),
};
