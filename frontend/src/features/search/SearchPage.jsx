
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { searchRestaurants } from "../../api/searchApi";

const DEFAULT_IMAGE = "/images/restaurant-placeholder.png";

export default function SearchPage() {
    const [q, setQ] = useState("");
    const [address, setAddress] = useState("");
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Automatically search after the user stops typing
    useEffect(() => {
        let cancelled = false;

        async function runSearch() {
            setLoading(true);
            setError("");

            try {
                const data = await searchRestaurants({
                    q: q.trim(),
                    address: address.trim(),
                });

                if (!cancelled) {
                    setRestaurants(data);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.message || "Unable to load restaurants.");
                    setRestaurants([]);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        const timer = setTimeout(runSearch, 300);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [q, address]);

    function handleClear() {
        setQ("");
        setAddress("");
    }

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl space-y-8">

                {/* Page Header */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-10 text-center text-white shadow-lg shadow-orange-200/50 sm:px-10 sm:py-14">
                    <div className="relative z-10">
                        <span className="inline-flex rounded-full bg-white/20 px-4 py-1.5 text-xs font-bold tracking-widest">
                            DISCOVER GREAT FOOD
                        </span>

                        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
                            Find Your Restaurant
                        </h1>

                        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-orange-50 sm:text-base">
                            Explore restaurants and discover your next favorite meal.
                        </p>
                    </div>

                    <div className="absolute -left-16 -top-24 h-64 w-64 rounded-full bg-white/10" />
                    <div className="absolute -bottom-32 -right-12 h-80 w-80 rounded-full bg-white/10" />
                </div>

                {/* Search Box */}
                <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
                    <div className="mb-5">
                        <h2 className="text-lg font-bold text-slate-800">
                            Search restaurants
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Find places by name or location.
                        </p>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">

                        {/* Restaurant Name */}
                        <div>
                            <label
                                htmlFor="restaurant-name"
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                Restaurant Name
                            </label>

                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg">
                                    🔍
                                </span>

                                <input
                                    id="restaurant-name"
                                    type="text"
                                    value={q}
                                    onChange={(e) => setQ(e.target.value)}
                                    placeholder="Search restaurant name..."
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                                />
                            </div>
                        </div>

                        {/* Location */}
                        <div>
                            <label
                                htmlFor="restaurant-location"
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                Location
                            </label>

                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg">
                                    📍
                                </span>

                                <input
                                    id="restaurant-location"
                                    type="text"
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    placeholder="Search by location..."
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="mt-5 flex justify-end">
                        <button
                            type="button"
                            onClick={handleClear}
                            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600"
                        >
                            Clear Search
                        </button>
                    </div>
                </div>

                {/* Results Heading */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-2xl font-extrabold text-slate-800">
                            Available Restaurants
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Explore places available for ordering.
                        </p>
                    </div>

                    {!loading && !error && (
                        <span className="rounded-full bg-orange-100 px-4 py-2 text-sm font-bold text-orange-700">
                            {restaurants.length} found
                        </span>
                    )}
                </div>

                {/* Loading */}
                {loading && (
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3].map((item) => (
                            <div
                                key={item}
                                className="animate-pulse overflow-hidden rounded-2xl border border-slate-100 bg-white"
                            >
                                <div className="h-52 bg-slate-200" />
                                <div className="space-y-3 p-5">
                                    <div className="h-5 w-2/3 rounded bg-slate-200" />
                                    <div className="h-4 w-full rounded bg-slate-100" />
                                    <div className="h-4 w-1/2 rounded bg-slate-100" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Error */}
                {error && !loading && (
                    <div className="rounded-2xl border border-red-100 bg-red-50 p-5 text-sm text-red-600">
                        <div className="flex items-start gap-3">
                            <span className="font-bold">!</span>
                            <p>{error}</p>
                        </div>
                    </div>
                )}

                {/* No Results */}
                {!loading && restaurants.length === 0 && !error && (
                    <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-orange-50 text-4xl">
                            🍽️
                        </div>

                        <h3 className="text-xl font-bold text-slate-800">
                            No restaurants found
                        </h3>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                            Try searching with another restaurant name or location.
                        </p>

                        {(q || address) && (
                            <button
                                type="button"
                                onClick={handleClear}
                                className="mt-5 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-orange-600"
                            >
                                Clear Search
                            </button>
                        )}
                    </div>
                )}

                {/* Restaurant Cards */}
                {!loading && restaurants.length > 0 && (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {restaurants.map((r) => (
                            <Link
                                key={r.id}
                                to={`/restaurants/${r.id}`}
                                className="group block overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl"
                            >
                                {/* Restaurant Image */}
                                <div className="h-52 overflow-hidden bg-orange-50">
                                    <img
                                        src={r.image_url || DEFAULT_IMAGE}
                                        alt={r.name}
                                        onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.src = DEFAULT_IMAGE;
                                        }}
                                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                    />
                                </div>

                                {/* Restaurant Information */}
                                <div className="p-5">
                                    <div className="flex items-start justify-between gap-3">
                                        <h3 className="text-xl font-bold text-slate-800 transition group-hover:text-orange-600">
                                            {r.name}
                                        </h3>
                                        <span className="shrink-0 rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-bold text-orange-600">
                                            View Menu
                                        </span>
                                    </div>

                                    <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">
                                        {r.description || "Welcome to our restaurant. Discover delicious food here."}
                                    </p>

                                    <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                                        {r.address && (
                                            <p className="flex items-start gap-2 text-sm text-slate-600">
                                                <span>📍</span>
                                                <span>{r.address}</span>
                                            </p>
                                        )}

                                        {r.phone && (
                                            <p className="flex items-center gap-2 text-sm text-slate-600">
                                                <span>📞</span>
                                                <span>{r.phone}</span>
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
