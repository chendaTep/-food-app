import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function PublicRoute({ children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (user) {
    const explicitFrom =
      typeof location.state?.from === "string" &&
      location.state.from.startsWith("/")
        ? location.state.from
        : null;
    const destination =
      user.role === "admin" && (!explicitFrom || explicitFrom === "/")
        ? "/admin"
        : explicitFrom || "/";
    return <Navigate to={destination} replace />;
  }

  return children;
}
