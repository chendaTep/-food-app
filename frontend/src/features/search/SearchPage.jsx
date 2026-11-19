import { useEffect, useState } from "react";
import { searchRestaurants } from "../../api/searchApi";

export default function SearchPage() {
  const [q, setQ] = useState("");
  const [address, setAddress] = useState("");
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function runSearch() {
    setLoading(true);
    setError("");
    try {
      const data = await searchRestaurants({ q, address });
      setRestaurants(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Load all restaurants once when the page opens
  useEffect(() => {
    runSearch();
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    runSearch();
  }

  function handleClear() {
    setQ("");
    setAddress("");
    searchRestaurants().then(setRestaurants).catch((err) => setError(err.message));
  }

  return (
    <div className="mx-auto max-w-3xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Search Restaurants</h1>

      <form onSubmit={handleSubmit} className="mb-6 flex flex-wrap gap-3">
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name or description"
          className="flex-1 rounded-lg border border-gray-300 px-4 py-2"
        />
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Filter by address"
          className="flex-1 rounded-lg border border-gray-300 px-4 py-2"
        />
        <button
          type="submit"
          className="rounded-lg bg-orange-500 px-5 py-2 text-white"
        >
          Search
        </button>
        <button
          type="button"
          onClick={handleClear}
          className="rounded-lg border border-gray-300 px-5 py-2"
        >
          Clear
        </button>
      </form>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-red-600">{error}</div>
      )}

      {loading && <p>Loading...</p>}

      {!loading && restaurants.length === 0 && !error && (
        <p className="text-gray-500">No restaurants found.</p>
      )}

      <div className="grid gap-4">
        {restaurants.map((r) => (
          <div key={r.id} className="rounded-xl border border-gray-200 p-4 shadow-sm">
            <h2 className="text-lg font-semibold">{r.name}</h2>
            {r.description && <p className="text-gray-600">{r.description}</p>}
            {r.address && <p className="text-sm text-gray-500">{r.address}</p>}
            {r.phone && <p className="text-sm text-gray-500">{r.phone}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}