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
  const [newOrders, setNewOrders] = useState(0);
  const [pendingApplications, setPendingApplications] = useState(0);
  const [orderAlert, setOrderAlert] = useState(null);

  const menuRef = useRef(null);
  const previousPendingIds = useRef(null);
  const alertTimer = useRef(null);

  const isOwner = user?.role === "owner";
  const isAdmin = user?.role === "admin";
  const isCustomer = user?.role === "customer";
  const currentPath = `${location.pathname}${location.search}`;
  const totalBadgeCount = (isOwner ? newOrders : 0) + (isAdmin ? pendingApplications : 0);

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
        setOrderAlert(null);
      }
    }

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);

    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  // Check for newly received pending orders (owners & admins)
  useEffect(() => {
    if (!isOwner) {
      previousPendingIds.current = null;
      return;
    }

    let cancelled = false;

    async function loadCount() {
      try {
        const orders = await apiFetch("/owner/orders");

        if (cancelled || !Array.isArray(orders)) return;

        const pendingOrders = orders.filter(
          (order) => order.status === "pending"
        );

        const currentIds = new Set(
          pendingOrders.map((order) => String(order.id))
        );

        setNewOrders(pendingOrders.length);

        // First request: remember existing orders without showing an alert
        if (previousPendingIds.current === null) {
          previousPendingIds.current = currentIds;
          return;
        }

        // Find orders that were not pending during the previous check
        const newlyReceived = pendingOrders.filter(
          (order) =>
            !previousPendingIds.current.has(String(order.id))
        );

        previousPendingIds.current = currentIds;

        // Show alert if a new pending order is detected
        if (newlyReceived.length > 0) {
          const latestOrder = newlyReceived[newlyReceived.length - 1];

          setOrderAlert({
            id: latestOrder.id,
            count: newlyReceived.length,
          });

          if (alertTimer.current) {
            clearTimeout(alertTimer.current);
          }

          alertTimer.current = setTimeout(() => {
            setOrderAlert(null);
          }, 7000);
        }
      } catch {
        // Notification is optional
      }
    }

    loadCount();

    const timer = setInterval(loadCount, 20000);

    window.addEventListener("owner-orders-changed", loadCount);

    return () => {
      cancelled = true;
      clearInterval(timer);
      window.removeEventListener("owner-orders-changed", loadCount);

      if (alertTimer.current) {
        clearTimeout(alertTimer.current);
      }
    };
  }, [isOwner, location.pathname]);

  // Check for pending owner applications (admins)
  useEffect(() => {
    if (!isAdmin) return;

    let cancelled = false;

    async function loadPendingApplications() {
      try {
        const apps = await apiFetch("/owner-applications");
        if (cancelled || !Array.isArray(apps)) return;
        setPendingApplications(
          apps.filter((app) => app.status === "pending").length
        );
      } catch {
        // Badge is optional
      }
    }

    loadPendingApplications();

    const timer = setInterval(loadPendingApplications, 30000);
    window.addEventListener("owner-applications-changed", loadPendingApplications);

    return () => {
      cancelled = true;
      clearInterval(timer);
      window.removeEventListener(
        "owner-applications-changed",
        loadPendingApplications
      );
    };
  }, [isAdmin, location.pathname]);

  const itemClass =
    "flex w-full items-center px-4 py-3 text-sm font-medium text-ink transition hover:bg-orange-50 hover:text-brand";

 return (
  <>
    <header className="sticky top-0 z-30 border-b border-gray-100 bg-white/95 shadow-sm backdrop-blur-md">
      <nav className="relative mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* 1. Left: Munch Logo */}
        <Link to={isAdmin ? "/admin" : "/"} className="group flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-xl font-black text-white shadow-md shadow-orange-200 transition group-hover:scale-105">
            M
          </div>

          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-gray-900">
              Munch<span className="text-orange-500">.</span>
            </h1>
            <p className="-mt-1 text-[10px] font-medium tracking-widest text-gray-400">
              {isAdmin ? "ADMIN CONSOLE" : "FOOD DELIVERY"}
            </p>
          </div>
        </Link>

        {/* 2. Center: Primary Browse Links (Dead Center) */}
        <div className="hidden items-center justify-center gap-6 md:flex md:absolute md:left-1/2 md:-translate-x-1/2">
          {isAdmin ? (
            <>
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                    isActive
                      ? "bg-orange-50 text-orange-600"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`
                }
              >
                <span>Admin Dashboard</span>
                {pendingApplications > 0 && (
                  <span className="rounded-full bg-orange-500 px-2 py-0.5 text-[11px] font-bold text-white">
                    {pendingApplications}
                  </span>
                )}
              </NavLink>

              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                    isActive
                      ? "bg-orange-50 text-orange-600"
                      : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                  }`
                }
              >
                View Storefront ↗
              </NavLink>
            </>
          ) : (
            <>
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                    isActive
                      ? "bg-orange-50 text-orange-600"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`
                }
              >
                Restaurants
              </NavLink>

              <NavLink
                to="/menu"
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                    isActive
                      ? "bg-orange-50 text-orange-600"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`
                }
              >
                Menu
              </NavLink>

              {isCustomer && (
                <NavLink
                  to="/become-owner"
                  className={({ isActive }) =>
                    `rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                      isActive
                        ? "bg-orange-50 text-orange-600"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    }`
                  }
                >
                  Become an Owner
                </NavLink>
              )}
            </>
          )}
        </div>

          {/* Right side */}
          <div className="flex items-center gap-2.5 sm:gap-4">

            {user ? (
              /* Logged-in profile dropdown */
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  className={`flex items-center gap-2 rounded-xl border px-2 py-2 transition sm:gap-3 sm:px-3 ${
                    menuOpen
                      ? "border-orange-200 bg-orange-50"
                      : "border-transparent hover:border-gray-100 hover:bg-gray-50"
                  }`}
                >
                  <div className="relative">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-base font-bold text-orange-600 ring-2 ring-white">
                      {user.name?.charAt(0).toUpperCase()}
                    </div>

                    {totalBadgeCount > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                        {totalBadgeCount}
                      </span>
                    )}
                  </div>

                  <div className="hidden text-left sm:block">
                    <p className="max-w-28 truncate text-sm font-semibold text-gray-800">
                      {user.name}
                    </p>
                    <p className="text-xs capitalize text-gray-400">
                      {user.role}
                    </p>
                  </div>

                  <svg
                    className={`hidden h-4 w-4 text-gray-400 transition-transform sm:block ${
                      menuOpen ? "rotate-180" : ""
                    }`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>

                {/* Dropdown */}
                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-3 w-64 overflow-hidden rounded-2xl border border-gray-100 bg-white py-2 shadow-xl shadow-gray-200/60"
                  >
                    <div className="border-b border-gray-100 px-4 py-3">
                      <p className="text-sm font-bold text-gray-800">
                        {user.name}
                      </p>
                      <p className="text-xs capitalize text-gray-400">
                        {user.role} account
                      </p>
                    </div>

                    <div className="py-1">
                      {isAdmin ? (
                        <>
                          <Link
                            to="/admin"
                            role="menuitem"
                            className={itemClass}
                            onClick={() => setMenuOpen(false)}
                          >
                            <span className="mr-3 text-lg">📊</span>
                            Admin Dashboard
                          </Link>

                          <Link
                            to="/admin?tab=applications"
                            role="menuitem"
                            className={`${itemClass} justify-between`}
                            onClick={() => setMenuOpen(false)}
                          >
                            <span>
                              <span className="mr-3 text-lg">📋</span>
                              Owner Applications
                            </span>

                            {pendingApplications > 0 && (
                              <span className="rounded-full bg-orange-500 px-2 py-0.5 text-xs font-bold text-white">
                                {pendingApplications}
                              </span>
                            )}
                          </Link>

                          <Link
                            to="/"
                            role="menuitem"
                            className={itemClass}
                            onClick={() => setMenuOpen(false)}
                          >
                            <span className="mr-3 text-lg">🌐</span>
                            View Storefront
                          </Link>

                          <Link
                            to="/profile"
                            role="menuitem"
                            className={itemClass}
                            onClick={() => setMenuOpen(false)}
                          >
                            <span className="mr-3 text-lg">👤</span>
                            My Profile
                          </Link>
                        </>
                      ) : (
                        <>
                          <Link
                            to="/profile"
                            role="menuitem"
                            className={itemClass}
                            onClick={() => setMenuOpen(false)}
                          >
                            <span className="mr-3 text-lg">👤</span>
                            My Profile
                          </Link>

                          <Link
                            to="/orders"
                            role="menuitem"
                            className={itemClass}
                            onClick={() => setMenuOpen(false)}
                          >
                            <span className="mr-3 text-lg">📦</span>
                            My Orders
                          </Link>

                          {isCustomer && (
                            <Link
                              to="/become-owner"
                              role="menuitem"
                              className={itemClass}
                              onClick={() => setMenuOpen(false)}
                            >
                              <span className="mr-3 text-lg">🏪</span>
                              Become an Owner
                            </Link>
                          )}

                          {isOwner && (
                            <>
                              <Link
                                to="/owner"
                                role="menuitem"
                                className={`${itemClass} justify-between`}
                                onClick={() => setMenuOpen(false)}
                              >
                                <span>
                                  <span className="mr-3 text-lg">🔔</span>
                                  Incoming Orders
                                </span>

                                {newOrders > 0 && (
                                  <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">
                                    {newOrders}
                                  </span>
                                )}
                              </Link>

                              <Link
                                to="/manage-restaurants"
                                role="menuitem"
                                className={itemClass}
                                onClick={() => setMenuOpen(false)}
                              >
                                <span className="mr-3 text-lg">🏪</span>
                                Manage Restaurants
                              </Link>
                            </>
                          )}
                        </>
                      )}
                    </div>

                    <div className="mx-3 border-t border-gray-100" />

                    <button
                      role="menuitem"
                      className="flex w-full items-center px-4 py-3 text-left text-sm font-semibold text-red-500 transition hover:bg-red-50"
                      onClick={() => {
                        setMenuOpen(false);
                        setConfirmOpen(true);
                      }}
                    >
                      <span className="mr-3 text-lg">↪</span>
                      Log Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Guest auth actions */
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  state={{ from: currentPath }}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 hover:text-gray-900"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  state={{ from: currentPath }}
                  className="rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-orange-200 transition hover:bg-orange-600"
                >
                  Sign up
                </Link>
              </div>
            )}

            {/* Cart (hidden for Admin console mode) */}
            {!isAdmin && (
              <NavLink
                to="/cart"
                aria-label={`Cart${count > 0 ? `, ${count} items` : ""}`}
                className={({ isActive }) =>
                  `relative flex h-11 w-11 items-center justify-center rounded-xl transition ${
                    isActive
                      ? "bg-orange-500 text-white shadow-md shadow-orange-200"
                      : "bg-gray-50 text-gray-600 hover:bg-orange-50 hover:text-orange-500"
                  }`
                }
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-6 w-6"
                >
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
                </svg>

                {count > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-orange-500 px-1 text-[10px] font-bold text-white">
                    {count}
                  </span>
                )}
              </NavLink>
            )}
          </div>
        </nav>
      </header>

      {/* New order notification */}
      {isOwner && orderAlert && (
        <div className="fixed right-4 top-20 z-50 w-[calc(100%-2rem)] max-w-sm animate-in slide-in-from-top-2 rounded-2xl border border-orange-200 bg-white p-4 shadow-xl shadow-orange-100 sm:right-6">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-xl">
              🔔
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-bold text-gray-900">
                New order received!
              </p>

              <p className="mt-1 text-sm text-gray-500">
                {orderAlert.count > 1
                  ? `${orderAlert.count} new orders are waiting for you.`
                  : `Order #${orderAlert.id} is waiting for your acceptance.`}
              </p>

              <Link
                to="/owner"
                onClick={() => setOrderAlert(null)}
                className="mt-3 inline-flex items-center rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-600"
              >
                View Incoming Orders
              </Link>
            </div>

            <button
              onClick={() => setOrderAlert(null)}
              aria-label="Close notification"
              className="rounded-lg px-2 py-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmOpen}
        title="Log out?"
        message="Are you sure you want to log out?"
        confirmText="Yes, log out"
        onConfirm={() => {
          setConfirmOpen(false);
          setNewOrders(0);
          setPendingApplications(0);
          setOrderAlert(null);
          logout();
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
