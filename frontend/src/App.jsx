import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import RestaurantManagePage from "./features/restaurants/RestaurantManagePage";
import SearchPage from "./features/search/SearchPage";
import ProtectedRoute from "./components/ProtectedRoute";

function LoginPlaceholder() {
  const navigate = useNavigate();

  const handleMockLogin = () => {
    // Save a mock token or user role to localStorage so ProtectedRoute lets you in
    localStorage.setItem("token", "mock-owner-token");
    localStorage.setItem("user", JSON.stringify({ role: "owner" }));

    // Redirect to your management page
    navigate("/manage-restaurants");
    window.location.reload(); // Refresh to update auth state
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <div className="p-8 bg-white shadow-md rounded-lg text-center max-w-md">
        <h1 className="text-2xl font-bold mb-4">Login Required</h1>
        <p className="text-gray-600 mb-6">Click below to simulate logging in as an owner and access the dashboard.</p>
        <button
          onClick={handleMockLogin}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition font-medium"
        >
          Log In as Owner (Quick Test)
        </button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/manage-restaurants" replace />} />
      <Route path="/login" element={<LoginPlaceholder />} />
      <Route path="/search" element={<SearchPage />} />
      <Route
        path="/manage-restaurants"
        element={
          <ProtectedRoute roles={["owner", "admin"]}>
            <RestaurantManagePage />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}