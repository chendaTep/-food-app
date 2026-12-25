import { Routes, Route } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import Layout from "./components/Layout";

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

// Owner & Applications
import OwnerPage from "./features/owner/OwnerPage";
import BecomeOwnerPage from "./features/owner/BecomeOwnerPage";
import AdminDashboardPage from "./features/admin/AdminDashboardPage";

export default function App() {
  return (
    <Routes>
      {/* Auth pages without the navbar */}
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

      {/* Main app layout — browsing & cart are public; ordering & account pages require login */}
      <Route element={<Layout />}>
        {/* Public guest-accessible browsing & cart */}
        <Route path="/" element={<HomePage />} />
        <Route path="/restaurants/:id" element={<RestaurantPage />} />
        <Route path="/menu" element={<MenuPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/cart" element={<CartPage />} />

        {/* Authenticated user routes */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/become-owner"
          element={
            <ProtectedRoute>
              <BecomeOwnerPage />
            </ProtectedRoute>
          }
        />

        {/* Order Management */}
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <MyOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/create"
          element={
            <ProtectedRoute>
              <CreateOrder />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/:orderId"
          element={
            <ProtectedRoute>
              <OrderDetails />
            </ProtectedRoute>
          }
        />

        {/* Owner & Admin routes */}
        <Route
          path="/manage-restaurants"
          element={
            <ProtectedRoute roles={["owner", "admin"]}>
              <RestaurantManagePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/owner"
          element={
            <ProtectedRoute roles={["owner", "admin"]}>
              <OwnerPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={["admin"]}>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/applications"
          element={
            <ProtectedRoute roles={["admin"]}>
              <AdminDashboardPage initialTab="applications" />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
}
