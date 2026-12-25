import { useState } from "react";
import {
  approveOwnerApplication,
  deleteOwnerApplication,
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

export default function AdminApplicationsTab({
  applications,
  onDataChanged,
  onNotice,
  onError,
}) {
  const [filter, setFilter] = useState("pending");
  const [busyId, setBusyId] = useState(null);
  const [modalAction, setModalAction] = useState(null); // { type: 'approve' | 'reject' | 'delete', app }

  async function executeAction() {
    if (!modalAction) return;

    const { type, app } = modalAction;
    setModalAction(null);
    setBusyId(app.id);
    onError("");
    onNotice("");

    try {
      if (type === "approve") {
        await approveOwnerApplication(app.id);
        onNotice(
          `Approved "${app.restaurant_name}". The user is now an Owner and their restaurant has been created.`
        );
      } else if (type === "reject") {
        await rejectOwnerApplication(app.id);
        onNotice(`Rejected "${app.restaurant_name}".`);
      } else if (type === "delete") {
        await deleteOwnerApplication(app.id);
        onNotice(`Deleted application #${app.id} ("${app.restaurant_name}").`);
      }

      window.dispatchEvent(new Event("owner-applications-changed"));
      await onDataChanged();
    } catch (err) {
      onError(err.message || `Failed to ${type} application.`);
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

  const modalConfig = {
    approve: {
      title: "Approve owner application?",
      message: `Approve "${modalAction?.app.restaurant_name}"? This will upgrade the user to Owner and automatically create their restaurant.`,
      confirmText: "Yes, approve",
    },
    reject: {
      title: "Reject owner application?",
      message: `Reject "${modalAction?.app.restaurant_name}"? The customer will be able to submit a new application later.`,
      confirmText: "Yes, reject",
    },
    delete: {
      title: "Delete application?",
      message: `Permanently delete application #${modalAction?.app.id} ("${modalAction?.app.restaurant_name}")? This cannot be undone.`,
      confirmText: "Yes, delete",
    },
  };

  const currentModal = modalAction ? modalConfig[modalAction.type] : null;

  return (
    <div className="space-y-6">
      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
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
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-3xl">
            📋
          </div>
          <h3 className="mt-4 text-lg font-bold text-slate-800">
            No {filter === "all" ? "" : `${filter} `}applications
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {filter === "pending"
              ? "You're all caught up! New owner requests will show up here."
              : "There are no applications in this category."}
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
                    <h3 className="text-xl font-extrabold text-slate-900">
                      {app.restaurant_name}
                    </h3>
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

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                <div className="flex flex-wrap gap-3">
                  {app.status === "pending" && (
                    <>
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
                        className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-2.5 text-sm font-bold text-amber-700 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        ✕ Reject
                      </button>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  disabled={busyId === app.id}
                  onClick={() => setModalAction({ type: "delete", app })}
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  🗑 Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(modalAction)}
        title={currentModal?.title || ""}
        message={currentModal?.message || ""}
        confirmText={currentModal?.confirmText || "Confirm"}
        onConfirm={executeAction}
        onCancel={() => setModalAction(null)}
      />
    </div>
  );
}
