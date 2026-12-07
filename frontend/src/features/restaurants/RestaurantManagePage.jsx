
import Button from "../../components/Button";
import { useState, useEffect } from "react";
import { apiFetch } from "../../api/client";
import { useAuth } from "../../context/AuthContext";

export default function RestaurantManagePage() {
    const { user } = useAuth();

    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [successMsg, setSuccessMsg] = useState("");

    // Form states
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [address, setAddress] = useState("");
    const [phone, setPhone] = useState("");
    const [imageUrl, setImageUrl] = useState("");

    // Fetch existing restaurants
    const fetchRestaurants = async () => {
        try {
            const data = await apiFetch("/restaurants/");
            setRestaurants(data);
        } catch (err) {
            setError(err.message || "Failed to load restaurants.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRestaurants();
    }, []);

    // Create a new restaurant
    const handleCreateRestaurant = async (e) => {
        e.preventDefault();
        setError("");
        setSuccessMsg("");

        try {
            await apiFetch("/restaurants/", {
                method: "POST",
                body: JSON.stringify({
                    name,
                    description,
                    address,
                    phone,
                    image_url: imageUrl || null,
                }),
            });

            setSuccessMsg("Restaurant created successfully!");

            // Reset form
            setName("");
            setDescription("");
            setAddress("");
            setPhone("");
            setImageUrl("");

            // Refresh restaurant list
            fetchRestaurants();
        } catch (err) {
            setError(err.message || "Failed to create restaurant.");
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl space-y-8">

                {/* Page Header */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-500 to-orange-600 p-7 text-white shadow-lg shadow-orange-200 sm:p-9">
                    <div className="relative z-10">
                        <div className="mb-3 inline-flex rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
                            OWNER DASHBOARD
                        </div>

                        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                            Restaurant Management
                        </h1>

                        <p className="mt-2 max-w-xl text-sm leading-6 text-orange-50 sm:text-base">
                            Register and manage your restaurants in one place.
                        </p>

                        <div className="mt-5 flex flex-wrap gap-3 text-sm">
                            <span className="rounded-xl bg-white/15 px-4 py-2">
                                {user?.email}
                            </span>
                            <span className="rounded-xl bg-white/15 px-4 py-2 capitalize">
                                {user?.role}
                            </span>
                        </div>
                    </div>

                    <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/10" />
                    <div className="absolute -bottom-28 right-36 h-64 w-64 rounded-full bg-white/10" />
                </div>

                {/* Create Restaurant Form */}
                <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
                    <div className="border-b border-slate-100 px-6 py-5 sm:px-8">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 text-xl">
                                🏪
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">
                                    Register New Restaurant
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Enter your restaurant information below.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 sm:p-8">

                        {/* Error Message */}
                        {error && (
                            <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                                <span className="font-bold">!</span>
                                <p>{error}</p>
                            </div>
                        )}

                        {/* Success Message */}
                        {successMsg && (
                            <div className="mb-5 flex items-start gap-2 rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-700">
                                <span className="font-bold">✓</span>
                                <p>{successMsg}</p>
                            </div>
                        )}

                        <form onSubmit={handleCreateRestaurant} className="space-y-5">

                            {/* Restaurant Name */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Restaurant Name *
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. Munch Burger House"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Description
                                </label>
                                <textarea
                                    placeholder="Tell customers about your food and restaurant..."
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    rows={3}
                                    className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                                />
                            </div>

                            {/* Address */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Address *
                                </label>
                                <input
                                    type="text"
                                    placeholder="Enter restaurant address"
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                                />
                            </div>

                            {/* Phone and Image URL */}
                            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Phone Number
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Enter phone number"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Image URL
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="https://example.com/photo.jpg"
                                        value={imageUrl}
                                        onChange={(e) => setImageUrl(e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                                    />
                                </div>
                            </div>

                            {/* Image Preview */}
                            {imageUrl && (
                                <div>
                                    <p className="mb-2 text-sm font-semibold text-slate-700">
                                        Image Preview
                                    </p>
                                    <img
                                        src={imageUrl}
                                        alt="Restaurant preview"
                                        className="h-40 w-full rounded-xl border border-slate-100 object-cover sm:w-72"
                                        onError={(e) => {
                                            e.currentTarget.style.display = "none";
                                        }}
                                    />
                                </div>
                            )}

                            {/* Submit */}
                            <div className="border-t border-slate-100 pt-5">
                                <Button type="submit" variant="primary">
                                    Create Restaurant
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Restaurant List */}
                <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-2xl font-extrabold text-slate-800">
                                All Registered Restaurants
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Restaurants currently available in Munch.
                            </p>
                        </div>

                        <span className="rounded-full bg-orange-100 px-4 py-2 text-sm font-bold text-orange-700">
                            {restaurants.length} Restaurants
                        </span>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                            {[1, 2, 3].map((item) => (
                                <div
                                    key={item}
                                    className="animate-pulse overflow-hidden rounded-2xl border border-slate-100 bg-white"
                                >
                                    <div className="h-40 bg-slate-200" />
                                    <div className="space-y-3 p-5">
                                        <div className="h-5 w-2/3 rounded bg-slate-200" />
                                        <div className="h-4 w-full rounded bg-slate-100" />
                                        <div className="h-4 w-1/2 rounded bg-slate-100" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : restaurants.length === 0 ? (
                        <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-3xl">
                                🏪
                            </div>
                            <h3 className="text-lg font-bold text-slate-800">
                                No restaurants yet
                            </h3>
                            <p className="mt-2 text-sm text-slate-500">
                                Create your first restaurant using the form above.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                            {restaurants.map((r) => (
                                <div
                                    key={r.id}
                                    className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                                >
                                    {r.image_url ? (
                                        <img
                                            src={r.image_url}
                                            alt={r.name}
                                            className="h-44 w-full object-cover transition duration-500 group-hover:scale-105"
                                        />
                                    ) : (
                                        <div className="flex h-44 items-center justify-center bg-orange-50 text-5xl">
                                            🍽️
                                        </div>
                                    )}

                                    <div className="space-y-3 p-5">
                                        <h3 className="text-lg font-bold text-slate-800">
                                            {r.name}
                                        </h3>

                                        <p className="line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">
                                            {r.description || "No description available."}
                                        </p>

                                        <div className="space-y-2 border-t border-slate-100 pt-3">
                                            <p className="flex items-start gap-2 text-xs text-slate-500">
                                                <span>📍</span>
                                                <span>{r.address}</span>
                                            </p>

                                            {r.phone && (
                                                <p className="flex items-center gap-2 text-xs text-slate-500">
                                                    <span>📞</span>
                                                    <span>{r.phone}</span>
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
