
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
      <div className="min-h-screen bg-slate-50 px-4 py-16">
        <div className="mx-auto max-w-7xl">
          <div className="animate-pulse space-y-6">
            <div className="h-5 w-40 rounded bg-slate-200" />
            <div className="h-64 rounded-3xl bg-slate-200" />
            <div className="h-8 w-48 rounded bg-slate-200" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-64 rounded-2xl bg-slate-200"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-3xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-3xl">
            ⚠️
          </div>
          <h2 className="mt-4 text-xl font-bold text-slate-800">
            Something went wrong
          </h2>
          <p className="mt-2 text-sm text-red-500">{error}</p>
          <Link
            to="/"
            className="mt-6 inline-flex rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4">
        <div className="text-center">
          <div className="text-6xl">🍽️</div>
          <h2 className="mt-4 text-2xl font-bold text-slate-800">
            Restaurant not found
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            This restaurant may no longer be available.
          </p>
          <Link
            to="/"
            className="mt-6 inline-block rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
          >
            Explore Restaurants
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 pb-32">
      <div className="mx-auto max-w-7xl">

        {/* Back navigation */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-orange-600"
        >
          <span>←</span>
          Back to restaurants
        </Link>

        {/* Restaurant information */}
        <section className="mt-5 overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">

          <div className="relative h-56 sm:h-72 lg:h-80">
            {restaurant.image_url ? (
              <img
                src={restaurant.image_url}
                alt={restaurant.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-orange-50 text-7xl">
                🍽️
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">

              <div className="flex-1">
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                  {restaurant.name}
                </h1>

                <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-500 sm:text-base">
                  {restaurant.description || "Welcome! Explore our menu and discover something delicious."}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                {restaurant.phone && (
                  <div className="flex items-center gap-2 rounded-xl bg-orange-50 px-4 py-3 text-sm font-medium text-orange-700">
                    <span>📞</span>
                    {restaurant.phone}
                  </div>
                )}
              </div>
            </div>

            {restaurant.address && (
              <div className="mt-5 flex items-start gap-2 border-t border-slate-100 pt-5 text-sm text-slate-500">
                <span>📍</span>
                <span>{restaurant.address}</span>
              </div>
            )}
          </div>
        </section>

        {/* Menu heading */}
        <section className="mb-6 mt-10">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-orange-500">
                Discover something delicious
              </p>

              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Our Menu
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Choose your favorite food and add it to your basket.
              </p>
            </div>

            <div className="w-fit rounded-full bg-orange-50 px-4 py-2 text-sm font-semibold text-orange-600">
              {items.length} {items.length === 1 ? "Food Item" : "Food Items"}
            </div>
          </div>
        </section>

        {/* Menu items */}
        {items.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-orange-50 text-4xl">
              🍜
            </div>

            <h3 className="mt-5 text-xl font-bold text-slate-800">
              No menu items yet
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
              This restaurant has not added any food items. Please check back later.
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
            className="flex items-center justify-between gap-3 rounded-2xl bg-orange-500 px-5 py-4 text-white shadow-2xl shadow-orange-500/25 transition hover:-translate-y-1 hover:bg-orange-600"
          >
            <div>
              <p className="font-bold">
                Basket · {count} {count === 1 ? "item" : "items"}
              </p>

              <p className="mt-1 text-xs text-orange-100">
                View your basket →
              </p>
            </div>

            <p className="whitespace-nowrap text-lg font-extrabold">
              ${Number(total).toFixed(2)}
            </p>
          </Link>
        </div>
      )}
    </div>
  );
}
