import { apiFetch } from "./client";

// Overview stats
export function getAdminStats() {
  return apiFetch("/admin/stats");
}

// Users CRUD
export function getAdminUsers() {
  return apiFetch("/admin/users");
}

export function updateAdminUser(userId, payload) {
  return apiFetch(`/admin/users/${userId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteAdminUser(userId) {
  return apiFetch(`/admin/users/${userId}`, {
    method: "DELETE",
  });
}

// Restaurants CRUD
export function getAdminRestaurants() {
  return apiFetch("/admin/restaurants");
}

export function createAdminRestaurant(payload) {
  return apiFetch("/admin/restaurants", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateAdminRestaurant(restaurantId, payload) {
  return apiFetch(`/admin/restaurants/${restaurantId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteAdminRestaurant(restaurantId) {
  return apiFetch(`/admin/restaurants/${restaurantId}`, {
    method: "DELETE",
  });
}

// Restaurant Menu Moderation
export function getAdminRestaurantMenu(restaurantId) {
  return apiFetch(`/admin/restaurants/${restaurantId}/menu`);
}

export function updateAdminMenuItem(itemId, payload) {
  return apiFetch(`/admin/menu/${itemId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteAdminMenuItem(itemId) {
  return apiFetch(`/admin/menu/${itemId}`, {
    method: "DELETE",
  });
}

// Orders Oversight & CRUD
export function getAdminOrders() {
  return apiFetch("/admin/orders");
}

export function updateAdminOrderStatus(orderId, status) {
  return apiFetch(`/admin/orders/${orderId}/status`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
}

export function deleteAdminOrder(orderId) {
  return apiFetch(`/admin/orders/${orderId}`, {
    method: "DELETE",
  });
}
