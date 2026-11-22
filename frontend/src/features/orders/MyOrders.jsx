import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../../api/client";

// Badge colour per status. Unknown statuses fall back to grey,
// so it still works if your backend has other status names.
const STATUS_STYLE = {
  pending: "bg-amber-100 text-amber-700",
  paid: "bg-green-100 text-green-700",
  preparing: "bg-blue-100 text-blue-700",
  delivering: "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

function StatusBadge({ status }) {
  const style = STATUS_STYLE[status] || "bg-gray-100 text-gray-600";
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${style}`}>
      {status}
    </span>
  );
}

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [restaurants, setRestaurants] = useState({}); // id -> name
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrders() {
      try {
        const [data, list] = await Promise.all([
          apiFetch("/orders/"),
          apiFetch("/restaurants/"),
        ]);
        setOrders(data);
        setRestaurants(Object.fromEntries(list.map((r) => [r.id, r.name])));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, []);

  if (loading) {
    return <p className="text-muted">Loading your orders...</p>;
  }

  if (error) {
    return <p className="text-bad">Error: {error}</p>;
  }

  // newest first
  const sorted = [...orders].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  );

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-ink">My orders</h1>
          {orders.length > 0 && (
            <p className="mt-1 text-muted">
              {orders.length} {orders.length === 1 ? "order" : "orders"} so far
            </p>
          )}
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-line bg-surface p-10 text-center">
          <div className="text-4xl">🍽️</div>
          <h2 className="mt-3 text-lg font-semibold text-ink">No orders yet</h2>
          <p className="mt-1 text-muted">Hungry? Pick a restaurant and place your first order.</p>
          <Link
            to="/"
            className="mt-5 inline-block rounded-xl bg-brand px-5 py-2 text-white hover:bg-brand-hover"
          >
            Browse restaurants
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {sorted.map((order) => {
            // Name comes from the backend if it sends it, otherwise from the restaurant list.
            const restaurantName =
              order.restaurant?.name ?? order.restaurant_name ?? restaurants[order.restaurant_id];
            const itemCount = order.items?.reduce((sum, i) => sum + i.quantity, 0);

            return (
              <Link
                key={order.id}
                to={`/orders/${order.id}`}
                className="block rounded-2xl border border-line bg-surface p-5 transition hover:border-brand hover:shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-bold text-ink">
                      {restaurantName || `Order #${order.id}`}
                    </h2>
                    <p className="text-sm text-muted">
                      {restaurantName && <>Order #{order.id} · </>}
                      {new Date(order.created_at).toLocaleString([], {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                  <StatusBadge status={order.status} />
                </div>

                <div className="mt-4 border-t border-line pt-3 text-sm text-muted">
                  <p className="truncate">📍 {order.delivery_address}</p>
                  {itemCount > 0 && (
                    <p className="mt-1">
                      🛒 {itemCount} {itemCount === 1 ? "item" : "items"}
                    </p>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <p className="text-lg font-bold text-ink">
                    ${Number(order.total).toFixed(2)}
                  </p>
                  <span className="font-semibold text-brand">View details →</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}