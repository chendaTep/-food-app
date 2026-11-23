import { useEffect, useState } from "react";
import { apiFetch } from "../../api/client";
import { StatusBadge } from "../orders/OrderStatus";

// Text on the button that moves an order to its next step
const NEXT_BUTTON = {
  pending: "Start preparing",
  preparing: "Send out for delivery",
};

function Thumb({ src, name }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-lg font-bold text-brand">
        {name.charAt(0).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      onError={() => setFailed(true)}
      className="h-14 w-14 shrink-0 rounded-xl object-cover"
    />
  );
}

/* ---------------------------- Orders tab ---------------------------- */

function OrdersTab({ restaurantId }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  async function loadOrders() {
    try {
      setError("");
      const data = await apiFetch("/owner/orders");
      setOrders(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function advance(orderId) {
    try {
      setBusyId(orderId);
      setError("");
      const updated = await apiFetch(`/owner/orders/${orderId}/advance`, {
        method: "POST",
      });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      window.dispatchEvent(new Event("owner-orders-changed")); // navbar badge refreshes
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <p className="mt-6 text-muted">Loading orders...</p>;

  const mine = orders.filter((o) => o.restaurant_id === restaurantId);

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between">
        <p className="text-muted">
          {mine.length} {mine.length === 1 ? "order" : "orders"}
        </p>
        <button
          onClick={loadOrders}
          className="rounded-lg border border-line px-3 py-1 text-sm text-ink hover:border-brand"
        >
          Refresh
        </button>
      </div>

      {error && <p className="mt-3 text-bad">{error}</p>}

      {mine.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-line bg-surface p-8 text-center text-muted">
          No orders for this restaurant yet. Order from another account to test.
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          {mine.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-line bg-surface p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold text-ink">Order #{order.id}</h3>
                  <p className="text-sm text-muted">
                    {new Date(order.created_at).toLocaleString([], {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>
                <StatusBadge status={order.status} />
              </div>

              <ul className="mt-3 space-y-1 text-sm text-ink">
                {order.items.map((item) => (
                  <li key={item.id}>
                    {item.quantity} × {item.menu_item_name}
                  </li>
                ))}
              </ul>

              <p className="mt-3 text-sm text-muted">📍 {order.delivery_address}</p>

              <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                <p className="text-lg font-bold text-ink">
                  ${Number(order.total).toFixed(2)}
                </p>

                {NEXT_BUTTON[order.status] ? (
                  <button
                    onClick={() => advance(order.id)}
                    disabled={busyId === order.id}
                    className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover disabled:bg-gray-300"
                  >
                    {busyId === order.id ? "Updating..." : NEXT_BUTTON[order.status]}
                  </button>
                ) : order.status === "on_the_way" ? (
                  <span className="text-sm text-muted">
                    Waiting for the customer to pay and confirm
                  </span>
                ) : (
                  <span className="text-sm font-semibold text-green-700">Done ✓</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ----------------------------- Menu tab ----------------------------- */

const EMPTY_FORM = { name: "", description: "", price: "", image_url: "" };

// Build the body the backend expects from an existing item
function bodyOf(item, changes = {}) {
  return {
    name: item.name,
    description: item.description,
    price: Number(item.price),
    image_url: item.image_url,
    is_available: item.is_available,
    ...changes,
  };
}

function MenuTab({ restaurantId }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // null | "new" | item id
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  async function loadMenu() {
    try {
      setError("");
      const data = await apiFetch(`/owner/restaurants/${restaurantId}/menu`);
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setEditing(null);
    setLoading(true);
    loadMenu();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restaurantId]);

  function startNew() {
    setForm(EMPTY_FORM);
    setEditing("new");
  }

  function startEdit(item) {
    setForm({
      name: item.name,
      description: item.description ?? "",
      price: String(Number(item.price)),
      image_url: item.image_url ?? "",
    });
    setEditing(item.id);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.name.trim() || !(Number(form.price) > 0)) {
      setError("Please enter a name and a price above 0.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || null,
        price: Number(form.price),
        image_url: form.image_url.trim() || null,
      };

      if (editing === "new") {
        const created = await apiFetch(`/owner/restaurants/${restaurantId}/menu`, {
          method: "POST",
          body: JSON.stringify({ ...payload, is_available: true }),
        });
        setItems((prev) => [...prev, created]);
      } else {
        const current = items.find((i) => i.id === editing);
        const updated = await apiFetch(`/owner/menu/${editing}`, {
          method: "PUT",
          body: JSON.stringify({ ...payload, is_available: current.is_available }),
        });
        setItems((prev) => prev.map((i) => (i.id === editing ? updated : i)));
      }
      setEditing(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleAvailable(item) {
    try {
      setError("");
      const updated = await apiFetch(`/owner/menu/${item.id}`, {
        method: "PUT",
        body: JSON.stringify(bodyOf(item, { is_available: !item.is_available })),
      });
      setItems((prev) => prev.map((i) => (i.id === item.id ? updated : i)));
    } catch (err) {
      setError(err.message);
    }
  }

  const inputClass = "mt-1 w-full rounded-xl border border-line px-3 py-2";

  if (loading) return <p className="mt-6 text-muted">Loading menu...</p>;

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between">
        <p className="text-muted">{items.length} items</p>
        {editing === null && (
          <button
            onClick={startNew}
            className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover"
          >
            + Add item
          </button>
        )}
      </div>

      {error && <p className="mt-3 text-bad">{error}</p>}

      {editing !== null && (
        <form
          onSubmit={handleSave}
          className="mt-4 space-y-3 rounded-2xl border border-brand bg-surface p-5"
        >
          <h3 className="font-bold text-ink">
            {editing === "new" ? "New menu item" : "Edit menu item"}
          </h3>

          <div>
            <label className="block text-sm font-medium text-ink">Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink">Price ($)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink">Description</label>
            <input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink">Image path</label>
            <input
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              placeholder="/images/food/fish-amok.jpg"
              className={inputClass}
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-hover disabled:bg-gray-300"
            >
              {saving ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-xl border border-line px-4 py-2 text-sm text-ink"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className={`flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 ${
              item.is_available ? "" : "opacity-60"
            }`}
          >
            <Thumb src={item.image_url} name={item.name} />

            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-ink">{item.name}</p>
              <p className="text-sm text-muted">${Number(item.price).toFixed(2)}</p>
            </div>

            <div className="flex shrink-0 gap-2">
              <button
                onClick={() => toggleAvailable(item)}
                className={`rounded-lg border px-3 py-1 text-sm ${
                  item.is_available
                    ? "border-green-300 text-green-700"
                    : "border-line text-muted"
                }`}
              >
                {item.is_available ? "Available" : "Hidden"}
              </button>
              <button
                onClick={() => startEdit(item)}
                className="rounded-lg border border-line px-3 py-1 text-sm text-ink hover:border-brand"
              >
                Edit
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ Page ------------------------------ */

export default function OwnerPage() {
  const [restaurants, setRestaurants] = useState([]);
  const [restaurantId, setRestaurantId] = useState(null);
  const [tab, setTab] = useState("orders"); // "orders" | "menu"
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const data = await apiFetch("/owner/restaurants");
        setRestaurants(data);
        if (data.length > 0) setRestaurantId(data[0].id);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <p className="text-muted">Loading...</p>;
  if (error) return <p className="text-bad">Error: {error}</p>;

  if (restaurants.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-10 text-center">
        <h1 className="text-xl font-bold text-ink">No restaurant yet</h1>
        <p className="mt-2 text-muted">
          This account doesn't own a restaurant, so there is nothing to manage.
        </p>
      </div>
    );
  }

  const tabClass = (name) =>
    `rounded-xl px-4 py-2 text-sm font-semibold transition ${
      tab === name ? "bg-brand text-white" : "border border-line text-muted hover:text-ink"
    }`;

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold text-ink">My restaurant</h1>

      {restaurants.length > 1 && (
        <select
          value={restaurantId}
          onChange={(e) => setRestaurantId(Number(e.target.value))}
          className="mt-3 w-full rounded-xl border border-line px-3 py-2 text-ink"
        >
          {restaurants.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      )}

      <div className="mt-4 flex gap-2">
        <button onClick={() => setTab("orders")} className={tabClass("orders")}>
          Orders
        </button>
        <button onClick={() => setTab("menu")} className={tabClass("menu")}>
          Menu
        </button>
      </div>

      {tab === "orders" ? (
        <OrdersTab restaurantId={restaurantId} />
      ) : (
        <MenuTab restaurantId={restaurantId} />
      )}
    </div>
  );
}