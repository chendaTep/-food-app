import Button from "../../components/Button";
import { useState, useEffect } from "react";
import { apiFetch } from "../../api/client";
import { useAuth } from "../../context/AuthContext";

export default function RestaurantManagePage() {
  const { user } = useAuth();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Form states for creating a new restaurant
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  // 1. Fetch existing restaurants from backend
  const fetchRestaurants = async () => {
    try {
      const data = await apiFetch("/restaurants/");
      setRestaurants(data);
    } catch (err) {
      setError(err.message || "Failed to load restaurants.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  // 2. Handle form submission to create a restaurant
  const handleCreateRestaurant = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    try {
      // Calls your FastAPI POST /restaurants/ endpoint
      await apiFetch("/restaurants/", {
        method: "POST",
        body: JSON.stringify({
          name,
          description,
          address,
          phone,
          image_url: imageUrl || null, // empty box -> no picture
        }),
      });

      setSuccessMsg("Restaurant created successfully!");
      // Reset form fields
      setName("");
      setDescription("");
      setAddress("");
      setPhone("");
      setImageUrl("");

      // Refresh the list
      fetchRestaurants();
    } catch (err) {
      setError(err.message || "Failed to create restaurant.");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 p-6">
      {/* Page Title */}
      <div className="rounded-2xl border border-line bg-surface p-6 shadow-xl shadow-stone-200/60">
        <h1 className="text-2xl font-bold text-ink mb-2">Restaurant Management</h1>
        <p className="text-sm text-muted">
          Logged in as: <span className="font-semibold text-ink">{user?.email}</span> ({user?.role})
        </p>
      </div>

      {/* Create Restaurant Form */}
      <div className="rounded-2xl border border-line bg-surface p-6 shadow-xl shadow-stone-200/60">
        <h2 className="text-xl font-bold text-ink mb-4">Register New Restaurant</h2>

        {error && (
          <div className="mb-4 p-4 rounded-xl bg-red-50 text-red-600 border border-red-200 text-sm">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-4 rounded-xl bg-green-50 text-green-600 border border-green-200 text-sm">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleCreateRestaurant} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Restaurant Name</label>
            <input
              type="text"
              placeholder="e.g. Munch Burger House"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-4 py-2 rounded-xl border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <input
              type="text"
              placeholder="Short description of food or style"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
            <input
              type="text"
              placeholder="e.g. Street 271, Phnom Penh"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
              className="w-full px-4 py-2 rounded-xl border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
            <input
              type="text"
              placeholder="e.g. 012 345 678"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
            <input
              type="text"
              placeholder="https://example.com/photo.jpg"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <Button type="submit" variant="primary">
            Create Restaurant
          </Button>
        </form>
      </div>

      {/* List of Existing Restaurants */}
      <div className="rounded-2xl border border-line bg-surface p-6 shadow-xl shadow-stone-200/60">
        <h2 className="text-xl font-bold text-ink mb-4">All Registered Restaurants</h2>
        {loading ? (
          <p className="text-muted text-center py-4">Loading...</p>
        ) : restaurants.length === 0 ? (
          <p className="text-muted text-center py-4">No restaurants found yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {restaurants.map((r) => (
              <div key={r.id} className="p-4 rounded-xl border border-gray-200 bg-white shadow-sm">
                {r.image_url && (
                  <img
                    src={r.image_url}
                    alt={r.name}
                    className="mb-3 h-32 w-full rounded-xl object-cover"
                  />
                )}
                <h3 className="font-bold text-lg text-gray-900">{r.name}</h3>
                <p className="text-sm text-gray-600 mb-2">{r.description || "No description"}</p>
                <p className="text-xs text-gray-500">📍 {r.address}</p>
                {r.phone && <p className="text-xs text-gray-500">📞 {r.phone}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}