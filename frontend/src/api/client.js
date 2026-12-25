const BASE_URL = import.meta.env.PROD ? "/api" : "http://localhost:8000";

export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  const contentType = res.headers.get("content-type") || "";
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const detail = Array.isArray(data?.detail)
      ? data.detail[0]?.msg || `Request failed (${res.status})`
      : data?.detail;
    const error = new Error(detail || `Request failed (${res.status})`);
    error.status = res.status;
    throw error;
  }

  if (data === null && contentType.includes("text/html")) {
    throw new Error("API returned HTML instead of JSON. Check your /api proxy configuration.");
  }

  return data;
}
