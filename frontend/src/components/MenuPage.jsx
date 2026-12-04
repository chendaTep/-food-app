
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../../api/client";
import MenuCard from "../../components/MenuCard";
import CartAlert from "../../components/CartAlert";
import { useCart } from "../../context/CartContext";

export default function MenuPage() {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAlert, setShowAlert] = useState(false);

  const { addItem, cartCount, cartTotal } = useCart();

  useEffect(() => {
    async function loadMenu() {
      try {
        setLoading(true);
        setError("");

        const data = await apiFetch("/menu");
        setMenuItems(data);
      } catch (err) {
        console.error("Failed to load menu:", err);
        setError("Unable to load menu. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    loadMenu();
  }, []);

  function handleAddToCart(item) {
    addItem(item);
    setShowAlert(false);

    setTimeout(() => {
      setShowAlert(true);
    }, 50);
  }

  return (
    <div className="min-h-screen bg-page px-4 py-8 pb-32">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-ink">
            Our Menu
          </h1>

          <p className="mt-2 text-muted">
            Choose your favorite food and add it to your cart.
          </p>
        </div>

        {loading && (
          <p className="py-10 text-center text-muted">
            Loading menu...
          </p>
        )}

        {error && (
          <p className="py-10 text-center text-red-500">
            {error}
          </p>
        )}

        {!loading && !error && menuItems.length === 0 && (
          <p className="py-10 text-center text-muted">
            No menu items available.
          </p>
        )}

        {!loading && !error && menuItems.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {menuItems.map((item) => (
              <MenuCard
                key={item.id}
                item={item}
                onAdd={handleAddToCart}
              />
            ))}
          </div>
        )}
      </div>

      <CartAlert
        show={showAlert}
        message="Added to your basket!"
        onClose={() => setShowAlert(false)}
      />

      {cartCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-3xl">
          <Link
            to="/cart"
            className="flex items-center justify-between rounded-full bg-green-600 px-6 py-4 text-white shadow-xl transition hover:bg-green-700"
          >
            <div>
              <p className="font-bold">
                Basket · {cartCount} {cartCount === 1 ? "item" : "items"}
              </p>
              <p className="text-xs text-green-100">
                View your basket
              </p>
            </div>

            <p className="text-lg font-bold">
              ${Number(cartTotal).toFixed(2)} →
            </p>
          </Link>
        </div>
      )}
    </div>
  );
}
