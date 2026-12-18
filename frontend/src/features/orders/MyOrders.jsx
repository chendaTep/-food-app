
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../../api/client";
import { StatusBadge } from "./OrderStatus";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [restaurants, setRestaurants] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrders() {
      try {
        const [data, list] = await Promise.all([
          apiFetch("/orders/"),
          apiFetch("/restaurants").catch(() => []),
        ]);

        setOrders(data);
        setRestaurants(
          Object.fromEntries(list.map((r) => [r.id, r.name]))
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, []);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <div className="animate-pulse space-y-5">
          <div className="h-9 w-48 rounded-lg bg-gray-200" />
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="rounded-2xl border border-gray-100 bg-white p-6"
            >
              <div className="h-5 w-40 rounded bg-gray-200" />
              <div className="mt-4 h-4 w-64 rounded bg-gray-100" />
              <div className="mt-6 h-4 w-full rounded bg-gray-100" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-red-700">
          <p className="font-semibold">Unable to load your orders</p>
          <p className="mt-2 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  // Show newest orders first
  const sorted = [...orders].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  );

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">

        {/* Page heading */}
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-2xl">
              📦
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
                My Orders
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Keep track of your food orders
              </p>
            </div>
          </div>

          {orders.length > 0 && (
            <div className="mt-6 inline-flex items-center rounded-xl border border-orange-100 bg-orange-50 px-4 py-2">
              <span className="font-bold text-orange-600">
                {orders.length}
              </span>
              <span className="ml-2 text-sm text-orange-700">
                {orders.length === 1 ? "order placed" : "orders placed"}
              </span>
            </div>
          )}
        </div>

        {/* Empty state */}
        {orders.length === 0 ? (
          <div className="rounded-3xl border border-slate-100 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-orange-50 text-4xl">
              🍽️
            </div>

            <h2 className="mt-6 text-xl font-bold text-slate-800">
              No orders yet
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
              You haven't placed any orders yet. Explore our restaurants and
              find something delicious.
            </p>

            <Link
              to="/"
              className="mt-7 inline-flex items-center justify-center rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-orange-600 hover:shadow-md"
            >
              Browse restaurants →
            </Link>
          </div>
        ) : (
          /* Orders list */
          <div className="space-y-5">
            {sorted.map((order) => {
              const restaurantName =
                order.restaurant?.name ??
                order.restaurant_name ??
                restaurants[order.restaurant_id];

              const itemCount = order.items?.reduce(
                (sum, item) => sum + item.quantity,
                0
              );

              return (
                <Link
                  key={order.id}
                  to={`/orders/${order.id}`}
                  className="group block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md"
                >
                  <div className="p-5 sm:p-6">

                    {/* Restaurant and status */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-2xl">
                          🍜
                        </div>

                        <div className="min-w-0">
                          <h2 className="truncate text-lg font-bold text-slate-800 transition group-hover:text-orange-600">
                            {restaurantName || `Order #${order.id}`}
                          </h2>

                          <p className="mt-1 text-sm text-slate-500">
                            Order #{order.id}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 sm:pt-1">
                        <StatusBadge status={order.status} />
                        {order.status !== "cancelled" && (
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${
                              order.payment?.status === "paid"
                                ? "bg-green-50 text-green-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {order.payment?.status === "paid" ? "Paid" : "Unpaid"}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Order information */}
                    <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
                      <div className="flex items-start gap-3">
                        <span className="text-lg">📅</span>
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                            Order date
                          </p>
                          <p className="mt-1 text-sm font-medium text-slate-700">
                            {new Date(order.created_at).toLocaleString([], {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <span className="text-lg">🛒</span>
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                            Items
                          </p>
                          <p className="mt-1 text-sm font-medium text-slate-700">
                            {itemCount ?? 0} {(itemCount ?? 0) === 1 ? "item" : "items"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 sm:col-span-2">
                        <span className="text-lg">📍</span>
                        <div className="min-w-0">
                          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                            Delivery address
                          </p>
                          <p className="mt-1 break-words text-sm text-slate-700">
                            {order.delivery_address}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Total and details link */}
                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-5">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                          Total amount
                        </p>
                        <p className="mt-1 text-xl font-extrabold text-slate-800">
                          ${Number(order.total).toFixed(2)}
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-2 rounded-xl bg-orange-50 px-4 py-2.5 text-sm font-bold text-orange-600 transition group-hover:bg-orange-500 group-hover:text-white">
                        View details
                        <span>→</span>
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
