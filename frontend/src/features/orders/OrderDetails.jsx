
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch } from "../../api/client";
import { STEPS, StatusBadge, stepIndex } from "./OrderStatus";

// Food image with a fallback.
function FoodThumb({ src, name }) {
    const [failed, setFailed] = useState(false);

    if (!src || failed) {
        return (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-xl font-bold text-orange-500">
                {name?.charAt(0)?.toUpperCase() || "F"}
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

export default function OrderDetails() {
    const { orderId } = useParams();

    const [order, setOrder] = useState(null);
    const [restaurantName, setRestaurantName] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [paymentError, setPaymentError] = useState("");
    const [paymentSuccess, setPaymentSuccess] = useState(false);
    const [images, setImages] = useState({});

    // Load order information.
    useEffect(() => {
        async function loadOrder() {
            try {
                const [data, list] = await Promise.all([
                    apiFetch(`/orders/${orderId}`),
                    apiFetch("/restaurants").catch(() => []),
                ]);

                setOrder(data);

                // Load food images from the restaurant menu.
                const menu = await apiFetch(
                    `/menu?restaurant_id=${data.restaurant_id}`
                ).catch(() => []);

                setImages(
                    Object.fromEntries(
                        menu.map((item) => [item.name, item.image_url])
                    )
                );

                const fromList = list.find(
                    (restaurant) =>
                        restaurant.id === data.restaurant_id
                )?.name;

                setRestaurantName(
                    data.restaurant?.name ??
                    data.restaurant_name ??
                    fromList ??
                    ""
                );

            } catch (err) {
                setError(err.message || "Unable to load order.");
            } finally {
                setLoading(false);
            }
        }

        loadOrder();
    }, [orderId]);

    const orderStatus = order?.status;

    // Auto-refresh active orders so customer sees owner status updates.
    useEffect(() => {
        if (!orderStatus || orderStatus === "delivered" || orderStatus === "cancelled") {
            return;
        }

        const timer = setInterval(async () => {
            try {
                const fresh = await apiFetch(`/orders/${orderId}`);
                setOrder(fresh);
            } catch {
                // Ignore background refresh failures
            }
        }, 10000);

        return () => clearInterval(timer);
    }, [orderId, orderStatus]);

    // Handle mock payment.
    async function handlePayment() {
        if (order.status !== "on_the_way") {
            setPaymentError(
                "You can pay once the order is on the way."
            );
            return;
        }

        try {
            setPaymentLoading(true);
            setPaymentError("");
            setPaymentSuccess(false);

            const payment = await apiFetch(`/payments/${orderId}`, {
                method: "POST",
                body: JSON.stringify({ method: "mock" }),
            });

            setOrder((prev) => (prev ? { ...prev, payment } : prev));
            setPaymentSuccess(true);

        } catch (err) {
            setPaymentError(
                err.message || "Payment failed. Please try again."
            );
        } finally {
            setPaymentLoading(false);
        }
    }

    // Loading screen.
    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 px-4 py-16">
                <div className="mx-auto max-w-5xl animate-pulse space-y-6">
                    <div className="h-5 w-40 rounded bg-slate-200" />
                    <div className="h-10 w-64 rounded bg-slate-200" />
                    <div className="grid gap-6 md:grid-cols-3">
                        <div className="h-72 rounded-3xl bg-slate-200 md:col-span-2" />
                        <div className="h-72 rounded-3xl bg-slate-200" />
                    </div>
                </div>
            </div>
        );
    }

    // Error screen.
    if (error) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4">
                <div className="w-full max-w-md rounded-3xl border border-red-100 bg-white p-8 text-center shadow-sm">
                    <div className="text-5xl">⚠️</div>

                    <h2 className="mt-4 text-xl font-bold text-slate-800">
                        Unable to load order
                    </h2>

                    <p className="mt-2 text-sm text-red-500">
                        {error}
                    </p>

                    <Link
                        to="/orders"
                        className="mt-6 inline-flex rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600"
                    >
                        Back to My Orders
                    </Link>
                </div>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4">
                <div className="text-center">
                    <div className="text-6xl">📦</div>

                    <h2 className="mt-4 text-2xl font-bold text-slate-800">
                        Order not found
                    </h2>

                    <Link
                        to="/orders"
                        className="mt-5 inline-block font-semibold text-orange-600 hover:text-orange-700"
                    >
                        ← Back to My Orders
                    </Link>
                </div>
            </div>
        );
    }

    const currentStep = stepIndex(order.status);

    const itemCount =
        order.items?.reduce(
            (sum, item) => sum + item.quantity,
            0
        ) ?? 0;

    const alreadyPaid =
        paymentSuccess || order.payment?.status === "paid";

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-8 pb-12">
            <div className="mx-auto max-w-6xl">

                {/* Back link */}
                <Link
                    to="/orders"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-orange-600"
                >
                    ← Back to My Orders
                </Link>

                {/* Page heading */}
                <div className="mb-8 mt-6">
                    <p className="text-sm font-bold uppercase tracking-widest text-orange-500">
                        Your Order
                    </p>

                    <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                        Order Details
                    </h1>

                    <p className="mt-2 text-sm text-slate-500 sm:text-base">
                        Review your order and payment information.
                    </p>
                </div>

                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">

                    {/* LEFT SIDE */}
                    <div className="space-y-6 lg:col-span-2">

                        {/* Restaurant and order status */}
                        <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">

                            <div className="p-5 sm:p-7">

                                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-start">

                                    <div>
                                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                            Restaurant
                                        </p>

                                        <h2 className="mt-2 text-xl font-extrabold text-slate-900 sm:text-2xl">
                                            {restaurantName || `Order #${order.id}`}
                                        </h2>

                                        <p className="mt-2 text-sm text-slate-500">
                                            {restaurantName && (
                                                <>Order #{order.id} · </>
                                            )}

                                            {new Date(
                                                order.created_at
                                            ).toLocaleString([], {
                                                dateStyle: "medium",
                                                timeStyle: "short",
                                            })}
                                        </p>

                                        {order.restaurant_id && (
                                            <Link
                                                to={`/restaurants/${order.restaurant_id}`}
                                                className="mt-3 inline-flex text-sm font-semibold text-orange-600 transition hover:text-orange-700"
                                            >
                                                View restaurant →
                                            </Link>
                                        )}
                                    </div>

                                    <div className="self-start">
                                        <StatusBadge status={order.status} />
                                    </div>
                                </div>

                                {/* Order progress */}
                                {order.status === "cancelled" ? (
                                    <div className="border-b border-slate-100 py-6">
                                        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-center text-sm font-semibold text-red-700">
                                            This order was cancelled.
                                        </div>
                                    </div>
                                ) : currentStep >= 0 && (
                                    <div className="border-b border-slate-100 py-7">

                                        <h3 className="mb-6 font-bold text-slate-900">
                                            Order Progress
                                        </h3>

                                        <div className="flex items-start">
                                            {STEPS.map((step, i) => (
                                                <div
                                                    key={step.key}
                                                    className="flex flex-1 items-start last:flex-none"
                                                >
                                                    <div className="flex flex-col items-center">

                                                        <div
                                                            className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition ${
                                                                i <= currentStep
                                                                    ? "bg-orange-500 text-white shadow-md shadow-orange-200"
                                                                    : "bg-slate-100 text-slate-400"
                                                            }`}
                                                        >
                                                            {i <= currentStep
                                                                ? "✓"
                                                                : i + 1}
                                                        </div>

                                                        <span className="mt-3 max-w-20 text-center text-[11px] font-medium leading-4 text-slate-500 sm:text-xs">
                                                            {step.label}
                                                        </span>
                                                    </div>

                                                    {i < STEPS.length - 1 && (
                                                        <div
                                                            className={`mx-1 mt-4 h-1 flex-1 rounded-full sm:mx-3 ${
                                                                i < currentStep
                                                                    ? "bg-orange-500"
                                                                    : "bg-slate-100"
                                                            }`}
                                                        />
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Delivery address */}
                                <div className="pt-6">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-xl">
                                            📍
                                        </div>

                                        <div>
                                            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                                Delivery Address
                                            </p>

                                            <p className="mt-1 font-semibold text-slate-800">
                                                {order.delivery_address}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Food items */}
                        <section className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">

                            <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                                <h3 className="text-lg font-extrabold text-slate-900">
                                    Your Food
                                </h3>

                                <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-600">
                                    {itemCount} {itemCount === 1 ? "Item" : "Items"}
                                </span>
                            </div>

                            <div className="divide-y divide-slate-100">
                                {order.items?.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center gap-4 py-5"
                                    >
                                        <FoodThumb
                                            src={
                                                item.image_url ??
                                                images[item.menu_item_name]
                                            }
                                            name={item.menu_item_name}
                                        />

                                        <div className="min-w-0 flex-1">
                                            <p className="truncate font-bold text-slate-900">
                                                {item.menu_item_name}
                                            </p>

                                            <p className="mt-1 text-sm text-slate-500">
                                                {item.quantity} × $
                                                {Number(item.price).toFixed(2)}
                                            </p>
                                        </div>

                                        <p className="whitespace-nowrap font-bold text-slate-800">
                                            ${
                                                (
                                                    Number(item.price) *
                                                    item.quantity
                                                ).toFixed(2)
                                            }
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div className="flex items-center justify-between border-t border-slate-100 pt-5">
                                <span className="text-sm text-slate-500">
                                    {itemCount} {itemCount === 1 ? "item" : "items"}
                                </span>

                                <span className="text-lg font-extrabold text-slate-900">
                                    ${Number(order.total).toFixed(2)}
                                </span>
                            </div>
                        </section>
                    </div>

                    {/* RIGHT SIDE: PAYMENT SUMMARY */}
                    <div className="h-fit lg:sticky lg:top-24">
                        <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">

                            <h2 className="text-xl font-extrabold text-slate-900">
                                Payment Summary
                            </h2>

                            <p className="mt-2 text-sm text-slate-500">
                                Review your payment details.
                            </p>

                            {/* Payment method */}
                            <div className="mt-6 rounded-2xl border border-orange-100 bg-orange-50 p-4">

                                <div className="flex items-center gap-3">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl shadow-sm">
                                        💳
                                    </div>

                                    <div>
                                        <p className="font-bold text-slate-800">
                                            {order.payment?.method === "card"
                                                ? "Card Payment (Demo)"
                                                : "Mock Payment"}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            {alreadyPaid
                                                ? "Paid"
                                                : "Pay when order is on the way"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Price summary */}
                            <div className="mt-6 space-y-4 border-b border-t border-slate-100 py-5">

                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-slate-500">
                                        Order Total
                                    </span>

                                    <span className="font-semibold text-slate-800">
                                        ${Number(order.total).toFixed(2)}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="font-bold text-slate-900">
                                        Total Payment
                                    </span>

                                    <span className="text-2xl font-extrabold text-orange-600">
                                        ${Number(order.total).toFixed(2)}
                                    </span>
                                </div>
                            </div>

                            {/* Payment status and button */}
                            {alreadyPaid ? (

                                <div className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-5 text-center">

                                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-2xl font-bold text-green-600">
                                        ✓
                                    </div>

                                    <h3 className="mt-3 font-extrabold text-green-700">
                                        Payment Successful!
                                    </h3>

                                    <p className="mt-2 text-sm text-green-600">
                                        Your payment has been completed.
                                    </p>
                                </div>

                            ) : order.status === "on_the_way" ? (

                                <div className="mt-6">

                                    <button
                                        type="button"
                                        onClick={handlePayment}
                                        disabled={paymentLoading}
                                        className="w-full rounded-xl bg-orange-500 py-4 font-bold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {paymentLoading
                                            ? "Processing Payment..."
                                            : `Pay $${Number(order.total).toFixed(2)} Now`}
                                    </button>

                                    <p className="mt-3 text-center text-xs text-slate-400">
                                        This is a simulated payment.
                                    </p>

                                    {paymentError && (
                                        <p
                                            role="alert"
                                            className="mt-4 rounded-xl bg-red-50 p-3 text-center text-sm text-red-600"
                                        >
                                            {paymentError}
                                        </p>
                                    )}
                                </div>

                            ) : (

                                <div className="mt-6 rounded-2xl border border-orange-100 bg-orange-50 p-4 text-center">

                                    <div className="text-2xl">🍽️</div>

                                    <h3 className="mt-2 font-bold text-orange-700">
                                        Waiting for your food
                                    </h3>

                                    <p className="mt-2 text-sm leading-5 text-orange-600">
                                        You can pay once your order is on the way.
                                    </p>
                                </div>
                            )}

                            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-400">
                                <span>🔒</span>
                                <span>Demo payment only. No real card is charged.</span>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
}
