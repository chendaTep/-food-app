import { useCallback, useEffect, useState } from "react";
import {
  approveOwnerApplication,
  getAllOwnerApplications,
  rejectOwnerApplication,
} from "../../api/ownerApplicationApi";
import ConfirmModal from "../../components/ConfirmModal";

const STATUS_STYLES = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  approved: "border-green-200 bg-green-50 text-green-700",
  rejected: "border-red-200 bg-red-50 text-red-700",
};

const STATUS_LABELS = {
  pending: "Pending",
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

export default function AdminApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [filter, setFilter] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [modalAction, setModalAction] = useState(null); // { type: 'approve' | 'reject', app }

  const loadApplications = useCallback(async () => {
    try {
      setError("");
      const data = await getAllOwnerApplications();
      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load owner applications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    getAllOwnerApplications()
      .then((data) => {
        if (!cancelled) {
          setApplications(Array.isArray(data) ? data : []);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || "Failed to load owner applications.");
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

  async function executeAction() {
    if (!modalAction) return;

    const { type, app } = modalAction;
    setModalAction(null);
    setBusyId(app.id);
    setError("");
    setNotice("");

    try {
      const updated =
        type === "approve"
          ? await approveOwnerApplication(app.id)
          : await rejectOwnerApplication(app.id);

      setApplications((prev) =>
        prev.map((item) => (item.id === app.id ? updated : item))
      );

      setNotice(
        type === "approve"
          ? `Approved "${app.restaurant_name}". The user is now an Owner and their restaurant has been created.`
          : `Rejected "${app.restaurant_name}".`
      );

      window.dispatchEvent(new Event("owner-applications-changed"));
    } catch (err) {
      setError(err.message || `Failed to ${type} application.`);
    } finally {
      setBusyId(null);
    }
  }

  const counts = {
    pending: applications.filter((a) => a.status === "pending").length,
    approved: applications.filter((a) => a.status === "approved").length,
    rejected: applications.filter((a) => a.status === "rejected").length,
    all: applications.length,
  };

  const filtered =
    filter === "all"
      ? applications
      : applications.filter((app) => app.status === filter);

  const tabs = [
    { key: "pending", label: "Pending" },
    { key: "approved", label: "Approved" },
    { key: "rejected", label: "Rejected" },
    { key: "all", label: "All" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Header */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-500 to-orange-600 p-7 text-white shadow-lg shadow-orange-200/60 sm:p-9">
          <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-24 right-32 h-56 w-56 rounded-full bg-white/10" />

          <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex rounded-full bg-white/20 px-3 py-1 text-xs font-bold tracking-wider">
                ADMIN REVIEW
              </span>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Owner Applications
              </h1>
              <p className="mt-2 max-w-xl text-sm text-orange-50 sm:text-base">
                Review requests from customers who want to open a restaurant on
                Munch.
              </p>
            </div>

            <button
              type="button"
              onClick={loadApplications}
              className="inline-flex w-fit items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/25"
            >
              <span>↻</span> Refresh
            </button>
          </div>
        </section>

        {/* Summary Stats */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: "Pending", value: counts.pending, accent: "text-amber-600" },
            { label: "Approved", value: counts.approved, accent: "text-green-600" },
            { label: "Rejected", value: counts.rejected, accent: "text-red-600" },
            { label: "Total", value: counts.all, accent: "text-slate-900" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {stat.label}
              </p>
              <p className={`mt-2 text-3xl font-extrabold ${stat.accent}`}>
                {stat.value}
              </p>
            </div>
          ))}
        </section>

        {/* Alerts */}
        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="rounded-2xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-medium text-green-700"
          >
            {notice}
          </div>
        )}

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4">
          {tabs.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                  active
                    ? "bg-orange-500 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-orange-200 hover:text-orange-600"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {counts[tab.key]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Applications List */}
        {loading ? (
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-44 rounded-3xl bg-white" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-3xl">
              📋
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-800">
              No {filter === "all" ? "" : `${filter} `}applications
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {filter === "pending"
                ? "You're all caught up! New owner requests will show up here."
                : "There are no applications in this category yet."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((app) => (
              <article
                key={app.id}
                className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm transition hover:border-orange-200 hover:shadow-md"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-xl font-extrabold text-slate-900">
                        {app.restaurant_name}
                      </h2>
                      <span
                        className={`rounded-full border px-3 py-0.5 text-xs font-bold ${
                          STATUS_STYLES[app.status] ||
                          "border-slate-200 bg-slate-50 text-slate-700"
                        }`}
                      >
                        {STATUS_LABELS[app.status] || app.status}
                      </span>
                    </div>

                    <p className="mt-1.5 text-sm text-slate-500">
                      Applicant:{" "}
                      <span className="font-semibold text-slate-700">
                        {app.applicant_name || `User #${app.user_id}`}
                      </span>
                      {app.applicant_email && (
                        <span className="text-slate-400">
                          {" "}
                          ({app.applicant_email})
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="text-xs text-slate-400 sm:text-right">
                    <p>Application #{app.id}</p>
                    <p className="mt-1">Submitted {formatDate(app.created_at)}</p>
                    {app.reviewed_at && (
                      <p className="mt-0.5">
                        Reviewed {formatDate(app.reviewed_at)}
                      </p>
                    )}
                  </div>
                </div>

                {app.description && (
                  <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                    {app.description}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
                  <span>📍 {app.address}</span>
                  <span>📞 {app.phone}</span>
                </div>

                {app.status === "pending" && (
                  <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
                    <button
                      type="button"
                      disabled={busyId === app.id}
                      onClick={() => setModalAction({ type: "approve", app })}
                      className="rounded-xl bg-green-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {busyId === app.id ? "Processing..." : "✓ Approve"}
                    </button>

                    <button
                      type="button"
                      disabled={busyId === app.id}
                      onClick={() => setModalAction({ type: "reject", app })}
                      className="rounded-xl border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      ✕ Reject
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(modalAction)}
        title={
          modalAction?.type === "approve"
            ? "Approve owner application?"
            : "Reject owner application?"
        }
        message={
          modalAction?.type === "approve"
            ? `Approve "${modalAction.app.restaurant_name}"? This will upgrade the user to Owner and automatically create their restaurant.`
            : `Reject "${modalAction?.app.restaurant_name}"? The customer will be able to submit a new application later.`
        }
        confirmText={
          modalAction?.type === "approve" ? "Yes, approve" : "Yes, reject"
        }
        onConfirm={executeAction}
        onCancel={() => setModalAction(null)}
      />
    </div>
  );
}
