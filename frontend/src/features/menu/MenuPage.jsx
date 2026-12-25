import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../../api/client";
import MenuCard from "../../components/MenuCard";
import CartAlert from "../../components/CartAlert";
import { useCart } from "../../context/CartContext";

export default function MenuPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAlert, setShowAlert] = useState(false);

  const { addItem, count, total } = useCart();

  // Add food to cart and show alert
  function handleAddToCart(item) {
    addItem(item, item.restaurant_id);
    setShowAlert(false);
    setTimeout(() => {
      setShowAlert(true);
    }, 50);
  }

  useEffect(() => {
    async function loadMenu() {
      try {
        const data = await apiFetch("/menu");
        setItems(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadMenu();
  }, []);

  if (loading) {
    return <p className="p-6 text-muted">Loading menu...</p>;
  }

  if (error) {
    return <p className="p-6 text-bad">{error}</p>;
  }

  if (items.length === 0) {
    return <p className="p-6 text-muted">No menu items yet.</p>;
  }

  return (
    <div className="mx-auto max-w-6xl p-6 pb-28">
      {/* Cart Alert */}
      <CartAlert
        show={showAlert}
        message="Your food has been added to the cart!"
        onClose={() => setShowAlert(false)}
      />

      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-orange-500">
            Explore All Dishes
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-ink">
            Full Menu
          </h1>
        </div>
        <Link
          to="/"
          className="text-sm font-semibold text-orange-600 transition hover:text-orange-700 hover:underline"
        >
          ← Browse by restaurant
        </Link>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <MenuCard
            key={item.id}
            item={item}
            onAdd={handleAddToCart}
          />
        ))}
      </div>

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
