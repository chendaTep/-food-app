import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch } from "../../api/client";
import { STEPS, StatusBadge, stepIndex } from "./OrderStatus";


// Small food picture, falls back to the first letter if there is no image
function FoodThumb({ src, name }) {
    const [failed, setFailed] = useState(false);

    if (!src || failed) {
        return (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-lg font-bold text-orange-600">
                {name?.charAt(0).toUpperCase()}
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

export default function OrderDetails() {
    const { orderId } = useParams();

    const [order, setOrder] = useState(null);
    const [restaurantName, setRestaurantName] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [paymentError, setPaymentError] = useState("");
    const [paymentSuccess, setPaymentSuccess] = useState(false);
    const [images, setImages] = useState({}); // item name -> image_url

    // Load order + find the restaurant name
    useEffect(() => {
        async function loadOrder() {
            try {
                const [data, list] = await Promise.all([
                    apiFetch(`/orders/${orderId}`),
                    apiFetch("/restaurants/").catch(() => []), // name is optional, never break the page
                ]);
                setOrder(data);
                // order items have no picture, so read them from the restaurant's menu
                const menu = await apiFetch(`/restaurants/${data.restaurant_id}/menu`).catch(() => []);
                setImages(Object.fromEntries(menu.map((m) => [m.name, m.image_url])));

                const fromList = list.find((r) => r.id === data.restaurant_id)?.name;
                setRestaurantName(data.restaurant?.name ?? data.restaurant_name ?? fromList ?? "");
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        loadOrder();
    }, [orderId]);

    // Handle mock payment
    async function handlePayment() {
        try {
            setPaymentLoading(true);
            setPaymentError("");
            setPaymentSuccess(false);

            await apiFetch(`/payments/${orderId}`, {
                method: "POST",
            });

            setOrder((prev) => ({
                ...prev,
                status: "delivered",
            }));

            setPaymentSuccess(true);

        } catch (err) {
            setPaymentError(err.message);
        } finally {
            setPaymentLoading(false);
        }
    }

    if (loading) {
        return (
            <div className="p-8 text-center text-gray-500">
                Loading order details...
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-8 text-center text-red-600">
                Error: {error}
            </div>
        );
    }

    if (!order) {
        return (
            <div className="p-8 text-center">
                Order not found.
            </div>
        );
    }

    const currentStep = stepIndex(order.status);
    const itemCount = order.items?.reduce((sum, i) => sum + i.quantity, 0) ?? 0;

    return (
        <div className="min-h-screen bg-gray-50 py-10 px-4">

            <div className="max-w-4xl mx-auto">

                {/* Back link */}
                <Link
                    to="/orders"
                    className="text-orange-600 font-medium hover:text-orange-700"
                >
                    ← Back to My Orders
                </Link>

                {/* Page title */}
                <div className="mt-6 mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">
                        Order Details
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Review your order and complete your payment.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                    {/* LEFT SIDE */}
                    <div className="md:col-span-2 space-y-6">

                        {/* Restaurant, status, progress, address */}
                        <div className="bg-white rounded-2xl shadow-sm border p-6">

                            <div className="flex justify-between items-start border-b pb-5">
                                <div>
                                    <p className="text-sm text-gray-500">
                                        Restaurant
                                    </p>

                                    <h2 className="text-xl font-bold text-gray-800">
                                        {restaurantName || `Order #${order.id}`}
                                    </h2>

                                    <p className="text-sm text-gray-500 mt-1">
                                        {restaurantName && <>Order #{order.id} · </>}
                                        {new Date(order.created_at).toLocaleString([], {
                                            dateStyle: "medium",
                                            timeStyle: "short",
                                        })}
                                    </p>

                                    {order.restaurant_id && (
                                        <Link
                                            to={`/restaurants/${order.restaurant_id}`}
                                            className="inline-block mt-2 text-sm font-medium text-orange-600 hover:text-orange-700"
                                        >
                                            View restaurant →
                                        </Link>
                                    )}
                                </div>

                                <StatusBadge status={order.status} />
                            </div>

                            {/* Progress */}
                            {order.status === "cancelled" ? (
                                <div className="py-5 border-b">
                                    <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-center text-sm font-medium text-red-700">
                                        This order was cancelled.
                                    </div>
                                </div>
                            ) : (
                                currentStep >= 0 && (
                                    <div className="py-6 border-b">
                                        <div className="flex items-start">
                                            {STEPS.map((step, i) => (
                                                <div
                                                    key={step.key}
                                                    className="flex flex-1 items-start last:flex-none"
                                                >
                                                    <div className="flex flex-col items-center">
                                                        <div
                                                            className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${i <= currentStep
                                                                    ? "bg-orange-500 text-white"
                                                                    : "bg-gray-200 text-gray-400"
                                                                }`}
                                                        >
                                                            {i <= currentStep ? "✓" : i + 1}
                                                        </div>
                                                        <span className="mt-2 text-xs text-gray-600 text-center">
                                                            {step.label}
                                                        </span>
                                                    </div>

                                                    {i < STEPS.length - 1 && (
                                                        <div
                                                            className={`mx-2 mt-3.5 h-1 flex-1 rounded ${i < currentStep
                                                                    ? "bg-orange-500"
                                                                    : "bg-gray-200"
                                                                }`}
                                                        />
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )
                            )}

                            {/* Delivery address */}
                            <div className="pt-5">
                                <p className="text-sm text-gray-500">
                                    Delivery Address
                                </p>

                                <p className="font-medium text-gray-800 mt-1">
                                    📍 {order.delivery_address}
                                </p>
                            </div>
                        </div>

                        {/* Food items */}
                        <div className="bg-white rounded-2xl shadow-sm border p-6">
                            <h3 className="text-lg font-bold text-gray-800 mb-5">
                                Your Food
                            </h3>

                            <div className="space-y-4">
                                {order.items?.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center gap-4"
                                    >
                                        <FoodThumb
                                            src={item.image_url ?? images[item.menu_item_name]}
                                            name={item.menu_item_name}
                                        />

                                        <div className="flex-1">
                                            <p className="font-semibold text-gray-800">
                                                {item.menu_item_name}
                                            </p>

                                            <p className="text-sm text-gray-500 mt-1">
                                                {item.quantity} × ${Number(item.price).toFixed(2)}
                                            </p>
                                        </div>

                                        <p className="font-semibold text-gray-800">
                                            ${(Number(item.price) * item.quantity).toFixed(2)}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div className="flex justify-between items-center border-t mt-6 pt-5">
                                <span className="text-gray-500">
                                    {itemCount} {itemCount === 1 ? "item" : "items"}
                                </span>

                                <span className="font-bold text-gray-800">
                                    ${Number(order.total).toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Payment card (unchanged) */}
                    <div className="bg-white rounded-2xl shadow-sm border p-6 h-fit">

                        <h2 className="text-xl font-bold text-gray-800">
                            Payment Summary
                        </h2>

                        <p className="text-sm text-gray-500 mt-2">
                            Review your payment details.
                        </p>

                        {/* Payment method */}
                        <div className="mt-6 border rounded-xl p-4 bg-orange-50 border-orange-200">
                            <div className="flex items-center gap-3">
                                <div className="bg-orange-100 p-3 rounded-lg">
                                    <span className="text-2xl">💳</span>
                                </div>

                                <div>
                                    <p className="font-semibold text-gray-800">
                                        Mock Payment
                                    </p>

                                    <p className="text-xs text-gray-500">
                                        Demo payment method
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Price */}
                        <div className="border-t border-b py-5 mt-6">
                            <div className="flex justify-between items-center">
                                <span className="text-gray-500">
                                    Order Total
                                </span>

                                <span className="font-semibold text-gray-800">
                                    ${Number(order.total).toFixed(2)}
                                </span>
                            </div>

                            <div className="flex justify-between items-center mt-4">
                                <span className="font-bold text-gray-800">
                                    Total Payment
                                </span>

                                <span className="text-2xl font-bold text-orange-600">
                                    ${Number(order.total).toFixed(2)}
                                </span>
                            </div>
                        </div>

                        {/* Pay button: only when the food is on the way */}
                        {order.status === "delivered" ? (
                            <div className="mt-6 bg-green-50 border border-green-200 rounded-xl p-4 text-center">

                                <div className="text-3xl mb-2">
                                    ✓
                                </div>

                                <h3 className="font-bold text-green-700">
                                    Delivered & Paid!
                                </h3>

                                <p className="text-sm text-green-600 mt-1">
                                    Enjoy your meal.
                                </p>
                            </div>
                        ) : order.status === "on_the_way" ? (
                            <div className="mt-6">

                                <button
                                    onClick={handlePayment}
                                    disabled={paymentLoading}
                                    className="w-full bg-orange-500 text-white font-semibold py-3 rounded-xl hover:bg-orange-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {paymentLoading
                                        ? "Processing Payment..."
                                        : `Pay $${Number(order.total).toFixed(2)} Now`}
                                </button>

                                <p className="text-xs text-gray-400 text-center mt-3">
                                    Pay when your food arrives. This is a simulated payment.
                                </p>

                                {paymentError && (
                                    <p className="text-sm text-red-600 text-center mt-4">
                                        {paymentError}
                                    </p>
                                )}
                            </div>
                        ) : (
                            <div className="mt-6 bg-orange-50 border border-orange-200 rounded-xl p-4 text-center">
                                <h3 className="font-bold text-orange-700">
                                    Waiting for your food
                                </h3>

                                <p className="text-sm text-orange-600 mt-1">
                                    You can pay once your order is on the way.
                                </p>
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
}