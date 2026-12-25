import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  getMyOwnerApplications,
  submitOwnerApplication,
} from "../../api/ownerApplicationApi";
import Button from "../../components/Button";

const STATUS_STYLES = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  approved: "bg-green-50 text-green-700 border-green-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};

const STATUS_LABELS = {
  pending: "Pending Review",
  approved: "Approved",
  rejected: "Rejected",
};

function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function BecomeOwnerPage() {
  const { user, refreshUser } = useAuth();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Form fields
  const [restaurantName, setRestaurantName] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");

  const handleRefresh = useCallback(async () => {
    try {
      setRefreshing(true);
      setError("");

      const [, myApps] = await Promise.all([
        refreshUser(),
        getMyOwnerApplications(),
      ]);

      setApplications(Array.isArray(myApps) ? myApps : []);
    } catch (err) {
      setError(err.message || "Unable to load application status.");
    } finally {
      setRefreshing(false);
    }
  }, [refreshUser]);

  useEffect(() => {
    let cancelled = false;

    Promise.all([refreshUser(), getMyOwnerApplications()])
      .then(([, myApps]) => {
        if (!cancelled) {
          setApplications(Array.isArray(myApps) ? myApps : []);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || "Unable to load application status.");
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
  }, [refreshUser]);

  const isOwner = user?.role === "owner";
  const isAdmin = user?.role === "admin";
  const pendingApplication = applications.find(
    (app) => app.status === "pending"
  );
  const latestApplication = applications[0] || null;
  const wasRejected =
    !pendingApplication && latestApplication?.status === "rejected";

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const trimmedName = restaurantName.trim();
    const trimmedDesc = description.trim();
    const trimmedAddress = address.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2 || trimmedName.length > 150) {
      setError("Restaurant name must be between 2 and 150 characters.");
      return;
    }

    if (trimmedAddress.length < 5 || trimmedAddress.length > 255) {
      setError("Address must be between 5 and 255 characters.");
      return;
    }

    if (trimmedPhone.length < 5 || trimmedPhone.length > 30) {
      setError("Phone number must be between 5 and 30 characters.");
      return;
    }

    try {
      setSubmitting(true);

      const created = await submitOwnerApplication({
        restaurant_name: trimmedName,
        description: trimmedDesc || null,
        address: trimmedAddress,
        phone: trimmedPhone,
      });

      setApplications((prev) => [created, ...prev]);
      setSuccessMsg(
        "Your application has been submitted! An admin will review it soon."
      );
      setRestaurantName("");
      setDescription("");
      setAddress("");
      setPhone("");
    } catch (err) {
      setError(err.message || "Failed to submit your application.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100";

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="animate-pulse space-y-6">
          <div className="h-44 rounded-3xl bg-slate-200" />
          <div className="h-72 rounded-3xl bg-white" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Hero Header */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 via-orange-500 to-orange-600 p-7 text-white shadow-lg shadow-orange-200/60 sm:p-10">
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-24 right-32 h-56 w-56 rounded-full bg-white/10" />

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center rounded-full border border-white/30 bg-white/15 px-3.5 py-1 text-xs font-bold tracking-wider">
              🏪 PARTNER WITH MUNCH
            </span>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Become a Restaurant Owner
            </h1>

            <p className="mt-3 text-sm leading-6 text-orange-50 sm:text-base">
              Apply to list your restaurant on Munch. Once an admin approves your
              application, your account is upgraded to Owner and your restaurant
              is created automatically.
            </p>
          </div>
        </section>

        {/* How it works steps */}
        <section className="grid gap-4 sm:grid-cols-3">
          {[
            {
              step: "1",
              title: "Submit Details",
              text: "Fill in your restaurant name, address, phone number, and description.",
            },
            {
              step: "2",
              title: "Admin Review",
              text: "Our team reviews your application and approves or sends feedback.",
            },
            {
              step: "3",
              title: "Start Selling",
              text: "Your account becomes an Owner so you can add menu items and accept orders.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-orange-100 text-sm font-extrabold text-orange-600">
                {item.step}
              </span>
              <h2 className="mt-3 font-bold text-slate-900">{item.title}</h2>
              <p className="mt-1 text-sm leading-5 text-slate-500">
                {item.text}
              </p>
            </div>
          ))}
        </section>

        {/* Global Error / Success Alerts */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
          >
            <span className="font-bold">!</span>
            <p>{error}</p>
          </div>
        )}

        {successMsg && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-medium text-green-700"
          >
            <span className="font-bold">✓</span>
            <p>{successMsg}</p>
          </div>
        )}

        {/* State 1: Already Owner or Admin */}
        {isOwner || isAdmin ? (
          <section className="rounded-3xl border border-green-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-green-50 text-3xl">
                  🎉
                </div>
                <div>
                  <span className="inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-bold capitalize text-green-700">
                    {user.role} account
                  </span>
                  <h2 className="mt-2 text-2xl font-extrabold text-slate-900">
                    {isAdmin
                      ? "You have Admin access"
                      : "You're a Restaurant Owner!"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {isAdmin
                      ? "You can review incoming owner applications and manage restaurants directly."
                      : "Your account is active as an owner. Manage your restaurant menu and incoming orders anytime."}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/owner"
                  className="rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600"
                >
                  Open Owner Dashboard
                </Link>
                <Link
                  to="/manage-restaurants"
                  className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-orange-300 hover:text-orange-600"
                >
                  Manage Restaurants
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin/applications"
                    className="rounded-xl border border-orange-200 bg-orange-50 px-5 py-3 text-sm font-bold text-orange-600 transition hover:bg-orange-100"
                  >
                    Review Applications
                  </Link>
                )}
              </div>
            </div>
          </section>
        ) : pendingApplication ? (
          /* State 2: Pending Application */
          <section className="rounded-3xl border border-amber-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-2xl">
                  ⏳
                </div>
                <div>
                  <span className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-3 py-0.5 text-xs font-bold text-amber-700">
                    Pending Review
                  </span>
                  <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                    Your application is under review
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-orange-300 hover:text-orange-600 disabled:opacity-60"
              >
                <span>↻</span>
                {refreshing ? "Checking..." : "Refresh Status"}
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Restaurant Name
                </p>
                <p className="mt-1 font-bold text-slate-800">
                  {pendingApplication.restaurant_name}
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Phone
                </p>
                <p className="mt-1 font-semibold text-slate-800">
                  {pendingApplication.phone}
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4 sm:col-span-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Address
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {pendingApplication.address}
                </p>
              </div>

              {pendingApplication.description && (
                <div className="rounded-2xl bg-slate-50 p-4 sm:col-span-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Description
                  </p>
                  <p className="mt-1 text-sm text-slate-700">
                    {pendingApplication.description}
                  </p>
                </div>
              )}
            </div>

            <p className="mt-5 text-xs text-slate-500">
              Submitted on {formatDate(pendingApplication.created_at)}. You can
              only have one pending application at a time.
            </p>
          </section>
        ) : (
          /* State 3: Application Form */
          <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-6 py-5 sm:px-8">
              <h2 className="text-xl font-extrabold text-slate-900">
                Restaurant Owner Application
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Tell us about your restaurant so our admin team can verify and
                set up your store.
              </p>
            </div>

            <div className="p-6 sm:p-8">
              {wasRejected && (
                <div className="mb-6 rounded-2xl border border-red-100 bg-red-50/70 p-4 text-sm text-red-700">
                  <p className="font-bold">
                    Your previous application was rejected.
                  </p>
                  <p className="mt-1 text-red-600">
                    You can update your restaurant information below and submit
                    a new application.
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="owner-restaurant-name"
                    className="block text-sm font-semibold text-slate-700"
                  >
                    Restaurant Name *
                  </label>
                  <input
                    id="owner-restaurant-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={150}
                    value={restaurantName}
                    onChange={(e) => setRestaurantName(e.target.value)}
                    placeholder="e.g. Golden Noodle Kitchen"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="owner-description"
                    className="block text-sm font-semibold text-slate-700"
                  >
                    Description
                  </label>
                  <textarea
                    id="owner-description"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your cuisine, specialties, and what makes your restaurant great..."
                    className={`${inputClass} resize-y`}
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="owner-address"
                      className="block text-sm font-semibold text-slate-700"
                    >
                      Restaurant Address *
                    </label>
                    <input
                      id="owner-address"
                      type="text"
                      required
                      minLength={5}
                      maxLength={255}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="e.g. St. 240, Phnom Penh"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="owner-phone"
                      className="block text-sm font-semibold text-slate-700"
                    >
                      Contact Phone *
                    </label>
                    <input
                      id="owner-phone"
                      type="text"
                      required
                      minLength={5}
                      maxLength={30}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 012 345 678"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-5">
                  <Button type="submit" disabled={submitting}>
                    {submitting
                      ? "Submitting Application..."
                      : "Submit Owner Application"}
                  </Button>
                </div>
              </form>
            </div>
          </section>
        )}

        {/* Application History */}
        {applications.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-900">
                Your Application History
              </h2>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                {applications.length}{" "}
                {applications.length === 1 ? "application" : "applications"}
              </span>
            </div>

            <div className="space-y-4">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        {app.restaurant_name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        Submitted {formatDate(app.created_at)}
                        {app.reviewed_at &&
                          ` · Reviewed ${formatDate(app.reviewed_at)}`}
                      </p>
                    </div>

                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-bold ${
                        STATUS_STYLES[app.status] ||
                        "border-slate-200 bg-slate-50 text-slate-700"
                      }`}
                    >
                      {STATUS_LABELS[app.status] || app.status}
                    </span>
                  </div>

                  {app.description && (
                    <p className="mt-3 text-sm text-slate-600">
                      {app.description}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <span>📍 {app.address}</span>
                    <span>📞 {app.phone}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
