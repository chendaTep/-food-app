import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../features/cart/CartContext";
import ConfirmModal from "./ConfirmModal";

// Teammates: add your page here.
// "roles" says who sees the link.
const links = [
  { to: "/", label: "Home", roles: ["customer", "owner", "admin"] },
  { to: "/menu", label: "Menu", roles: ["customer", "owner", "admin"] },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();

  const visibleLinks = links.filter((l) => l.roles.includes(user.role));

  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const menuRef = useRef(null);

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

  const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive
      ? "bg-brand/10 text-brand"
      : "text-muted hover:text-ink"
    }`;

  const itemClass =
    "block w-full px-4 py-2 text-left text-sm text-ink hover:bg-brand/10";

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-surface/90 backdrop-blur">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">

          {/* Logo */}
          <Link
            to="/"
            className="text-2xl font-extrabold tracking-tight text-brand"
          >
            Munch
          </Link>

          {/* Main navigation */}
          <div className="flex items-center gap-1">
            {visibleLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                className={linkClass}
              >
                {l.label}
              </NavLink>
            ))}
          </div>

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
                {/* Avatar */}
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand font-bold text-white">
                  {user.name?.charAt(0).toUpperCase()}
                </div>

                {/* Name + role */}
                <div className="hidden text-left sm:block">
                  <p className="text-sm font-medium leading-tight">
                    {user.name}
                  </p>

                  <p className="text-xs capitalize text-muted">
                    {user.role}
                  </p>
                </div>

                {/* Arrow */}
                <span className="text-xs text-muted">
                  ▾
                </span>
              </button>

              {/* Dropdown */}
              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-line bg-surface py-1 shadow-xl"
                >
                  {/* Profile */}
                  <Link
                    to="/profile"
                    className={itemClass}
                    onClick={() => setMenuOpen(false)}
                  >
                    Profile
                  </Link>

                  {/* Orders */}
                  <Link
                    to="/orders"
                    className={itemClass}
                    onClick={() => setMenuOpen(false)}
                  >
                    My Orders
                  </Link>

                  {/* Restaurant management */}
                  {(user.role === "owner" || user.role === "admin") && (
                    <Link
                      to="/manage-restaurants"
                      className={itemClass}
                      onClick={() => setMenuOpen(false)}
                    >
                      Manage Restaurants
                    </Link>
                  )}

                  {/* Divider */}
                  <div className="my-1 border-t border-line" />

                  {/* Logout */}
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
                `relative rounded-lg p-2 transition ${isActive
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

              {/* Cart count */}
              {count > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-xs font-bold text-white">
                  {count}
                </span>
              )}
            </NavLink>
          </div>
        </nav>
      </header>

      {/* Logout confirmation modal */}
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