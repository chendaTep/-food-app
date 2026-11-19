import { useEffect, useState } from "react";
import { apiFetch } from "../../api/client";

function MenuCard({ item }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = item.image_url && !imageFailed;

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xl shadow-stone-200/60">
      {showImage ? (
        <img
          src={item.image_url}
          alt={item.name}
          onError={() => setImageFailed(true)}
          className="h-44 w-full object-cover"
        />
      ) : (
        <div className="flex h-44 w-full items-center justify-center bg-page text-sm text-muted">
          No image
        </div>
      )}

      <div className="p-6">
        <h2 className="text-lg font-semibold text-ink">{item.name}</h2>
        <p className="mt-1 text-sm text-muted">{item.description}</p>
        <p className="mt-4 font-bold text-brand">
          ${Number(item.price).toFixed(2)}
        </p>
      </div>
    </div>
  );
}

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

  if (loading)
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="p-6 text-muted">Loading...</p>
      </div>
    );
  if (error) return <p className="p-6 text-bad">{error}</p>;
  if (items.length === 0) {
    return <p className="p-6 text-muted">No menu items yet.</p>;
  }

  return (
    <div className="mx-auto max-w-6xl p-6">
      <h1 className="mb-6 text-2xl font-bold text-ink">Menu</h1>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <MenuCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}