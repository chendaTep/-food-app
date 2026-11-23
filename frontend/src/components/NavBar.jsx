import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { apiFetch } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import ConfirmModal from "./ConfirmModal";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [newOrders, setNewOrders] = useState(0); // orders waiting for the owner

  const menuRef = useRef(null);

  const isOwner = user.role === "owner" || user.role === "admin";

  // Close the dropdown when clicking outside or pressing Escape
  useEffect(() => {
    function handleClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }

    function handleKey(e) {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setConfirmOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);

    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  // Owner badge: count orders that are still "pending" (not started yet).
  // Refreshes on page change, every 20 seconds, and when the owner page
  // moves an order forward.
  useEffect(() => {
    if (!isOwner) return;

    let cancelled = false;

    async function loadCount() {
      try {
        const orders = await apiFetch("/owner/orders");
        if (!cancelled) {
          setNewOrders(orders.filter((o) => o.status === "pending").length);
        }
      } catch {
        // the badge is optional, ignore errors
      }
    }

    loadCount();
    const timer = setInterval(loadCount, 20000);
    window.addEventListener("owner-orders-changed", loadCount);

    return () => {
      cancelled = true;
      clearInterval(timer);
      window.removeEventListener("owner-orders-changed", loadCount);
    };
  }, [isOwner, location.pathname]);

  const itemClass =
    "block w-full px-4 py-2 text-left text-sm text-ink hover:bg-brand/10";

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-surface/90 backdrop-blur">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          {/* Logo (click = go Home) */}
          <Link
            to="/"
            className="text-2xl font-extrabold tracking-tight text-brand"
          >
            Munch
          </Link>

          {/* Right side: Profile → Cart */}
          <div className="flex items-center gap-2">
            {/* Profile dropdown */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((o) => !o)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="flex items-center gap-3 rounded-lg px-2 py-1 transition hover:bg-brand/10"
              >
                <div className="relative">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand font-bold text-white">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>

                  {/* New orders badge on the avatar */}
                  {isOwner && newOrders > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-bad px-1 text-xs font-bold text-white">
                      {newOrders}
                    </span>
                  )}
                </div>

                <div className="hidden text-left sm:block">
                  <p className="text-sm font-medium leading-tight">
                    {user.name}
                  </p>
                  <p className="text-xs capitalize text-muted">{user.role}</p>
                </div>

                <span className="text-xs text-muted">▾</span>
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-line bg-surface py-1 shadow-xl"
                >
                  <Link
                    to="/profile"
                    className={itemClass}
                    onClick={() => setMenuOpen(false)}
                  >
                    Profile
                  </Link>

                  <Link
                    to="/orders"
                    className={itemClass}
                    onClick={() => setMenuOpen(false)}
                  >
                    My Orders
                  </Link>

                  {isOwner && (
                    <>
                      <Link
                        to="/owner"
                        className={`${itemClass} flex items-center justify-between`}
                        onClick={() => setMenuOpen(false)}
                      >
                        <span>Incoming Orders</span>
                        {newOrders > 0 && (
                          <span className="rounded-full bg-bad px-2 py-0.5 text-xs font-bold text-white">
                            {newOrders}
                          </span>
                        )}
                      </Link>

                      <Link
                        to="/manage-restaurants"
                        className={itemClass}
                        onClick={() => setMenuOpen(false)}
                      >
                        Manage Restaurants
                      </Link>
                    </>
                  )}

                  <div className="my-1 border-t border-line" />

                  <button
                    className={`${itemClass} text-bad`}
                    onClick={() => {
                      setMenuOpen(false);
                      setConfirmOpen(true);
                    }}
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>

            {/* Cart */}
            <NavLink
              to="/cart"
              aria-label="Cart"
              className={({ isActive }) =>
                `relative rounded-lg p-2 transition ${
                  isActive
                    ? "bg-brand/10 text-brand"
                    : "text-muted hover:text-ink"
                }`
              }
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6"
              >
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
              </svg>

              {count > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-xs font-bold text-white">
                  {count}
                </span>
              )}
            </NavLink>
          </div>
        </nav>
      </header>

      <ConfirmModal
        open={confirmOpen}
        title="Log out?"
        message="Are you sure you want to log out?"
        confirmText="Yes, log out"
        onConfirm={() => {
          setConfirmOpen(false);
          logout();
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}