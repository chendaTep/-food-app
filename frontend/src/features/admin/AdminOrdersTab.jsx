import { useState } from "react";
import { deleteAdminOrder, updateAdminOrderStatus } from "../../api/adminApi";
import ConfirmModal from "../../components/ConfirmModal";

const ORDER_STATUSES = [
  "pending",
  "preparing",
  "on_the_way",
  "delivered",
  "cancelled",
];

const STATUS_STYLES = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  preparing: "border-blue-200 bg-blue-50 text-blue-700",
  on_the_way: "border-indigo-200 bg-indigo-50 text-indigo-700",
  delivered: "border-green-200 bg-green-50 text-green-700",
  cancelled: "border-red-200 bg-red-50 text-red-700",
};

const STATUS_LABELS = {
  pending: "Pending",
  preparing: "Preparing",
  on_the_way: "On the way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function AdminOrdersTab({
  orders,
  onDataChanged,
  onNotice,
  onError,
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [busyId, setBusyId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  async function handleStatusChange(order, newStatus) {
    if (order.status === newStatus) return;
    setBusyId(order.id);
    onError("");
    onNotice("");

    try {
      await updateAdminOrderStatus(order.id, newStatus);
      onNotice(
        `Order #${order.id} updated to ${STATUS_LABELS[newStatus] || newStatus}.`
      );
      await onDataChanged();
    } catch (err) {
      onError(err.message || "Failed to update order status.");
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDeleteOrder() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    setBusyId(target.id);
    onError("");
    onNotice("");

    try {
      await deleteAdminOrder(target.id);
      onNotice(`Deleted Order #${target.id}.`);
      await onDataChanged();
    } catch (err) {
      onError(err.message || "Failed to delete order.");
    } finally {
      setBusyId(null);
    }
  }

  const query = search.trim().toLowerCase();
  const filtered = orders.filter((o) => {
    if (statusFilter !== "all" && o.status !== statusFilter) return false;
    if (!query) return true;
    return (
      String(o.id).includes(query) ||
      o.customer_name?.toLowerCase().includes(query) ||
      o.customer_email?.toLowerCase().includes(query) ||
      o.restaurant_name?.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by order #, customer, or restaurant..."
          className="w-full max-w-sm rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
        />

        <div className="flex flex-wrap gap-2">
          {["all", ...ORDER_STATUSES].map((st) => {
            const count =
              st === "all"
                ? orders.length
                : orders.filter((o) => o.status === st).length;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  statusFilter === st
                    ? "bg-orange-500 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-orange-200 hover:text-orange-600"
                }`}
              >
                {st === "all" ? "All" : STATUS_LABELS[st]} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders List */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-3xl">
            📦
          </div>
          <h3 className="mt-4 text-lg font-bold text-slate-800">
            No matching orders
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Orders placed across all restaurants will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => (
            <article
              key={order.id}
              className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm transition hover:border-orange-200 hover:shadow-md"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-lg font-extrabold text-slate-900">
                      Order #{order.id}
                    </h3>
                    <span
                      className={`rounded-full border px-3 py-0.5 text-xs font-bold ${
                        STATUS_STYLES[order.status] ||
                        "border-slate-200 bg-slate-50 text-slate-700"
                      }`}
                    >
                      {STATUS_LABELS[order.status] || order.status}
                    </span>
                    {order.payment && (
                      <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-600">
                        {order.payment.method} · {order.payment.status}
                      </span>
                    )}
                  </div>

                  <p className="mt-1.5 text-sm text-slate-600">
                    🏪{" "}
                    <span className="font-semibold text-slate-800">
                      {order.restaurant_name ||
                        `Restaurant #${order.restaurant_id}`}
                    </span>{" "}
                    · 👤{" "}
                    <span className="font-semibold text-slate-800">
                      {order.customer_name || `User #${order.user_id}`}
                    </span>
                    {order.customer_email && (
                      <span className="text-slate-400">
                        {" "}
                        ({order.customer_email})
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    📍 {order.delivery_address} · {formatDate(order.created_at)}
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-xl font-extrabold text-orange-600">
                    ${Number(order.total).toFixed(2)}
                  </p>
                  <p className="text-xs text-slate-400">
                    {order.items?.length || 0} line item(s)
                  </p>
                </div>
              </div>

              {order.items?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2 rounded-2xl bg-slate-50 p-3.5">
                  {order.items.map((item) => (
                    <span
                      key={item.id}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      {item.quantity}× {item.menu_item_name} ($
                      {Number(item.price).toFixed(2)})
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div className="flex items-center gap-2.5">
                  <label
                    htmlFor={`order-status-${order.id}`}
                    className="text-xs font-bold uppercase tracking-wider text-slate-400"
                  >
                    Status
                  </label>
                  <select
                    id={`order-status-${order.id}`}
                    disabled={busyId === order.id}
                    value={order.status}
                    onChange={(e) => handleStatusChange(order, e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 outline-none focus:border-orange-400 focus:bg-white"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {STATUS_LABELS[st]}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  disabled={busyId === order.id}
                  onClick={() => setDeleteTarget(order)}
                  className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                >
                  🗑 Delete Order
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete order permanently?"
        message={
          deleteTarget
            ? `Permanently delete Order #${deleteTarget.id} ($${Number(deleteTarget.total).toFixed(2)})? This also removes its payment and order item records.`
            : ""
        }
        confirmText="Yes, delete order"
        onConfirm={confirmDeleteOrder}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
