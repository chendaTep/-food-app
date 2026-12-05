
import { Routes, Route } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import Layout from "./components/Layout";

// Cart Context
import { CartProvider } from "./context/CartContext";

import HomePage from "./features/home/HomePage";
import LoginPage from "./features/auth/LoginPage";
import RegisterPage from "./features/auth/RegisterPage";
import ProfilePage from "./features/profile/ProfilePage";

// Menu
import MenuPage from "./features/menu/MenuPage";

// Restaurant Management
import RestaurantManagePage from "./features/restaurants/RestaurantManagePage";
import RestaurantPage from "./features/restaurants/RestaurantPage";

// Cart Management
import CartPage from "./features/cart/CartPage";

// Search
import SearchPage from "./features/search/SearchPage";

// Order Management
import CreateOrder from "./features/orders/CreateOrder";
import MyOrders from "./features/orders/MyOrders";
import OrderDetails from "./features/orders/OrderDetails";

// Owner: incoming orders + menu
import OwnerPage from "./features/owner/OwnerPage";

export default function App() {
  return (
    <CartProvider>
      <Routes>
        {/* Pages without the navbar */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          }
        />

        <Route
          path="/register"
          element={
            <PublicRoute>
              <RegisterPage />
            </PublicRoute>
          }
        />

        {/* Pages that need login, inside Layout */}
        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<HomePage />} />

          {/* Restaurant */}
          <Route path="/restaurants/:id" element={<RestaurantPage />} />

          {/* Menu */}
          <Route path="/menu" element={<MenuPage />} />

          {/* Profile */}
          <Route path="/profile" element={<ProfilePage />} />

          {/* Search */}
          <Route path="/search" element={<SearchPage />} />

          {/* Cart */}
          <Route path="/cart" element={<CartPage />} />

          {/* Restaurant Management */}
          <Route
            path="/manage-restaurants"
            element={
              <ProtectedRoute roles={["owner", "admin"]}>
                <RestaurantManagePage />
              </ProtectedRoute>
            }
          />

          {/* Owner */}
          <Route
            path="/owner"
            element={
              <ProtectedRoute roles={["owner", "admin"]}>
                <OwnerPage />
              </ProtectedRoute>
            }
          />

          {/* Order Management */}
          <Route path="/orders" element={<MyOrders />} />
          <Route path="/orders/create" element={<CreateOrder />} />
          <Route path="/orders/:orderId" element={<OrderDetails />} />
        </Route>
      </Routes>
    </CartProvider>
  );
}
