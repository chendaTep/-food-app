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
    // Ignore the response if the user typed again before it came back
    let cancelled = false;

    // Wait 300ms after typing stops so we don't call the API on every key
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
    <div>
      <h1 className="text-3xl font-bold text-ink">
        Welcome, <span className="text-brand">{user.name}</span>
      </h1>
      <p className="mt-2 text-muted">{message}</p>

      {/* Big search bar */}
      <div className="relative mt-6">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search restaurants or food..."
          className="w-full rounded-2xl border border-line bg-surface py-4 pl-14 pr-12 text-lg text-ink shadow-lg shadow-stone-200/60 outline-none transition placeholder:text-muted focus:border-brand focus:shadow-xl"
        />

        {/* Clear button */}
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full px-2 py-1 text-muted transition hover:text-ink"
          >
            ✕
          </button>
        )}
      </div>

      {loading && <p className="mt-8 text-muted">Loading restaurants...</p>}

      {error && <p className="mt-8 text-bad">{error}</p>}

      {!loading && !error && restaurants.length === 0 && (
        <p className="mt-8 text-muted">
          {query.trim()
            ? `No restaurants match "${query.trim()}".`
            : "No restaurants yet."}
        </p>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {restaurants.map((r) => (
          <Link
            key={r.id}
            to={`/restaurants/${r.id}`}
            className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xl shadow-stone-200/60 transition duration-300 hover:-translate-y-1 hover:border-brand hover:shadow-2xl"
          >
            {r.image_url ? (
              <img
                src={r.image_url}
                alt={r.name}
                className="h-40 w-full object-cover"
              />
            ) : (
              <div className="flex h-40 w-full items-center justify-center bg-page text-4xl">
                🍽️
              </div>
            )}

            <div className="p-6">
              <h2 className="text-xl font-semibold text-ink">{r.name}</h2>
              <p className="mt-1 text-muted">
                {r.description || "No description"}
              </p>
              <p className="mt-3 text-sm text-muted">📍 {r.address}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}