import { useEffect, useState } from "react";
import { apiFetch } from "../../api/client";
import MenuCard from "../../components/MenuCard";


export default function MenuPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  if (loading) return <p className="p-6 text-muted">Loading menu...</p>;
  if (error) return <p className="p-6 text-bad">{error}</p>;
  if (items.length === 0)
    return <p className="p-6 text-muted">No menu items yet.</p>;

  return (
    <div className="mx-auto max-w-6xl p-6">
      <h1 className="mb-6 text-3xl font-bold text-ink">Menu</h1>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <MenuCard
            key={item.id}
            item={item}
            // onAdd={(item) => addItem(item)}  // connect to the cart later
          />
        ))}
      </div>
    </div>
  );
}