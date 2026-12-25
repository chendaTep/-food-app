import { apiFetch } from "./client";

export function submitOwnerApplication(data) {
  return apiFetch("/owner-applications", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function getMyOwnerApplications() {
  return apiFetch("/owner-applications/my");
}

export function getAllOwnerApplications() {
  return apiFetch("/owner-applications");
}

export function approveOwnerApplication(applicationId) {
  return apiFetch(`/owner-applications/${applicationId}/approve`, {
    method: "PUT",
  });
}

export function rejectOwnerApplication(applicationId) {
  return apiFetch(`/owner-applications/${applicationId}/reject`, {
    method: "PUT",
  });
}

export function deleteOwnerApplication(applicationId) {
  return apiFetch(`/owner-applications/${applicationId}`, {
    method: "DELETE",
  });
}
