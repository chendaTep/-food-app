
import { useEffect, useState } from "react";
import { apiFetch } from "../../api/client";
import { StatusBadge } from "../orders/OrderStatus";

const NEXT_BUTTON = {
  pending: "Start preparing",
  preparing: "Send out for delivery",
};

function Thumb({ src, name }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-xl font-bold text-orange-600">
        {name.charAt(0).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      onError={() => setFailed(true)}
      className="h-16 w-16 shrink-0 rounded-2xl object-cover"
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

    const timer = setInterval(loadOrders, 10000);
    window.addEventListener("owner-orders-changed", loadOrders);

    return () => {
      clearInterval(timer);
      window.removeEventListener("owner-orders-changed", loadOrders);
    };
  }, []);

  async function advance(orderId) {
    try {
      setBusyId(orderId);
      setError("");

      const updated = await apiFetch(
        `/owner/orders/${orderId}/advance`,
        {
          method: "POST",
        }
      );

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? updated : o))
      );

      window.dispatchEvent(new Event("owner-orders-changed"));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return (
      <div className="mt-6 animate-pulse space-y-4">
        {[1, 2].map((item) => (
          <div
            key={item}
            className="rounded-2xl bg-white p-6 shadow-sm"
          >
            <div className="h-5 w-32 rounded bg-gray-200" />
            <div className="mt-4 h-4 w-48 rounded bg-gray-100" />
          </div>
        ))}
      </div>
    );
  }

  const mine = orders.filter(
    (o) => o.restaurant_id === restaurantId
  );

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-bold text-slate-800">
            Incoming orders
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {mine.length} {mine.length === 1 ? "order" : "orders"}
          </p>
        </div>

        <button
          onClick={loadOrders}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-orange-300 hover:text-orange-600"
        >
          <span>↻</span> Refresh
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {mine.length === 0 ? (
        <div className="mt-5 rounded-3xl border border-slate-100 bg-white px-6 py-14 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-orange-50 text-3xl">
            📦
          </div>
          <h3 className="mt-4 font-bold text-slate-800">
            No orders yet
          </h3>
          <p className="mt-2 text-sm text-slate-500">
            New customer orders will appear here.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {mine.map((order) => {
            const isPaid = order.payment?.status === "paid";

            const nextButton =
              NEXT_BUTTON[order.status] ||
              (order.status === "on_the_way" && isPaid
                ? "Mark as delivered"
                : null);

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-orange-200 hover:shadow-md sm:p-6"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-800">
                      Order #{order.id}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {new Date(order.created_at).toLocaleString([], {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={order.status} />

                    {order.status !== "cancelled" && (
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          isPaid
                            ? "bg-green-50 text-green-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {isPaid ? "Paid" : "Unpaid"}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-5 rounded-xl bg-slate-50 p-4">
                  <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Order items
                  </p>

                  <ul className="space-y-3">
                    {order.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 text-sm"
                      >
                        <span className="font-medium text-slate-700">
                          <span className="mr-2 font-bold text-orange-600">
                            {item.quantity} ×
                          </span>
                          {item.menu_item_name}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 flex items-start gap-3">
                  <span className="text-lg">📍</span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                      Delivery address
                    </p>
                    <p className="mt-1 break-words text-sm text-slate-700">
                      {order.delivery_address}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-col justify-between gap-4 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                      Order total
                    </p>
                    <p className="mt-1 text-xl font-extrabold text-slate-800">
                      ${Number(order.total).toFixed(2)}
                    </p>
                  </div>

                  {nextButton ? (
                    <button
                      onClick={() => advance(order.id)}
                      disabled={busyId === order.id}
                      className="rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-gray-300"
                    >
                      {busyId === order.id
                        ? "Updating..."
                        : `${nextButton} →`}
                    </button>
                  ) : order.status === "on_the_way" ? (
                    <span className="rounded-xl bg-purple-50 px-4 py-3 text-center text-sm font-medium text-purple-700">
                      Waiting for the customer to pay and confirm
                    </span>
                  ) : (
                    <span className="rounded-xl bg-green-50 px-4 py-3 text-sm font-bold text-green-700">
                      Done ✓
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ----------------------------- Menu tab ----------------------------- */

const EMPTY_FORM = {
  name: "",
  description: "",
  price: "",
  image_url: "",
};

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
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  async function loadMenu() {
    try {
      setError("");
      const data = await apiFetch(
        `/owner/restaurants/${restaurantId}/menu`
      );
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
        const created = await apiFetch(
          `/owner/restaurants/${restaurantId}/menu`,
          {
            method: "POST",
            body: JSON.stringify({
              ...payload,
              is_available: true,
            }),
          }
        );

        setItems((prev) => [...prev, created]);
      } else {
        const current = items.find((i) => i.id === editing);

        const updated = await apiFetch(`/owner/menu/${editing}`, {
          method: "PUT",
          body: JSON.stringify({
            ...payload,
            is_available: current.is_available,
          }),
        });

        setItems((prev) =>
          prev.map((i) => (i.id === editing ? updated : i))
        );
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
        body: JSON.stringify(
          bodyOf(item, {
            is_available: !item.is_available,
          })
        ),
      });

      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? updated : i))
      );
    } catch (err) {
      setError(err.message);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-100";

  if (loading) {
    return (
      <p className="mt-6 text-sm text-slate-500">
        Loading menu...
      </p>
    );
  }

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-bold text-slate-800">
            Your menu items
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {items.length} {items.length === 1 ? "item" : "items"}
          </p>
        </div>

        {editing === null && (
          <button
            onClick={startNew}
            className="rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600"
          >
            + Add item
          </button>
        )}
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {editing !== null && (
        <form
          onSubmit={handleSave}
          className="mt-5 space-y-4 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-800">
              {editing === "new" ? "Add menu item" : "Edit menu item"}
            </h3>
            <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-600">
              Menu
            </span>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">
              Item name
            </label>
            <input
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              placeholder="Enter food name"
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">
              Price ($)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.price}
              onChange={(e) =>
                setForm({ ...form, price: e.target.value })
              }
              placeholder="0.00"
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">
              Description
            </label>
            <input
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Describe your food"
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700">
              Image path
            </label>
            <input
              value={form.image_url}
              onChange={(e) =>
                setForm({ ...form, image_url: e.target.value })
              }
              placeholder="/images/food/example.jpg"
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600 disabled:bg-gray-300"
            >
              {saving ? "Saving..." : "Save item"}
            </button>

            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {items.length === 0 && editing === null ? (
        <div className="mt-5 rounded-2xl border border-slate-100 bg-white p-10 text-center shadow-sm">
          <div className="text-4xl">🍜</div>
          <h3 className="mt-3 font-bold text-slate-800">
            Your menu is empty
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Add your first food item to get started.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className={`flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition sm:flex-row sm:items-center ${
                item.is_available ? "" : "opacity-70"
              }`}
            >
              <div className="flex min-w-0 items-center gap-4">
                <Thumb src={item.image_url} name={item.name} />

                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-slate-800">
                    {item.name}
                  </p>
                  <p className="mt-1 font-semibold text-orange-600">
                    ${Number(item.price).toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 sm:ml-auto">
                <button
                  onClick={() => toggleAvailable(item)}
                  className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                    item.is_available
                      ? "border-green-200 bg-green-50 text-green-700 hover:bg-green-100"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {item.is_available ? "✓ Available" : "Hidden"}
                </button>

                <button
                  onClick={() => startEdit(item)}
                  className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-2 text-sm font-semibold text-orange-600 transition hover:bg-orange-100"
                >
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------ Page ------------------------------ */

export default function OwnerPage() {
  const [restaurants, setRestaurants] = useState([]);
  const [restaurantId, setRestaurantId] = useState(null);
  const [tab, setTab] = useState("orders");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const data = await apiFetch("/owner/restaurants");
        setRestaurants(data);

        if (data.length > 0) {
          setRestaurantId(data[0].id);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="rounded-2xl border border-red-100 bg-red-50 p-5 text-red-700">
          Error: {error}
        </div>
      </div>
    );
  }

  if (restaurants.length === 0) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="rounded-3xl border border-slate-100 bg-white px-6 py-16 text-center shadow-sm">
          <div className="text-4xl">🏪</div>
          <h1 className="mt-4 text-xl font-extrabold text-slate-800">
            No restaurant yet
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
            This account doesn't own a restaurant, so there is nothing to manage.
          </p>
        </div>
      </div>
    );
  }

  const tabClass = (name) =>
    `flex-1 rounded-xl px-5 py-3 text-sm font-bold transition sm:flex-none ${
      tab === name
        ? "bg-orange-500 text-white shadow-sm"
        : "border border-slate-200 bg-white text-slate-500 hover:border-orange-200 hover:text-orange-600"
    }`;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Page heading */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-2xl">
                🏪
              </div>
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
                  My Restaurant
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Manage your orders and menu
                </p>
              </div>
            </div>
          </div>

          {restaurants.length > 1 && (
            <div className="sm:w-64">
              <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-400">
                Select restaurant
              </label>
              <select
                value={restaurantId}
                onChange={(e) =>
                  setRestaurantId(Number(e.target.value))
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              >
                {restaurants.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="mt-8 flex gap-3 border-b border-slate-200 pb-4">
          <button
            onClick={() => setTab("orders")}
            className={tabClass("orders")}
          >
            📦 Orders
          </button>

          <button
            onClick={() => setTab("menu")}
            className={tabClass("menu")}
          >
            🍽️ Menu
          </button>
        </div>

        {tab === "orders" ? (
          <OrdersTab restaurantId={restaurantId} />
        ) : (
          <MenuTab restaurantId={restaurantId} />
        )}
      </div>
    </div>
  );
}
