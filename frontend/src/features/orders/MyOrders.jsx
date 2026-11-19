import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../../api/client";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrders() {
      try {
        const data = await apiFetch("/orders/");
        setOrders(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, []);

  if (loading) {
    return <div className="p-6">Loading your orders...</div>;
  }

  if (error) {
    return (
      <div className="p-6 text-red-600">
        Error: {error}
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Orders</h1>

        <Link
          to="/orders/create"
          className="bg-orange-500 text-white px-4 py-2 rounded-xl"
        >
          Create Order
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="border rounded-xl p-8 text-center">
          <h2 className="font-semibold text-lg">
            No orders yet
          </h2>

          <p className="text-gray-500 mt-2">
            Your orders will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="border rounded-xl p-5 shadow-sm"
            >
              <div className="flex justify-between items-center">
                <h2 className="font-bold text-lg">
                  Order #{order.id}
                </h2>

                <span
                  className={`px-3 py-1 rounded-full uppercase ${
                    order.status === "paid"
                      ? "bg-green-100 text-green-700"
                      : "bg-orange-100 text-orange-700"
                  }`}
                >
                  {order.status}
                </span>
              </div>

              <p className="text-gray-500 text-sm mt-2">
                {new Date(order.created_at).toLocaleString()}
              </p>

              <p className="mt-2">
                Delivery address: {order.delivery_address}
              </p>

              <p className="font-semibold mt-2">
                Total: ${Number(order.total).toFixed(2)}
              </p>

              <Link
                to={`/orders/${order.id}`}
                className="inline-block mt-4 text-orange-600 font-semibold hover:underline"
              >
                View Details →
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}