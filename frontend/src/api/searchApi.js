import { apiFetch } from "./client";

export async function searchRestaurants({ q = "", address = "" } = {}) {
  const params = new URLSearchParams();
  if (q) params.append("q", q);
  if (address) params.append("address", address);

  return apiFetch(`/search?${params.toString()}`);
}
