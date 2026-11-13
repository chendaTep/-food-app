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
    if (items.length === 0) {
        return <p className="p-6 text-muted">No menu items yet.</p>;
    }

    return (
        <div className="mx-auto max-w-6xl p-6">
            <h1 className="mb-6 text-2xl font-bold text-ink">Menu</h1>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                    <div
                        key={item.id}
                        className="rounded-2xl border border-line bg-surface p-6 shadow-xl shadow-stone-200/60"
                    >
                        <h2 className="text-lg font-semibold text-ink">{item.name}</h2>
                        <p className="mt-1 text-sm text-muted">{item.description}</p>
                        <p className="mt-4 font-bold text-brand">${item.price}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}x