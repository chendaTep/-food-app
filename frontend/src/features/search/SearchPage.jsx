
import { useEffect, useState } from "react";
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
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">

        {/* Heading */}
        <div className="mb-8 text-center">
          <span className="font-semibold text-orange-500">
            DISCOVER GREAT FOOD
          </span>

          <h1 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
            Find Your Restaurant
          </h1>

          <p className="mt-3 text-gray-500">
            Explore restaurants and discover your next favorite meal.
          </p>
        </div>

        {/* Search Box */}
        <div className="mb-10 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="grid gap-5 md:grid-cols-2">

            {/* Restaurant Name */}
            <div>
              <label
                htmlFor="restaurant-name"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Restaurant Name
              </label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2">
                  🔍
                </span>

                <input
                  id="restaurant-name"
                  type="text"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search restaurant name..."
                  className="w-full rounded-xl border border-gray-300 py-3 pl-11 pr-4 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              </div>
            </div>

            {/* Location */}
            <div>
              <label
                htmlFor="restaurant-location"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Location
              </label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2">
                  📍
                </span>

                <input
                  id="restaurant-location"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Search by location..."
                  className="w-full rounded-xl border border-gray-300 py-3 pl-11 pr-4 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              </div>
            </div>
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={handleClear}
              className="rounded-xl border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:border-orange-500 hover:bg-orange-50 hover:text-orange-600"
            >
              Clear Search
            </button>
          </div>
        </div>

        {/* Results Heading */}
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            Available Restaurants
          </h2>

          {!loading && (
            <span className="rounded-full bg-orange-100 px-4 py-1.5 text-sm font-semibold text-orange-600">
              {restaurants.length} found
            </span>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="py-12 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500" />
            <p className="mt-4 text-gray-500">
              Finding restaurants...
            </p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">
            {error}
          </div>
        )}

        {/* No Results */}
        {!loading && restaurants.length === 0 && !error && (
          <div className="rounded-2xl border border-gray-100 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mb-4 text-6xl">🍽️</div>

            <h3 className="text-xl font-bold text-gray-800">
              No restaurants found
            </h3>

            <p className="mt-2 text-gray-500">
              Try searching with another restaurant name or location.
            </p>
          </div>
        )}

        {/* Restaurant Cards */}
        {!loading && restaurants.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {restaurants.map((r) => (
              <div
                key={r.id}
                className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                {/* Restaurant Image */}
                <div className="relative h-52 overflow-hidden bg-orange-50">
                  <img
                    src={r.image_url || DEFAULT_IMAGE}
                    alt={r.name}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = DEFAULT_IMAGE;
                    }}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />

                  <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-bold text-orange-600 shadow">
                    Restaurant
                  </span>
                </div>

                {/* Restaurant Information */}
                <div className="p-5">
                  <h3 className="text-xl font-bold text-gray-900">
                    {r.name}
                  </h3>

                  <p className="mt-2 min-h-10 text-sm leading-6 text-gray-500">
                    {r.description || "Welcome to our restaurant. Discover delicious food here."}
                  </p>

                  <div className="mt-5 space-y-3 border-t border-gray-100 pt-4">
                    {r.address && (
                      <p className="flex items-start gap-2 text-sm text-gray-600">
                        <span>📍</span>
                        <span>{r.address}</span>
                      </p>
                    )}

                    {r.phone && (
                      <p className="flex items-center gap-2 text-sm text-gray-600">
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
  );
}
