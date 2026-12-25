import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  getAdminOrders,
  getAdminRestaurants,
  getAdminStats,
  getAdminUsers,
} from "../../api/adminApi";
import { getAllOwnerApplications } from "../../api/ownerApplicationApi";
import { useAuth } from "../../context/AuthContext";
import AdminApplicationsTab from "./AdminApplicationsTab";
import AdminOrdersTab from "./AdminOrdersTab";
import AdminRestaurantsTab from "./AdminRestaurantsTab";
import AdminUsersTab from "./AdminUsersTab";

const VALID_TABS = new Set([
  "overview",
  "applications",
  "restaurants",
  "users",
  "orders",
]);

export default function AdminDashboardPage({ initialTab = "overview" }) {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const tabFromUrl = searchParams.get("tab");
  const activeTab = VALID_TABS.has(tabFromUrl) ? tabFromUrl : initialTab;

  const [stats, setStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const fetchAllData = useCallback(async ({ isManualRefresh = false } = {}) => {
    if (isManualRefresh) setRefreshing(true);
    try {
      const [statsRes, appsRes, restRes, usersRes, ordersRes] =
        await Promise.all([
          getAdminStats(),
          getAllOwnerApplications(),
          getAdminRestaurants(),
          getAdminUsers(),
          getAdminOrders(),
        ]);

      setStats(statsRes);
      setApplications(Array.isArray(appsRes) ? appsRes : []);
      setRestaurants(Array.isArray(restRes) ? restRes : []);
      setUsers(Array.isArray(usersRes) ? usersRes : []);
      setOrders(Array.isArray(ordersRes) ? ordersRes : []);
    } catch (err) {
      setError(err.message || "Failed to load admin dashboard data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      getAdminStats(),
      getAllOwnerApplications(),
      getAdminRestaurants(),
      getAdminUsers(),
      getAdminOrders(),
    ])
      .then(([statsRes, appsRes, restRes, usersRes, ordersRes]) => {
        if (cancelled) return;
        setStats(statsRes);
        setApplications(Array.isArray(appsRes) ? appsRes : []);
        setRestaurants(Array.isArray(restRes) ? restRes : []);
        setUsers(Array.isArray(usersRes) ? usersRes : []);
        setOrders(Array.isArray(ordersRes) ? ordersRes : []);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || "Failed to load admin dashboard data.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function selectTab(tabKey) {
    setError("");
    setNotice("");
    setSearchParams({ tab: tabKey });
  }

  const pendingApps = applications.filter((a) => a.status === "pending");

  const navTabs = [
    { key: "overview", label: "Overview", icon: "📊" },
    {
      key: "applications",
      label: "Applications",
      icon: "📋",
      badge: pendingApps.length,
      highlightBadge: true,
    },
    {
      key: "restaurants",
      label: "Restaurants",
      icon: "🏪",
      badge: restaurants.length,
    },
    { key: "users", label: "Users", icon: "👥", badge: users.length },
    { key: "orders", label: "Orders", icon: "📦", badge: orders.length },
  ];

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* Header */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-500 to-orange-600 p-7 text-white shadow-lg shadow-orange-200/60 sm:p-9">
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-24 right-32 h-56 w-56 rounded-full bg-white/10" />

          <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex rounded-full bg-white/20 px-3 py-1 text-xs font-bold tracking-wider">
                ADMIN CONTROL CENTER
              </span>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Platform Dashboard
              </h1>
              <p className="mt-2 max-w-xl text-sm text-orange-50 sm:text-base">
                Manage owner applications, restaurants, menus, users, and orders
                across Munch.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/25"
              >
                View Storefront ↗
              </Link>
              <button
                type="button"
                disabled={refreshing}
                onClick={() => fetchAllData({ isManualRefresh: true })}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-orange-600 shadow-sm transition hover:bg-orange-50 disabled:opacity-60"
              >
                <span>↻</span> {refreshing ? "Refreshing..." : "Refresh"}
              </button>
            </div>
          </div>
        </section>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4">
          {navTabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => selectTab(tab.key)}
                className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition ${
                  active
                    ? "bg-orange-500 text-white shadow-sm shadow-orange-200"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-orange-200 hover:text-orange-600"
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
                {typeof tab.badge === "number" && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      active
                        ? "bg-white/20 text-white"
                        : tab.highlightBadge && tab.badge > 0
                          ? "bg-orange-500 text-white"
                          : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Alerts */}
        {error && (
          <div
            role="alert"
            className="flex items-center justify-between rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError("")}
              className="font-bold text-red-500 hover:text-red-700"
            >
              ✕
            </button>
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="flex items-center justify-between rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-medium text-green-700"
          >
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice("")}
              className="font-bold text-green-600 hover:text-green-800"
            >
              ✕
            </button>
          </div>
        )}

        {/* Active Tab Content */}
        {loading ? (
          <div className="animate-pulse space-y-5">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="h-28 rounded-2xl bg-white" />
              ))}
            </div>
            <div className="h-64 rounded-3xl bg-white" />
          </div>
        ) : (
          <>
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* KPI Cards */}
                <section className="grid grid-cols-2 gap-4 lg:grid-cols-5">
                  <button
                    type="button"
                    onClick={() => selectTab("users")}
                    className="rounded-2xl border border-slate-100 bg-white p-5 text-left shadow-sm transition hover:border-orange-200 hover:shadow-md"
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Total Users
                    </p>
                    <p className="mt-2 text-3xl font-extrabold text-slate-900">
                      {stats?.total_users ?? users.length}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {stats?.customers_count ?? 0} cust ·{" "}
                      {stats?.owners_count ?? 0} owners ·{" "}
                      {stats?.admins_count ?? 0} admin
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => selectTab("restaurants")}
                    className="rounded-2xl border border-slate-100 bg-white p-5 text-left shadow-sm transition hover:border-orange-200 hover:shadow-md"
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Restaurants
                    </p>
                    <p className="mt-2 text-3xl font-extrabold text-slate-900">
                      {stats?.total_restaurants ?? restaurants.length}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {stats?.active_restaurants ?? 0} active ·{" "}
                      {stats?.inactive_restaurants ?? 0} inactive
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => selectTab("orders")}
                    className="rounded-2xl border border-slate-100 bg-white p-5 text-left shadow-sm transition hover:border-orange-200 hover:shadow-md"
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Total Orders
                    </p>
                    <p className="mt-2 text-3xl font-extrabold text-slate-900">
                      {stats?.total_orders ?? orders.length}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {stats?.pending_orders ?? 0} pending ·{" "}
                      {stats?.delivered_orders ?? 0} delivered
                    </p>
                  </button>

                  <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Platform Revenue
                    </p>
                    <p className="mt-2 text-3xl font-extrabold text-green-600">
                      ${Number(stats?.total_revenue ?? 0).toFixed(2)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Excludes cancelled orders
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => selectTab("applications")}
                    className="rounded-2xl border border-slate-100 bg-white p-5 text-left shadow-sm transition hover:border-orange-200 hover:shadow-md"
                  >
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Pending Requests
                    </p>
                    <p className="mt-2 text-3xl font-extrabold text-amber-600">
                      {stats?.pending_applications ?? pendingApps.length}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Owner applications waiting
                    </p>
                  </button>
                </section>

                {/* Quick Activity Grid */}
                <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  {/* Pending Applications Preview */}
                  <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-extrabold text-slate-900">
                        Pending Owner Applications
                      </h2>
                      <button
                        type="button"
                        onClick={() => selectTab("applications")}
                        className="text-xs font-bold text-orange-600 hover:underline"
                      >
                        Manage all →
                      </button>
                    </div>

                    {pendingApps.length === 0 ? (
                      <p className="mt-6 rounded-2xl bg-slate-50 py-8 text-center text-sm text-slate-500">
                        No pending applications right now.
                      </p>
                    ) : (
                      <div className="mt-4 space-y-3">
                        {pendingApps.slice(0, 4).map((app) => (
                          <div
                            key={app.id}
                            className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-bold text-slate-900">
                                {app.restaurant_name}
                              </p>
                              <p className="truncate text-xs text-slate-500">
                                {app.applicant_name || `User #${app.user_id}`} ·{" "}
                                {app.address}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => selectTab("applications")}
                              className="shrink-0 rounded-xl bg-orange-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-600"
                            >
                              Review
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Recent Orders Preview */}
                  <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-extrabold text-slate-900">
                        Recent Platform Orders
                      </h2>
                      <button
                        type="button"
                        onClick={() => selectTab("orders")}
                        className="text-xs font-bold text-orange-600 hover:underline"
                      >
                        View all →
                      </button>
                    </div>

                    {orders.length === 0 ? (
                      <p className="mt-6 rounded-2xl bg-slate-50 py-8 text-center text-sm text-slate-500">
                        No orders placed yet.
                      </p>
                    ) : (
                      <div className="mt-4 space-y-3">
                        {orders.slice(0, 5).map((order) => (
                          <div
                            key={order.id}
                            className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-bold text-slate-900">
                                Order #{order.id} ·{" "}
                                {order.restaurant_name ||
                                  `Restaurant #${order.restaurant_id}`}
                              </p>
                              <p className="truncate text-xs text-slate-500">
                                {order.customer_name || `User #${order.user_id}`}{" "}
                                ·{" "}
                                <span className="capitalize">
                                  {order.status.replace("_", " ")}
                                </span>
                              </p>
                            </div>
                            <span className="shrink-0 text-sm font-extrabold text-orange-600">
                              ${Number(order.total).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              </div>
            )}

            {activeTab === "applications" && (
              <AdminApplicationsTab
                applications={applications}
                onDataChanged={fetchAllData}
                onNotice={setNotice}
                onError={setError}
              />
            )}

            {activeTab === "restaurants" && (
              <AdminRestaurantsTab
                restaurants={restaurants}
                users={users}
                onDataChanged={fetchAllData}
                onNotice={setNotice}
                onError={setError}
              />
            )}

            {activeTab === "users" && (
              <AdminUsersTab
                users={users}
                currentUserId={user?.id}
                onDataChanged={fetchAllData}
                onNotice={setNotice}
                onError={setError}
              />
            )}

            {activeTab === "orders" && (
              <AdminOrdersTab
                orders={orders}
                onDataChanged={fetchAllData}
                onNotice={setNotice}
                onError={setError}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
