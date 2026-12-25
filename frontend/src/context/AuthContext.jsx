import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiFetch } from "../api/client";

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const saved = localStorage.getItem("user");
    const token = localStorage.getItem("token");
    if (!saved || !token) return null;
    return JSON.parse(saved);
  } catch {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  const login = useCallback((data) => {
    // data = { id, name, email, role, access_token }
    localStorage.setItem("token", data.access_token);
    const userInfo = { ...data };
    delete userInfo.access_token;
    localStorage.setItem("user", JSON.stringify(userInfo));
    setUser(userInfo);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }, []);

  const updateUser = useCallback((newInfo) => {
    setUser((prev) => {
      const merged = prev ? { ...prev, ...newInfo } : { ...newInfo };
      localStorage.setItem("user", JSON.stringify(merged));
      return merged;
    });
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) return null;

    try {
      const freshUser = await apiFetch("/auth/me");
      localStorage.setItem("user", JSON.stringify(freshUser));
      setUser(freshUser);
      return freshUser;
    } catch (err) {
      if (err?.status === 401) {
        logout();
      }
      return null;
    }
  }, [logout]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    let cancelled = false;

    apiFetch("/auth/me")
      .then((freshUser) => {
        if (cancelled) return;
        localStorage.setItem("user", JSON.stringify(freshUser));
        setUser(freshUser);
      })
      .catch((err) => {
        if (!cancelled && err?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setUser(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
