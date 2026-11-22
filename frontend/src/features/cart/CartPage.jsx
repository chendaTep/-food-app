import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../../api/client";
import { useCart } from "../../context/CartContext";

// Small food picture. If there is no image_url (or the file is missing),
// it falls back to the first letter of the item name.
function FoodThumb({ src, name }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-xl font-bold text-brand">
        {name.charAt(0).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      onError={() => setFailed(true)}
      className="h-16 w-16 shrink-0 rounded-xl object-cover"
    />
  );
}

export default function CartPage() {
  const { items, restaurantId, restaurantName, changeQuantity, removeItem, clearCart, total } = useCart();
  const navigate = useNavigate();
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash"); // "cash" | "card"
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleCheckout() {
    if (!address.trim()) {
      setError("Please enter a delivery address.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      // 1. create the order (starts as pending)
      const order = await apiFetch("/orders/", {
        method: "POST",
        body: JSON.stringify({
          restaurant_id: restaurantId,
          delivery_address: address,
          items: items.map((i) => ({
            menu_item_id: i.menu_item_id,
            quantity: i.quantity,
          })),
        }),
      });

      // 2. card = mock payment now, cash = stays pending
      if (paymentMethod === "card") {
        await apiFetch(`/payments/${order.id}`, { method: "POST" });
      }

      // 3. done
      clearCart();
      navigate(`/orders/${order.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-ink">Your cart</h1>
        <p className="mt-6 text-muted">Your cart is empty.</p>
        <Link to="/" className="mt-4 inline-block text-brand hover:text-brand-hover">
          ← Browse restaurants
        </Link>
      </div>
    );
  }

  const methodClass = (value) =>
    `flex-1 cursor-pointer rounded-xl border px-4 py-3 text-center text-sm font-medium transition ${paymentMethod === value
      ? "border-brand bg-brand/10 text-brand"
      : "border-line text-muted hover:text-ink"
    }`;

  return (
    <div className="max-w-2xl">
      {/* Back to the restaurant this cart belongs to.
          Change the path if your restaurant route is different. */}
      <Link
        to={`/restaurants/${restaurantId}`}
        className="inline-block text-brand hover:text-brand-hover"
      >
        ← Back to {restaurantName || "restaurant"}
      </Link>

      <h1 className="mt-2 text-3xl font-bold text-ink">Your cart</h1>

      <div className="mt-6 space-y-3 w-full">
        {items.map((item) => (
          <div
            key={item.menu_item_id}
            className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4"
          >
            <div className="flex min-w-0 items-center gap-3">
              <FoodThumb src={item.image_url} name={item.name} />
              <div className="min-w-0">
                <h3 className="truncate font-semibold text-ink">{item.name}</h3>
                <p className="text-muted">${item.price.toFixed(2)} each</p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <button
                onClick={() => changeQuantity(item.menu_item_id, item.quantity - 1)}
                className="h-8 w-8 rounded-lg border border-line"
              >
                −
              </button>
              <span className="w-6 text-center">{item.quantity}</span>
              <button
                onClick={() => changeQuantity(item.menu_item_id, item.quantity + 1)}
                className="h-8 w-8 rounded-lg border border-line"
              >
                +
              </button>
              <button
                onClick={() => removeItem(item.menu_item_id)}
                className="ml-2 text-bad"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6">
        <label className="block text-sm font-medium text-ink">Delivery address</label>
        <input
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Street, building, city"
          className="mt-1 w-full rounded-xl border border-line px-3 py-2"
        />
      </div>

      <div className="mt-6">
        <p className="block text-sm font-medium text-ink">Payment method</p>
        <div className="mt-2 flex gap-3">
          <label className={methodClass("cash")}>
            <input
              type="radio"
              name="payment"
              value="cash"
              checked={paymentMethod === "cash"}
              onChange={() => setPaymentMethod("cash")}
              className="sr-only"
            />
            Cash on delivery
          </label>
          <label className={methodClass("card")}>
            <input
              type="radio"
              name="payment"
              value="card"
              checked={paymentMethod === "card"}
              onChange={() => setPaymentMethod("card")}
              className="sr-only"
            />
            Card
          </label>
        </div>
        <p className="mt-2 text-xs text-muted">
          {paymentMethod === "cash"
            ? "You pay when the order arrives. The order stays pending until then."
            : "Demo payment: your order will be marked as paid right away."}
        </p>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <p className="text-xl font-bold text-ink">Total: ${total.toFixed(2)}</p>
        <button
          onClick={handleCheckout}
          disabled={submitting}
          className="rounded-xl bg-brand px-5 py-2 text-white hover:bg-brand-hover disabled:bg-gray-300"
        >
          {submitting
            ? "Placing order..."
            : paymentMethod === "card"
              ? "Place order & pay"
              : "Place order"}
        </button>
      </div>

      {error && <p className="mt-4 text-bad">{error}</p>}
    </div>
  );
}