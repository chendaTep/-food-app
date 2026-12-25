import { useState } from "react";
import {
  createAdminRestaurant,
  deleteAdminMenuItem,
  deleteAdminRestaurant,
  getAdminRestaurantMenu,
  updateAdminMenuItem,
  updateAdminRestaurant,
} from "../../api/adminApi";
import ConfirmModal from "../../components/ConfirmModal";

const EMPTY_FORM = {
  name: "",
  description: "",
  address: "",
  phone: "",
  image_url: "",
  owner_id: "",
  is_active: true,
};

export default function AdminRestaurantsTab({
  restaurants,
  users,
  onDataChanged,
  onNotice,
  onError,
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [busyId, setBusyId] = useState(null);

  // Create / Edit modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingRestaurant, setEditingRestaurant] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Menu moderation drawer state
  const [menuRestaurant, setMenuRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [menuLoading, setMenuLoading] = useState(false);
  const [menuBusyId, setMenuBusyId] = useState(null);
  const [deleteMenuTarget, setDeleteMenuTarget] = useState(null);

  const eligibleOwners = users.filter(
    (u) => u.role === "owner" || u.role === "admin"
  );

  function openCreateForm() {
    setEditingRestaurant(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  }

  function openEditForm(restaurant) {
    setEditingRestaurant(restaurant);
    setForm({
      name: restaurant.name || "",
      description: restaurant.description || "",
      address: restaurant.address || "",
      phone: restaurant.phone || "",
      image_url: restaurant.image_url || "",
      owner_id: String(restaurant.owner_id || ""),
      is_active: Boolean(restaurant.is_active),
    });
    setFormOpen(true);
  }

  async function handleSaveRestaurant(e) {
    e.preventDefault();
    onError("");
    onNotice("");
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      address: form.address.trim(),
      phone: form.phone.trim() || null,
      image_url: form.image_url.trim() || null,
      owner_id: form.owner_id ? Number(form.owner_id) : null,
      is_active: form.is_active,
    };

    try {
      if (editingRestaurant) {
        await updateAdminRestaurant(editingRestaurant.id, payload);
        onNotice(`Updated "${payload.name}".`);
      } else {
        await createAdminRestaurant(payload);
        onNotice(`Created restaurant "${payload.name}".`);
      }
      setFormOpen(false);
      setEditingRestaurant(null);
      await onDataChanged();
    } catch (err) {
      onError(err.message || "Failed to save restaurant.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(restaurant) {
    onError("");
    onNotice("");
    setBusyId(restaurant.id);
    try {
      const nextState = !restaurant.is_active;
      await updateAdminRestaurant(restaurant.id, { is_active: nextState });
      onNotice(
        `"${restaurant.name}" is now ${nextState ? "Active (visible on storefront)" : "Inactive (hidden from storefront)"}.`
      );
      await onDataChanged();
    } catch (err) {
      onError(err.message || "Failed to update restaurant status.");
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDeleteRestaurant() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    setBusyId(target.id);
    onError("");
    onNotice("");

    try {
      await deleteAdminRestaurant(target.id);
      if (menuRestaurant?.id === target.id) {
        setMenuRestaurant(null);
        setMenuItems([]);
      }
      onNotice(`Deleted restaurant "${target.name}".`);
      await onDataChanged();
    } catch (err) {
      onError(err.message || "Failed to delete restaurant.");
    } finally {
      setBusyId(null);
    }
  }

  async function openMenuModeration(restaurant) {
    setMenuRestaurant(restaurant);
    setMenuLoading(true);
    setMenuItems([]);
    onError("");

    try {
      const data = await getAdminRestaurantMenu(restaurant.id);
      setMenuItems(Array.isArray(data) ? data : []);
    } catch (err) {
      onError(err.message || "Failed to load restaurant menu.");
    } finally {
      setMenuLoading(false);
    }
  }

  async function handleToggleMenuAvailability(item) {
    setMenuBusyId(item.id);
    onError("");
    onNotice("");
    try {
      const updated = await updateAdminMenuItem(item.id, {
        is_available: !item.is_available,
      });
      setMenuItems((prev) =>
        prev.map((m) => (m.id === item.id ? updated : m))
      );
      onNotice(
        `Menu item "${item.name}" marked as ${updated.is_available ? "Available" : "Hidden"}.`
      );
    } catch (err) {
      onError(err.message || "Failed to update menu item.");
    } finally {
      setMenuBusyId(null);
    }
  }

  async function confirmDeleteMenuItem() {
    if (!deleteMenuTarget) return;
    const target = deleteMenuTarget;
    setDeleteMenuTarget(null);
    setMenuBusyId(target.id);
    onError("");
    onNotice("");

    try {
      await deleteAdminMenuItem(target.id);
      setMenuItems((prev) => prev.filter((m) => m.id !== target.id));
      onNotice(`Deleted menu item "${target.name}".`);
      await onDataChanged();
    } catch (err) {
      onError(err.message || "Failed to delete menu item.");
    } finally {
      setMenuBusyId(null);
    }
  }

  const query = search.trim().toLowerCase();
  const filtered = restaurants.filter((r) => {
    if (statusFilter === "active" && !r.is_active) return false;
    if (statusFilter === "inactive" && r.is_active) return false;
    if (!query) return true;
    return (
      r.name?.toLowerCase().includes(query) ||
      r.address?.toLowerCase().includes(query) ||
      r.owner_name?.toLowerCase().includes(query) ||
      r.owner_email?.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by restaurant, address, or owner..."
            className="w-full max-w-sm rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
          />

          <div className="flex gap-2">
            {[
              { key: "all", label: `All (${restaurants.length})` },
              {
                key: "active",
                label: `Active (${restaurants.filter((r) => r.is_active).length})`,
              },
              {
                key: "inactive",
                label: `Inactive (${restaurants.filter((r) => !r.is_active).length})`,
              },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  statusFilter === tab.key
                    ? "bg-orange-500 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-orange-200 hover:text-orange-600"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600"
        >
          <span>+</span> Add Restaurant
        </button>
      </div>

      {/* Restaurant Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-3xl">
            🏪
          </div>
          <h3 className="mt-4 text-lg font-bold text-slate-800">
            No matching restaurants
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Try adjusting your search or add a new restaurant.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filtered.map((r) => (
            <article
              key={r.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm transition hover:border-orange-200 hover:shadow-md"
            >
              <div className="flex gap-4 p-5">
                {r.image_url ? (
                  <img
                    src={r.image_url}
                    alt={r.name}
                    className="h-24 w-24 shrink-0 rounded-2xl object-cover"
                  />
                ) : (
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-3xl">
                    🍽️
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-lg font-extrabold text-slate-900">
                      {r.name}
                    </h3>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                        r.is_active
                          ? "border-green-200 bg-green-50 text-green-700"
                          : "border-slate-200 bg-slate-100 text-slate-600"
                      }`}
                    >
                      {r.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                    {r.description || "No description provided."}
                  </p>

                  <div className="mt-2 space-y-0.5 text-xs text-slate-500">
                    <p className="truncate">
                      👤 Owner:{" "}
                      <span className="font-semibold text-slate-700">
                        {r.owner_name || `User #${r.owner_id}`}
                      </span>
                      {r.owner_email ? ` (${r.owner_email})` : ""}
                    </p>
                    {r.address && <p className="truncate">📍 {r.address}</p>}
                  </div>
                </div>
              </div>

              {/* Counts & Actions */}
              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5">
                <div className="flex gap-3 text-xs font-semibold text-slate-500">
                  <span>🍔 {r.menu_count} items</span>
                  <span>📦 {r.orders_count} orders</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openMenuModeration(r)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-orange-300 hover:text-orange-600"
                  >
                    Menu
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditForm(r)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-orange-300 hover:text-orange-600"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    disabled={busyId === r.id}
                    onClick={() => handleToggleActive(r)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition disabled:opacity-50 ${
                      r.is_active
                        ? "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                        : "border-green-200 bg-green-50 text-green-700 hover:bg-green-100"
                    }`}
                  >
                    {r.is_active ? "Deactivate" : "Activate"}
                  </button>

                  <button
                    type="button"
                    disabled={busyId === r.id}
                    onClick={() => setDeleteTarget(r)}
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create / Edit Restaurant Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => !saving && setFormOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="text-xl font-extrabold text-slate-900">
                {editingRestaurant ? "Edit Restaurant" : "Add New Restaurant"}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveRestaurant} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Restaurant Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Munch Burger House"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Owner
                </label>
                <select
                  value={form.owner_id}
                  onChange={(e) =>
                    setForm({ ...form, owner_id: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                >
                  <option value="">Assign to me (Admin)</option>
                  {eligibleOwners.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.email}) — {u.role}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Address *
                </label>
                <input
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) =>
                    setForm({ ...form, address: e.target.value })
                  }
                  placeholder="Street & City"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="012 345 678"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Image URL
                  </label>
                  <input
                    type="text"
                    value={form.image_url}
                    onChange={(e) =>
                      setForm({ ...form, image_url: e.target.value })
                    }
                    placeholder="/images/restaurants/..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Short description of the restaurant..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                />
              </div>

              <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) =>
                    setForm({ ...form, is_active: e.target.checked })
                  }
                  className="h-4 w-4 rounded accent-orange-500"
                />
                Active (visible to customers on storefront)
              </label>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-orange-600 disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingRestaurant
                      ? "Save Changes"
                      : "Create Restaurant"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Menu Moderation Modal */}
      {menuRestaurant && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setMenuRestaurant(null)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-orange-500">
                  Menu Moderation
                </p>
                <h3 className="mt-0.5 text-xl font-extrabold text-slate-900">
                  {menuRestaurant.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setMenuRestaurant(null)}
                className="rounded-lg px-2.5 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {menuLoading ? (
                <div className="animate-pulse space-y-3">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="h-20 rounded-2xl bg-slate-100" />
                  ))}
                </div>
              ) : menuItems.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 py-12 text-center">
                  <p className="text-sm font-semibold text-slate-600">
                    This restaurant has no menu items yet.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {menuItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-center gap-3.5">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="h-14 w-14 shrink-0 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-xl">
                            🍔
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-bold text-slate-900">
                              {item.name}
                            </p>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                                item.is_available
                                  ? "bg-green-100 text-green-700"
                                  : "bg-slate-200 text-slate-600"
                              }`}
                            >
                              {item.is_available ? "Available" : "Hidden"}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">
                            ${Number(item.price).toFixed(2)}
                            {item.description ? ` · ${item.description}` : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 gap-2">
                        <button
                          type="button"
                          disabled={menuBusyId === item.id}
                          onClick={() => handleToggleMenuAvailability(item)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-orange-300 hover:text-orange-600 disabled:opacity-50"
                        >
                          {item.is_available ? "Hide" : "Show"}
                        </button>
                        <button
                          type="button"
                          disabled={menuBusyId === item.id}
                          onClick={() => setDeleteMenuTarget(item)}
                          className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Confirm Restaurant Delete */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete restaurant permanently?"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.name}"? This will also permanently remove its ${deleteTarget.menu_count} menu item(s) and ${deleteTarget.orders_count} order record(s). If you only want to hide it from customers, use Deactivate instead.`
            : ""
        }
        confirmText="Yes, delete restaurant"
        onConfirm={confirmDeleteRestaurant}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Confirm Menu Item Delete */}
      <ConfirmModal
        open={Boolean(deleteMenuTarget)}
        title="Delete menu item?"
        message={
          deleteMenuTarget
            ? `Permanently delete "${deleteMenuTarget.name}" from ${menuRestaurant?.name}? This cannot be undone.`
            : ""
        }
        confirmText="Yes, delete item"
        onConfirm={confirmDeleteMenuItem}
        onCancel={() => setDeleteMenuTarget(null)}
      />
    </div>
  );
}
