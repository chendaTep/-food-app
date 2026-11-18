const API_URL = "http://localhost:8000";

export async function searchRestaurants({ q = "", address = "" } = {}) {
  const params = new URLSearchParams();
  if (q) params.append("q", q);
  if (address) params.append("address", address);

  const response = await fetch(`${API_URL}/search?${params.toString()}`);

  if (!response.ok) {
    throw new Error("Search failed. Please try again.");
  }

  return response.json();
}