import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch } from "../../api/client";
import { useCart } from "../cart/CartContext";

export default function RestaurantPage() {
  const { id } = useParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { addItem } = useCart();

  useEffect(() => {
    apiFetch("/menu")
      .then((all) => setItems(all.filter((m) => m.restaurant_id === Number(id))))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div>
      <Link to="/" className="text-brand hover:text-brand-hover">
        ← Back to restaurants
      </Link>
      <h1 className="mt-4 text-3xl font-bold text-ink">Menu</h1>

      {loading && <p className="mt-6 text-muted">Loading menu...</p>}
      {error && <p className="mt-6 text-bad">{error}</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-line bg-surface p-6 shadow-xl shadow-stone-200/60"
          >
            <h3 className="font-semibold text-ink">{item.name}</h3>
            <p className="mt-1 text-muted">{item.description}</p>
            <div className="mt-3 flex items-center justify-between">
              <p className="font-semibold text-brand">${Number(item.price).toFixed(2)}</p>
              <button
                disabled={!item.is_available}
                onClick={() => addItem(item, Number(id))}
                className="rounded-lg bg-brand px-3 py-1 text-white hover:bg-brand-hover disabled:bg-gray-300"
              >
                {item.is_available ? "Add" : "Unavailable"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}