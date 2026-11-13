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

  if (loading) return <p className="p-6 text-muted">Loading...</p>;
  if (error) return <p className="p-6 text-bad">{error}</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-ink">Menu</h1>
      <ul>
        {items.map((item) => (
          <li key={item.id} className="text-ink">{item.name}</li>
        ))}
      </ul>
    </div>
  );
}