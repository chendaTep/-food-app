import { apiFetch } from "./client";

export function getProfile() {
  return apiFetch("/users/me");
}

export function updateProfile(data) {
  return apiFetch("/users/me", {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function changePassword(data) {
  return apiFetch("/users/me/password", {
    method: "PUT",
    body: JSON.stringify(data),
  });
}