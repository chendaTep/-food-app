
import { useEffect, useState } from "react";
import { apiFetch } from "../../api/client";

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

  if (loading) return <p className="text-muted">Loading menu...</p>;
  if (error) return <p className="text-bad">{error}</p>;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-ink">Menu</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-line bg-surface p-6 shadow-xl shadow-stone-200/60"
          >
            <h2 className="font-semibold text-ink">{item.name}</h2>
            <p className="mt-1 text-sm text-muted">{item.description}</p>
            <p className="mt-3 font-bold text-brand">
              ${Number(item.price).toFixed(2)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}