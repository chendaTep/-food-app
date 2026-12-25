
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

// Food image with a fallback when the image is missing.
function FoodThumb({ src, name }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-3xl font-bold text-orange-500">
        {name?.charAt(0)?.toUpperCase() || "F"}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      onError={() => setFailed(true)}
      className="h-24 w-24 shrink-0 rounded-2xl object-cover"
    />
  );
}

export default function CartPage() {
  const {
    items,
    restaurantId,
    restaurantName,
    changeQuantity,
    removeItem,
    clearCart,
    total,
  } = useCart();

  const { user } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const formattedTotal = Number(total || 0).toFixed(2);
  const authRedirectState = {
    from: "/cart",
    message: "Sign in to complete your order — your cart is saved!",
  };

  async function handleCheckout() {
    if (!user) {
      navigate("/login", { state: authRedirectState });
      return;
    }

    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    const trimmedAddress = address.trim();

    if (trimmedAddress.length < 5) {
      setError("Please enter a valid delivery address (at least 5 characters).");
      return;
    }

    if (trimmedAddress.length > 500) {
      setError("Your delivery address cannot exceed 500 characters.");
      return;
    }

    if (!restaurantId) {
      setError("Restaurant information is missing. Please try again.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      // 1. Create the order.
      const order = await apiFetch("/orders/", {
        method: "POST",
        body: JSON.stringify({
          restaurant_id: restaurantId,
          delivery_address: trimmedAddress,
          items: items.map((item) => ({
            menu_item_id: item.menu_item_id,
            quantity: item.quantity,
          })),
        }),
      });

      // 2. Process mock card payment if selected.
      if (paymentMethod === "card") {
        try {
          await apiFetch(`/payments/${order.id}`, {
            method: "POST",
            body: JSON.stringify({ method: "card" }),
          });
        } catch {
          // Order was already placed; let user complete payment on order details.
          clearCart();
          navigate(`/orders/${order.id}`);
          return;
        }
      }

      // 3. Clear the cart and open order details.
      clearCart();
      navigate(`/orders/${order.id}`);

    } catch (err) {
      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  // Empty cart screen.
  if (items.length === 0) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-slate-100 bg-white px-6 py-12 text-center shadow-sm">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-orange-50 text-5xl">
            🛒
          </div>

          <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-slate-900">
            Your cart is empty
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            Looks like you haven't added any delicious food yet. Explore our restaurants and find something you love!
          </p>

          <Link
            to="/"
            className="mt-7 inline-flex items-center justify-center rounded-xl bg-orange-500 px-7 py-3 font-bold text-white shadow-sm transition hover:bg-orange-600 hover:-translate-y-0.5"
          >
            Browse Restaurants →
          </Link>
        </div>
      </div>
    );
  }

  // Payment selection styling.
  const methodClass = (value) =>
    `flex flex-1 cursor-pointer items-center gap-4 rounded-2xl border-2 p-4 text-left transition ${
      paymentMethod === value
        ? "border-orange-500 bg-orange-50"
        : "border-slate-200 bg-white hover:border-orange-200"
    }`;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 pb-12">
      <div className="mx-auto max-w-5xl">

        {/* Back to restaurant */}
        <Link
          to={`/restaurants/${restaurantId}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-orange-600"
        >
          ← Back to {restaurantName || "restaurant"}
        </Link>

        {/* Page heading */}
        <div className="mt-6">
          <p className="text-sm font-bold uppercase tracking-widest text-orange-500">
            Almost there!
          </p>

          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Your Cart
          </h1>

          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            Review your items before placing your order.
          </p>
        </div>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-3">

          {/* Left section */}
          <div className="space-y-6 lg:col-span-2">

            {/* Cart items */}
            <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <h2 className="text-lg font-bold text-slate-900">
                  Order Items
                </h2>

                <span className="rounded-full bg-orange-50 px-3 py-1 text-sm font-bold text-orange-600">
                  {items.length} {items.length === 1 ? "Item" : "Items"}
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {items.map((item) => (
                  <div
                    key={item.menu_item_id}
                    className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    {/* Food information */}
                    <div className="flex min-w-0 items-center gap-4">
                      <FoodThumb
                        src={item.image_url}
                        name={item.name}
                      />

                      <div className="min-w-0">
                        <h3 className="truncate font-bold text-slate-900">
                          {item.name}
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          ${Number(item.price).toFixed(2)} each
                        </p>

                        <p className="mt-2 font-bold text-orange-600">
                          ${(Number(item.price) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {/* Quantity controls */}
                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-1">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.name}`}
                          onClick={() =>
                            changeQuantity(
                              item.menu_item_id,
                              item.quantity - 1
                            )
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-lg font-bold text-slate-600 transition hover:bg-orange-50 hover:text-orange-600"
                        >
                          −
                        </button>

                        <span className="w-5 text-center font-bold text-slate-900">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.name}`}
                          onClick={() =>
                            changeQuantity(
                              item.menu_item_id,
                              item.quantity + 1
                            )
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-lg font-bold text-slate-600 transition hover:bg-orange-50 hover:text-orange-600"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.menu_item_id)}
                        className="text-sm font-semibold text-red-500 transition hover:text-red-700 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Delivery address */}
            <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-xl">
                  📍
                </div>

                <div>
                  <h2 className="font-bold text-slate-900">
                    Delivery Information
                  </h2>

                  <p className="text-sm text-slate-500">
                    Where should we deliver your order?
                  </p>
                </div>
              </div>

              <label
                htmlFor="delivery-address"
                className="mt-6 block text-sm font-semibold text-slate-700"
              >
                Delivery Address
              </label>

              <textarea
                id="delivery-address"
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value);
                  setError("");
                }}
                placeholder="Enter your street, building, and city..."
                maxLength={500}
                rows={3}
                className="mt-2 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
              />

              <p className="mt-2 text-right text-xs text-slate-400">
                {address.length}/500 characters
              </p>
            </section>

            {/* Payment method */}
            <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-xl">
                  💳
                </div>

                <div>
                  <h2 className="font-bold text-slate-900">
                    Payment Method
                  </h2>

                  <p className="text-sm text-slate-500">
                    Choose how you want to pay.
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">

                <label className={methodClass("cash")}>
                  <input
                    type="radio"
                    name="payment"
                    value="cash"
                    checked={paymentMethod === "cash"}
                    onChange={() => {
                      setPaymentMethod("cash");
                      setError("");
                    }}
                    className="sr-only"
                  />

                  <span className="text-2xl">💵</span>

                  <span>
                    <span className={`block text-sm font-bold ${
                      paymentMethod === "cash" ? "text-orange-700" : "text-slate-800"
                    }`}>
                      Cash on Delivery
                    </span>

                    <span className="mt-1 block text-xs text-slate-500">
                      Pay when your order arrives.
                    </span>
                  </span>
                </label>

                <label className={methodClass("card")}>
                  <input
                    type="radio"
                    name="payment"
                    value="card"
                    checked={paymentMethod === "card"}
                    onChange={() => {
                      setPaymentMethod("card");
                      setError("");
                    }}
                    className="sr-only"
                  />

                  <span className="text-2xl">💳</span>

                  <span>
                    <span className={`block text-sm font-bold ${
                      paymentMethod === "card" ? "text-orange-700" : "text-slate-800"
                    }`}>
                      Card
                    </span>

                    <span className="mt-1 block text-xs text-slate-500">
                      Demo payment system.
                    </span>
                  </span>
                </label>

              </div>

              <p className="mt-4 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-500">
                {paymentMethod === "cash"
                  ? "You can pay when your order arrives."
                  : "Demo payment: this uses your project's mock payment system. No real card payment is processed."}
              </p>
            </section>
          </div>

          {/* Right section - Order summary */}
          <div className="lg:sticky lg:top-24">
            <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-extrabold text-slate-900">
                Order Summary
              </h2>

              <div className="mt-6 space-y-4">
                <div className="flex justify-between text-sm text-slate-500">
                  <span>Items</span>
                  <span className="font-semibold text-slate-800">
                    {items.reduce((sum, item) => sum + item.quantity, 0)}
                  </span>
                </div>

                <div className="flex justify-between text-sm text-slate-500">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-800">
                    ${formattedTotal}
                  </span>
                </div>

                <div className="border-t border-dashed border-slate-200 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">
                      Total
                    </span>

                    <span className="text-2xl font-extrabold text-orange-600">
                      ${formattedTotal}
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-xs leading-5 text-slate-400">
                Delivery fee is not included in this total.
              </p>

              {/* Error message */}
              {error && (
                <div
                  role="alert"
                  className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              {/* Checkout button or guest sign-in prompt */}
              {user ? (
                <button
                  type="button"
                  onClick={handleCheckout}
                  disabled={submitting || items.length === 0}
                  className="mt-6 w-full rounded-xl bg-orange-500 px-5 py-4 font-bold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-slate-400 disabled:shadow-none"
                >
                  {submitting
                    ? "Processing your order..."
                    : paymentMethod === "card"
                      ? `Place Order & Pay · $${formattedTotal}`
                      : `Place Order · $${formattedTotal}`}
                </button>
              ) : (
                <div className="mt-6 space-y-3 rounded-2xl border border-orange-100 bg-orange-50/70 p-4">
                  <p className="text-sm font-bold text-slate-800">
                    Sign in to place your order
                  </p>
                  <p className="text-xs leading-5 text-slate-600">
                    Your basket will be saved automatically while you sign in or create an account.
                  </p>
                  <Link
                    to="/login"
                    state={authRedirectState}
                    className="block w-full rounded-xl bg-orange-500 px-5 py-3.5 text-center text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:bg-orange-600"
                  >
                    Sign In to Checkout · ${formattedTotal}
                  </Link>
                  <Link
                    to="/register"
                    state={authRedirectState}
                    className="block w-full rounded-xl border border-orange-200 bg-white px-5 py-3 text-center text-sm font-bold text-orange-600 transition hover:bg-orange-50"
                  >
                    Create an Account
                  </Link>
                </div>
              )}

              <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-400">
                <span>🔒</span>
                <span>Your order information is handled securely.</span>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
