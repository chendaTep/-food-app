
import { useEffect, useState } from "react";
import { apiFetch } from "../../api/client";

export default function CreateOrder() {
  const [restaurants, setRestaurants] = useState([]);
  const [menuItems, setMenuItems] = useState([]);

  const [restaurantId, setRestaurantId] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [quantities, setQuantities] = useState({});

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load restaurants when the page opens
  useEffect(() => {
    async function loadRestaurants() {
      try {
        const data = await apiFetch("/restaurants");
        setRestaurants(data);
      } catch (err) {
        setError(err.message);
      }
    }

    loadRestaurants();
  }, []);

  // Load food items when a restaurant is selected
  useEffect(() => {
    async function loadMenu() {
      if (!restaurantId) {
        setMenuItems([]);
        return;
      }

      try {
        setError("");
        const data = await apiFetch(
          `/menu?restaurant_id=${restaurantId}`
        );

        setMenuItems(data);
        setQuantities({});
      } catch (err) {
        setError(err.message);
      }
    }

    loadMenu();
  }, [restaurantId]);

  // Update food quantity
  function updateQuantity(itemId, quantity) {
    setQuantities((previous) => ({
      ...previous,
      [itemId]: Math.max(0, Number(quantity) || 0),
    }));
  }

  // Calculate total price
  const total = menuItems.reduce((sum, item) => {
    return (
      sum +
      Number(item.price) * (quantities[item.id] || 0)
    );
  }, 0);

  // Submit order
  async function handleSubmit(event) {
    event.preventDefault();

    const selectedItems = menuItems
      .filter((item) => (quantities[item.id] || 0) > 0)
      .map((item) => ({
        menu_item_id: item.id,
        quantity: quantities[item.id],
      }));

    if (!restaurantId) {
      setError("Please select a restaurant.");
      return;
    }

    if (!deliveryAddress.trim()) {
      setError("Please enter your delivery address.");
      return;
    }

    if (selectedItems.length === 0) {
      setError("Please select at least one food item.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const order = await apiFetch("/orders/", {
        method: "POST",
        body: JSON.stringify({
          restaurant_id: Number(restaurantId),
          delivery_address: deliveryAddress,
          items: selectedItems,
        }),
      });

      setSuccess(`Order #${order.id} created successfully!`);

      setDeliveryAddress("");
      setQuantities({});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto p-6">

      <h1 className="text-2xl font-bold mb-6">
        Create Your Order
      </h1>

      {error && (
        <p className="text-red-600 mb-4">{error}</p>
      )}

      {success && (
        <p className="text-green-600 mb-4">{success}</p>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Restaurant Selection */}
        <div>
          <label className="block font-medium mb-2">
            Select Restaurant
          </label>

          <select
            value={restaurantId}
            onChange={(event) => {
              setRestaurantId(event.target.value);
              setError("");
              setSuccess("");
            }}
            className="w-full border border-gray-300 rounded-xl p-3"
          >
            <option value="">Choose a restaurant</option>

            {restaurants.map((restaurant) => (
              <option
                key={restaurant.id}
                value={restaurant.id}
              >
                {restaurant.name}
              </option>
            ))}
          </select>
        </div>

        {/* Food Items */}
        {restaurantId && (
          <div>
            <h2 className="font-semibold text-lg mb-3">
              Available Food
            </h2>

            {menuItems.length === 0 ? (
              <p>No available food items found.</p>
            ) : (
              <div className="space-y-3">
                {menuItems.map((item) => (
                  <div
                    key={item.id}
                    className="border rounded-xl p-4 flex justify-between items-center gap-4"
                  >
                    <div>
                      <h3 className="font-semibold">
                        {item.name}
                      </h3>

                      <p className="text-gray-500 text-sm">
                        {item.description}
                      </p>

                      <p className="font-medium">
                        ${Number(item.price).toFixed(2)}
                      </p>
                    </div>

                    <input
                      type="number"
                      min="0"
                      value={quantities[item.id] || 0}
                      onChange={(event) =>
                        updateQuantity(
                          item.id,
                          event.target.value
                        )
                      }
                      className="w-20 border rounded-lg p-2"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Delivery Address */}
        <div>
          <label className="block font-medium mb-2">
            Delivery Address
          </label>

          <textarea
            value={deliveryAddress}
            onChange={(event) =>
              setDeliveryAddress(event.target.value)
            }
            placeholder="Enter your delivery address"
            className="w-full border rounded-xl p-3"
            rows="3"
          />
        </div>

        {/* Total */}
        <div className="border rounded-xl p-4">
          <p className="text-lg font-bold">
            Total: ${total.toFixed(2)}
          </p>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl p-3 disabled:opacity-50"
        >
          {loading ? "Submitting..." : "Place Order"}
        </button>

      </form>
    </div>
  );
}
