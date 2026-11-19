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

  useEffect(() => {
    apiFetch("/restaurants/")
      .then(setRestaurants)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-bold text-ink">
        Welcome, <span className="text-brand">{user.name}</span>
      </h1>
      <p className="mt-2 text-muted">{message}</p>

      {loading && <p className="mt-8 text-muted">Loading restaurants...</p>}

      {error && <p className="mt-8 text-bad">{error}</p>}

      {!loading && !error && restaurants.length === 0 && (
        <p className="mt-8 text-muted">No restaurants yet.</p>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {restaurants.map((r) => (
          <Link
            key={r.id}
            to={`/restaurants/${r.id}`}
            className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xl shadow-stone-200/60 transition duration-300 hover:-translate-y-1 hover:border-brand hover:shadow-2xl"
          >
            {/* Picture, or a placeholder if the restaurant has none */}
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