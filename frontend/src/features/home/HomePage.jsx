
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { apiFetch } from "../../api/client";

const MESSAGES = [
  "What are you craving today?",
  "Hungry? Let's find something tasty.",
  "What's on the menu for you today?",
  "Ready to order something delicious?",
  "Your next favorite meal is a few taps away.",
  "What sounds good to eat right now?",
  "Let's find something amazing for lunch or dinner.",
  "Craving something specific or feeling adventurous?",
  "Good food is just a tap away.",
  "Time to treat yourself. What are you in the mood for?",
  "Hungry yet? Let's fix that.",
  "Discover local favorites delivered straight to you.",
  "What flavor are you looking for today?",
  "Skip the cooking. Let's find you something great.",
  "Your stomach is calling. What's the answer?",
];

export default function HomePage() {
  const { user } = useAuth();

  const [message] = useState(
    () => MESSAGES[Math.floor(Math.random() * MESSAGES.length)]
  );

  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let cancelled = false;

    const timer = setTimeout(() => {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());

      apiFetch(`/search?${params.toString()}`)
        .then((data) => {
          if (!cancelled) setRestaurants(data);
        })
        .catch((err) => {
          if (!cancelled) setError(err.message);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  return (
    <div className="mx-auto max-w-7xl space-y-10 pb-10">

      {/* Welcome Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 via-orange-500 to-orange-600 px-6 py-10 text-white shadow-lg shadow-orange-200/50 sm:px-10 sm:py-14">

        {/* Decorative circles */}
        <div className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-36 h-52 w-52 rounded-full bg-white/10" />

        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center rounded-full border border-white/30 bg-white/15 px-4 py-1.5 text-xs font-semibold tracking-wide text-white">
            <span className="mr-2">🍽️</span>
            YOUR FOOD, YOUR WAY
          </span>

          <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            {user ? `Welcome, ${user.name}!` : "Discover & Order Great Food"}
          </h1>

          <p className="mt-4 max-w-lg text-sm leading-7 text-orange-50 sm:text-base">
            {user
              ? message
              : "Browse local restaurants and explore every menu first. Sign in whenever you're ready to place your order."}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              to="/menu"
              className="inline-flex items-center rounded-xl bg-white px-5 py-3 text-sm font-bold text-orange-600 shadow-sm transition hover:bg-orange-50"
            >
              Browse Full Menu →
            </Link>

            {!user && (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center rounded-xl border border-white/40 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center rounded-xl border border-white/40 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  Create Account
                </Link>
              </>
            )}

            {user?.role === "customer" && (
              <Link
                to="/become-owner"
                className="inline-flex items-center rounded-xl border border-white/40 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                🏪 Own a restaurant? Apply now
              </Link>
            )}
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-5 right-7 hidden text-8xl opacity-25 sm:block lg:text-9xl">
          🍔
        </div>
      </section>

      {/* Search Section */}
      <section>
        <div className="mb-4">
          <h2 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
            Find your next favorite meal
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Search for restaurants and discover something delicious.
          </p>
        </div>

        <div className="relative">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>

          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search restaurants or food..."
            aria-label="Search restaurants or food"
            className="w-full rounded-2xl border border-gray-200 bg-white py-4 pl-14 pr-12 text-sm text-gray-800 shadow-sm outline-none transition placeholder:text-gray-400 hover:border-orange-200 focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
          />

          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
            >
              ✕
            </button>
          )}
        </div>
      </section>

      {/* Restaurant Section */}
      <section>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-orange-500">
              Explore Munch
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-gray-900">
              Restaurants
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Find a place you'll love.
            </p>
          </div>

          {!loading && !error && restaurants.length > 0 && (
            <span className="rounded-full bg-orange-50 px-4 py-2 text-sm font-semibold text-orange-600">
              {restaurants.length}{" "}
              {restaurants.length === 1 ? "restaurant" : "restaurants"}
            </span>
          )}
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white"
              >
                <div className="h-48 animate-pulse bg-gray-100" />
                <div className="space-y-3 p-5">
                  <div className="h-5 w-2/3 animate-pulse rounded bg-gray-100" />
                  <div className="h-4 w-full animate-pulse rounded bg-gray-100" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error Message */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-100 bg-red-50 px-5 py-6 text-center">
            <span className="text-3xl">⚠️</span>
            <p className="mt-3 font-semibold text-red-600">
              Something went wrong
            </p>
            <p className="mt-1 text-sm text-red-500">{error}</p>
          </div>
        )}

        {/* Empty Search Result */}
        {!loading && !error && restaurants.length === 0 && (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-5 py-14 text-center">
            <div className="text-5xl">🍽️</div>
            <h3 className="mt-4 text-lg font-bold text-gray-800">
              {query.trim()
                ? "No restaurants found"
                : "No restaurants available yet"}
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
              {query.trim()
                ? `We couldn't find any restaurants matching "${query.trim()}". Try another search.`
                : "Please check back later for delicious restaurants."}
            </p>

            {query.trim() && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="mt-5 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
              >
                Clear Search
              </button>
            )}
          </div>
        )}

        {/* Restaurant Cards */}
        {!loading && !error && restaurants.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {restaurants.map((r) => (
              <Link
                key={r.id}
                to={`/restaurants/${r.id}`}
                className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl hover:shadow-orange-100/50"
              >
                {/* Restaurant Image */}
                <div className="relative h-48 overflow-hidden bg-orange-50">
                  {r.image_url ? (
                    <img
                      src={r.image_url}
                      alt={r.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-6xl">
                      🍽️
                    </div>
                  )}
                </div>

                {/* Restaurant Information */}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-bold text-gray-900 transition group-hover:text-orange-600">
                      {r.name}
                    </h3>

                    <span className="shrink-0 rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-bold text-orange-600">
                      View Menu
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-gray-500">
                    {r.description || "Discover delicious food at this restaurant."}
                  </p>

                  <div className="mt-4 flex items-center border-t border-gray-100 pt-4 text-sm text-gray-500">
                    <span className="mr-2 text-orange-500">📍</span>
                    <span className="line-clamp-1">
                      {r.address || "Location not available"}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
