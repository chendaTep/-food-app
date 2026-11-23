// Put this next to OrderDetails.jsx and MyOrders.jsx (features/orders/).
// One place that defines the 4 order steps, so every page agrees.
//
//   pending    -> "Order placed"  (automatic when the customer orders)
//   preparing  -> "Preparing"     (owner)
//   on_the_way -> "On the way"    (owner)
//   delivered  -> "Delivered"     (customer, when they click Pay)

export const STEPS = [
  { key: "pending", label: "Order placed" },
  { key: "preparing", label: "Preparing" },
  { key: "on_the_way", label: "On the way" },
  { key: "delivered", label: "Delivered" },
];

// -1 means "not one of the 4 steps" (for example an old test order)
export function stepIndex(status) {
  return STEPS.findIndex((s) => s.key === status);
}

export function statusLabel(status) {
  return STEPS.find((s) => s.key === status)?.label ?? status;
}

const STATUS_STYLE = {
  pending: "bg-amber-100 text-amber-700",
  preparing: "bg-blue-100 text-blue-700",
  on_the_way: "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
};

export function StatusBadge({ status }) {
  const style = STATUS_STYLE[status] || "bg-gray-100 text-gray-600";
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${style}`}>
      {statusLabel(status)}
    </span>
  );
}