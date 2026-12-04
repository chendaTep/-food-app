
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch } from "../../api/client";
import { useCart } from "../../context/CartContext";
import MenuCard from "../../components/MenuCard";
import CartAlert from "../../components/CartAlert";

export default function RestaurantPage() {
  const { id } = useParams();

  const { addItem, count, total } = useCart();

  const [restaurant, setRestaurant] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAlert, setShowAlert] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError("");

        const [restaurantData, menuData] = await Promise.all([
          apiFetch(`/restaurants/${id}`),
          apiFetch("/menu"),
        ]);

        if (cancelled) return;

        setRestaurant(restaurantData);

        const restaurantItems = Array.isArray(menuData)
          ? menuData.filter(
              (item) => Number(item.restaurant_id) === Number(id)
            )
          : [];

        setItems(restaurantItems);
      } catch (err) {
        if (!cancelled) {
          console.error("Restaurant loading error:", err);
          setError(err.message || "Unable to load restaurant.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [id]);

  function handleAddToCart(item) {
    addItem(item, Number(id), restaurant.name);

    setShowAlert(false);
    setTimeout(() => {
      setShowAlert(true);
    }, 50);
  }

  if (loading) {
    return (
      <div className="p-6 text-center text-muted">
        Loading restaurant...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center text-red-500">
        {error}
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="p-6 text-center text-muted">
        Restaurant not found.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-page px-4 py-8 pb-32">
      <div className="mx-auto max-w-7xl">

        <Link
          to="/"
          className="text-sm text-muted transition hover:text-brand"
        >
          ← Back to restaurants
        </Link>

        {/* Restaurant information */}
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
            <h1 className="text-3xl font-bold text-ink">
              {restaurant.name}
            </h1>

            <p className="mt-2 text-muted">
              {restaurant.description || "No description"}
            </p>

            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
              <span>📍 {restaurant.address}</span>

              {restaurant.phone && (
                <span>📞 {restaurant.phone}</span>
              )}
            </div>
          </div>
        </div>

        {/* Restaurant menu */}
        <div className="mb-4 mt-8">
          <h2 className="text-2xl font-bold text-ink">
            Our Menu
          </h2>

          <p className="mt-1 text-sm text-muted">
            Choose your favorite food and add it to your basket.
          </p>
        </div>

        {items.length === 0 ? (
          <div className="rounded-xl border border-line bg-surface p-8 text-center">
            <p className="text-4xl">🍜</p>

            <p className="mt-3 font-semibold text-ink">
              No menu items yet
            </p>

            <p className="mt-1 text-sm text-muted">
              This restaurant has not added any food items.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((item) => (
              <MenuCard
                key={item.id}
                item={item}
                onAdd={handleAddToCart}
              />
            ))}
          </div>
        )}
      </div>

      {/* Add to cart notification */}
      <CartAlert
        show={showAlert}
        message="Added to your basket!"
        onClose={() => setShowAlert(false)}
      />

      {/* Bottom basket bar */}
      {count > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-3xl">
          <Link
            to="/cart"
            className="flex items-center justify-between rounded-full bg-orange-500 px-4 py-2 text-white shadow-xl transition hover:bg-orange-600"
          >
            <div>
              <p className="font-bold">
                Basket · {count} {count === 1 ? "item" : "items"}
              </p>

              <p className="text-xs text-green-100">
                View your basket
              </p>
            </div>

            <p className="text-lg font-bold">
              ${Number(total).toFixed(2)} →
            </p>
          </Link>
        </div>
      )}
    </div>
  );
}
