
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch } from "../../api/client";

export default function OrderDetails() {
    const { orderId } = useParams();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [paymentError, setPaymentError] = useState("");
    const [paymentSuccess, setPaymentSuccess] = useState(false);

    // Load order
    useEffect(() => {
        async function loadOrder() {
            try {
                const data = await apiFetch(`/orders/${orderId}`);
                setOrder(data);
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
                status: "paid",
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

                    {/* Order information */}
                    <div className="md:col-span-2 bg-white rounded-2xl shadow-sm border p-6">

                        <div className="flex justify-between items-center border-b pb-5">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Order Number
                                </p>

                                <h2 className="text-xl font-bold text-gray-800">
                                    #{order.id}
                                </h2>
                            </div>

                            <span
                                className={`px-4 py-2 rounded-full text-sm font-semibold uppercase ${order.status === "paid"
                                        ? "bg-green-100 text-green-700"
                                        : "bg-orange-100 text-orange-700"
                                    }`}
                            >
                                {order.status}
                            </span>
                        </div>

                        {/* Order date */}
                        <div className="py-5 border-b">
                            <p className="text-sm text-gray-500">
                                Order Date
                            </p>

                            <p className="font-medium text-gray-800 mt-1">
                                {new Date(order.created_at).toLocaleString()}
                            </p>
                        </div>

                        {/* Delivery address */}
                        <div className="py-5 border-b">
                            <p className="text-sm text-gray-500">
                                Delivery Address
                            </p>

                            <p className="font-medium text-gray-800 mt-1">
                                {order.delivery_address}
                            </p>
                        </div>

                        {/* Food items */}
                        <div className="py-5">
                            <h3 className="text-lg font-bold text-gray-800 mb-5">
                                Your Food
                            </h3>

                            <div className="space-y-5">
                                {order.items.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex justify-between items-center"
                                    >
                                        <div>
                                            <p className="font-semibold text-gray-800">
                                                {item.menu_item_name}
                                            </p>

                                            <p className="text-sm text-gray-500 mt-1">
                                                Quantity: {item.quantity}
                                            </p>
                                        </div>

                                        <p className="font-semibold text-gray-800">
                                            ${(Number(item.price) * item.quantity).toFixed(2)}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Payment card */}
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

                        {/* Pay button */}
                        {order.status !== "paid" ? (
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
                                    This is a simulated payment. No real money is charged.
                                </p>

                                {paymentError && (
                                    <p className="text-sm text-red-600 text-center mt-4">
                                        {paymentError}
                                    </p>
                                )}
                            </div>
                        ) : (
                            <div className="mt-6 bg-green-50 border border-green-200 rounded-xl p-4 text-center">

                                <div className="text-3xl mb-2">
                                    ✓
                                </div>

                                <h3 className="font-bold text-green-700">
                                    Payment Successful!
                                </h3>

                                <p className="text-sm text-green-600 mt-1">
                                    Your order has been paid.
                                </p>
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
}
