import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch } from "../../api/client";
import { useCart } from "../../context/CartContext";
import MenuCard from "../../components/MenuCard";

export default function RestaurantPage() {
  const { id } = useParams();
  const { addItem } = useCart();

  const [restaurant, setRestaurant] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const [r, menu] = await Promise.all([
          apiFetch(`/restaurants/${id}`),
          apiFetch("/menu"),
        ]);
        if (cancelled) return;

        setRestaurant(r);
        setItems(menu.filter((m) => m.restaurant_id === Number(id)));
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <p className="p-6 text-muted">Loading...</p>;
  if (error) return <p className="p-6 text-bad">{error}</p>;
  if (!restaurant) return <p className="p-6 text-muted">Restaurant not found.</p>;

  return (
    <div>
      <Link to="/" className="text-sm text-muted transition hover:text-brand">
        ← Back to restaurants
      </Link>

      {/* Restaurant header */}
      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-surface shadow-xl shadow-stone-200/60">
        {restaurant.image_url ? (
          <img
            src={restaurant.image_url}
            alt={restaurant.name}
            className="h-56 w-full object-cover"
          />
        ) : (
          <div className="flex h-56 w-full items-center justify-center bg-page text-6xl">
            🍽️
          </div>
        )}

        <div className="p-6">
          <h1 className="text-3xl font-bold text-ink">{restaurant.name}</h1>
          <p className="mt-2 text-muted">
            {restaurant.description || "No description"}
          </p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
            <span>📍 {restaurant.address}</span>
            {restaurant.phone && <span>📞 {restaurant.phone}</span>}
          </div>
        </div>
      </div>

      {/* Menu */}
      <h2 className="mb-4 mt-8 text-2xl font-bold text-ink">Menu</h2>

      {items.length === 0 ? (
        <p className="text-muted">This restaurant has no menu items yet.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <MenuCard
              key={item.id}
              item={item}
              onAdd={(item) => addItem(item, Number(id))}
            />
          ))}
        </div>
      )}
    </div>
  );
}