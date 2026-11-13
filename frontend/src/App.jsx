import { Routes, Route } from "react-router-dom";
import RestaurantManagePage from "./features/restaurants/RestaurantManagePage";
import SearchPage from "./features/search/SearchPage";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import Layout from "./components/Layout";
import HomePage from "./features/home/HomePage";
import LoginPage from "./features/auth/LoginPage";
import RegisterPage from "./features/auth/RegisterPage";
import ProfilePage from "./features/profile/ProfilePage";

export default function App() {
  return (
    <Routes>
      {/* Pages without the navbar */}
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

      {/* Pages that need login, all inside the Layout */}
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/" element={<HomePage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route
          path="/manage-restaurants"
          element={
            <ProtectedRoute roles={["owner", "admin"]}>
              <RestaurantManagePage />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
}