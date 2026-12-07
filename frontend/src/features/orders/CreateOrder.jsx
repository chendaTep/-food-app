
import { useEffect, useState } from "react";
import { apiFetch } from "../../api/client";

export default function CreateOrder() {
    const [restaurants, setRestaurants] = useState([]);
    const [menuItems, setMenuItems] = useState([]);

    const [restaurantId, setRestaurantId] = useState("");
    const [deliveryAddress, setDeliveryAddress] = useState("");
    const [quantities, setQuantities] = useState({});

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Load restaurants when the page opens
    useEffect(() => {
        async function loadRestaurants() {
            try {
                const data = await apiFetch("/restaurants");
                setRestaurants(data);
            } catch (err) {
                setError(err.message);
            }
        }

        loadRestaurants();
    }, []);

    // Load food items when a restaurant is selected
    useEffect(() => {
        async function loadMenu() {
            if (!restaurantId) {
                setMenuItems([]);
                return;
            }

            try {
                setError("");
                const data = await apiFetch(
                    `/menu?restaurant_id=${restaurantId}`
                );

                setMenuItems(data);
                setQuantities({});
            } catch (err) {
                setError(err.message);
            }
        }

        loadMenu();
    }, [restaurantId]);

    // Update food quantity
    function updateQuantity(itemId, quantity) {
        setQuantities((previous) => ({
            ...previous,
            [itemId]: Math.max(0, Number(quantity) || 0),
        }));
    }

    // Calculate total price
    const total = menuItems.reduce((sum, item) => {
        return sum + Number(item.price) * (quantities[item.id] || 0);
    }, 0);

    // Submit order
    async function handleSubmit(event) {
        event.preventDefault();

        const selectedItems = menuItems
            .filter((item) => (quantities[item.id] || 0) > 0)
            .map((item) => ({
                menu_item_id: item.id,
                quantity: quantities[item.id],
            }));

        if (!restaurantId) {
            setError("Please select a restaurant.");
            return;
        }

        if (!deliveryAddress.trim()) {
            setError("Please enter your delivery address.");
            return;
        }

        if (selectedItems.length === 0) {
            setError("Please select at least one food item.");
            return;
        }

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            const order = await apiFetch("/orders/", {
                method: "POST",
                body: JSON.stringify({
                    restaurant_id: Number(restaurantId),
                    delivery_address: deliveryAddress,
                    items: selectedItems,
                }),
            });

            setSuccess(`Order #${order.id} created successfully!`);

            setDeliveryAddress("");
            setQuantities({});
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-5xl space-y-8">

                {/* Header */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-9 text-white shadow-lg shadow-orange-200/50 sm:px-9 sm:py-12">
                    <div className="relative z-10">
                        <span className="inline-flex rounded-full bg-white/20 px-3 py-1 text-xs font-bold tracking-wider">
                            FRESH FOOD, MADE EASY
                        </span>

                        <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">
                            Create Your Order
                        </h1>

                        <p className="mt-2 max-w-xl text-sm leading-6 text-orange-50 sm:text-base">
                            Choose your restaurant, pick your favorite food,
                            and tell us where to deliver it.
                        </p>
                    </div>

                    <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/10" />
                    <div className="absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-white/10" />
                </div>

                {/* Messages */}
                {error && (
                    <div className="flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 px-5 py-4 text-sm text-red-600">
                        <span className="font-bold">!</span>
                        <p>{error}</p>
                    </div>
                )}

                {success && (
                    <div className="flex items-start gap-3 rounded-2xl border border-green-100 bg-green-50 px-5 py-4 text-sm text-green-700">
                        <span className="font-bold">✓</span>
                        <p>{success}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-7">

                    {/* Restaurant Selection */}
                    <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
                        <div className="mb-5 flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 text-xl">
                                🏪
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">
                                    Choose a Restaurant
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Select where you want to order from.
                                </p>
                            </div>
                        </div>

                        <select
                            value={restaurantId}
                            onChange={(event) => {
                                setRestaurantId(event.target.value);
                                setError("");
                                setSuccess("");
                            }}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-800 outline-none transition focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                        >
                            <option value="">Choose a restaurant</option>

                            {restaurants.map((restaurant) => (
                                <option
                                    key={restaurant.id}
                                    value={restaurant.id}
                                >
                                    {restaurant.name}
                                </option>
                            ))}
                        </select>
                    </section>

                    {/* Food Items */}
                    {restaurantId && (
                        <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
                            <div className="mb-5 flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 text-xl">
                                    🍽️
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-slate-800">
                                        Available Food
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Enter the quantity for each item.
                                    </p>
                                </div>
                            </div>

                            {menuItems.length === 0 ? (
                                <div className="rounded-2xl bg-slate-50 px-5 py-10 text-center">
                                    <p className="text-3xl">🍜</p>
                                    <p className="mt-3 font-semibold text-slate-700">
                                        No available food items found
                                    </p>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Please choose another restaurant.
                                    </p>
                                </div>
                            ) : (
                                <div className="grid gap-4 md:grid-cols-2">
                                    {menuItems.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-slate-50 p-4 transition hover:border-orange-200 hover:bg-orange-50/40"
                                        >
                                            <div className="min-w-0">
                                                <h3 className="font-bold text-slate-800">
                                                    {item.name}
                                                </h3>

                                                <p className="mt-1 text-sm text-slate-500">
                                                    {item.description || "Delicious food prepared for you."}
                                                </p>

                                                <p className="mt-2 font-bold text-orange-600">
                                                    ${Number(item.price).toFixed(2)}
                                                </p>
                                            </div>

                                            <input
                                                type="number"
                                                min="0"
                                                value={quantities[item.id] || 0}
                                                onChange={(event) =>
                                                    updateQuantity(
                                                        item.id,
                                                        event.target.value
                                                    )
                                                }
                                                aria-label={`Quantity for ${item.name}`}
                                                className="w-20 shrink-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-center text-sm font-semibold text-slate-800 outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
                                            />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    )}

                    {/* Delivery Address */}
                    <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
                        <div className="mb-5 flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 text-xl">
                                📍
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">
                                    Delivery Address
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Where should we deliver your order?
                                </p>
                            </div>
                        </div>

                        <textarea
                            value={deliveryAddress}
                            onChange={(event) =>
                                setDeliveryAddress(event.target.value)
                            }
                            placeholder="Enter your full delivery address..."
                            rows={3}
                            className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                        />
                    </section>

                    {/* Order Total */}
                    <section className="rounded-3xl border border-orange-100 bg-orange-50 p-6 sm:p-8">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <p className="text-sm font-medium text-slate-600">
                                    Your Order Total
                                </p>
                                <p className="mt-1 text-3xl font-extrabold text-slate-800">
                                    ${total.toFixed(2)}
                                </p>
                            </div>

                            <div className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-orange-600 shadow-sm">
                                {Object.values(quantities).reduce(
                                    (sum, quantity) => sum + quantity,
                                    0
                                )}{" "}
                                items selected
                            </div>
                        </div>
                    </section>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-2xl bg-orange-500 px-6 py-4 text-base font-bold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? "Submitting Your Order..." : "Place Order"}
                    </button>

                </form>
            </div>
        </div>
    );
}
