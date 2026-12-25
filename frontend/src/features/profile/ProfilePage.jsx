
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  getProfile,
  updateProfile,
  changePassword,
  getExtra,
  updateExtra,
} from "../../api/userApi";

// Crop the picture to a centered square and resize it
function resizeImage(file, size = 256) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;

      const min = Math.min(img.width, img.height);
      const sx = (img.width - min) / 2;
      const sy = (img.height - min) / 2;

      canvas
        .getContext("2d")
        .drawImage(img, sx, sy, min, min, 0, 0, size, size);

      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.8));
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read that image."));
    };

    img.src = url;
  });
}

export default function ProfilePage() {
  const { updateUser } = useAuth();
  const fileRef = useRef(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [favoritePlace, setFavoritePlace] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState({ type: "", text: "" });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getProfile(), getExtra()])
      .then(([data, extra]) => {
        setName(data.name);
        setEmail(data.email);
        setRole(data.role);
        setFavoritePlace(extra.favorite_place || "");
        setAvatar(extra.avatar || null);
      })
      .catch((err) =>
        setProfileMsg({ type: "error", text: err.message })
      )
      .finally(() => setLoading(false));
  }, []);

  async function handlePickPicture(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setProfileMsg({
        type: "error",
        text: "Please choose an image file.",
      });
      return;
    }

    try {
      setAvatar(await resizeImage(file));
      setProfileMsg({
        type: "success",
        text: "Picture selected. Click Save changes to keep it.",
      });
    } catch (err) {
      setProfileMsg({ type: "error", text: err.message });
    }

    e.target.value = "";
  }

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setProfileMsg({ type: "", text: "" });

    if (!name.trim() || email.trim().length < 3) {
      setProfileMsg({
        type: "error",
        text: "Please enter a valid name and email.",
      });
      return;
    }

    try {
      const data = await updateProfile({
        name: name.trim(),
        email: email.trim(),
      });

      await updateExtra({
        favorite_place: favoritePlace.trim() || null,
        avatar,
      });

      updateUser?.(data);

      setProfileMsg({
        type: "success",
        text: "Profile updated!",
      });
    } catch (err) {
      setProfileMsg({
        type: "error",
        text: err.message,
      });
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setPasswordMsg({ type: "", text: "" });

    if (newPassword.length < 6) {
      setPasswordMsg({
        type: "error",
        text: "New password must be at least 6 characters.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMsg({
        type: "error",
        text: "New passwords do not match.",
      });
      return;
    }

    try {
      await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });

      setPasswordMsg({
        type: "success",
        text: "Password changed!",
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordMsg({
        type: "error",
        text: err.message,
      });
    }
  }

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-slate-50 px-4 py-12">
        <div className="mx-auto max-w-6xl animate-pulse">
          <div className="mb-8 h-9 w-48 rounded-lg bg-slate-200" />
          <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
            <div className="h-80 rounded-3xl bg-white" />
            <div className="space-y-6">
              <div className="h-80 rounded-3xl bg-white" />
              <div className="h-64 rounded-3xl bg-white" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100 disabled:cursor-not-allowed disabled:bg-slate-100";

  const labelClass = "text-sm font-semibold text-slate-700";

  const buttonClass =
    "inline-flex w-full items-center justify-center rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white shadow-md shadow-orange-100 transition hover:bg-orange-600 active:scale-[0.98]";

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-6xl">

        {/* Page heading */}
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-orange-500">
            Account settings
          </p>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            Manage your personal information and account security.
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[300px_1fr]">

          {/* Profile sidebar */}
          <aside className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
            <div className="h-24 bg-gradient-to-r from-orange-400 to-orange-500" />

            <div className="-mt-12 flex flex-col items-center px-6 pb-7 text-center">
              <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-orange-100 text-4xl font-extrabold text-orange-600 shadow-md">
                {avatar ? (
                  <img
                    src={avatar}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>
                    {name ? name[0].toUpperCase() : "?"}
                  </span>
                )}
              </div>

              <h2 className="mt-4 max-w-full break-words text-xl font-bold text-slate-900">
                {name}
              </h2>

              <p className="mt-1 max-w-full break-all text-sm text-slate-500">
                {email}
              </p>

              <span className="mt-3 rounded-full bg-orange-50 px-4 py-1.5 text-xs font-bold capitalize text-orange-600">
                {role}
              </span>

              <div className="mt-6 w-full space-y-3">
                <button
                  type="button"
                  className={buttonClass}
                  onClick={() => fileRef.current?.click()}
                >
                  <span className="mr-2">📷</span>
                  Change picture
                </button>

                {avatar && (
                  <button
                    type="button"
                    className="w-full rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500"
                    onClick={() => setAvatar(null)}
                  >
                    Remove picture
                  </button>
                )}
              </div>

              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handlePickPicture}
                hidden
              />

              <div className="mt-7 w-full border-t border-slate-100 pt-5 text-left">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Account information
                </p>

                <div className="mt-4 flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50">
                    👤
                  </span>
                  <div>
                    <p className="text-xs text-slate-400">Account type</p>
                    <p className="text-sm font-semibold capitalize text-slate-700">
                      {role}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50">
                    ✉️
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-400">Email address</p>
                    <p className="break-all text-sm font-semibold text-slate-700">
                      {email}
                    </p>
                  </div>
                </div>

                {role === "customer" && (
                  <div className="mt-6 rounded-2xl border border-orange-100 bg-orange-50/70 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-orange-600">
                      Partner with Munch
                    </p>
                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      Own a restaurant? Apply to upgrade your account and start
                      accepting orders.
                    </p>
                    <Link
                      to="/become-owner"
                      className="mt-3 inline-flex w-full items-center justify-center rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-orange-600"
                    >
                      🏪 Become an Owner
                    </Link>
                  </div>
                )}

                {role === "admin" && (
                  <div className="mt-6">
                    <Link
                      to="/admin/applications"
                      className="inline-flex w-full items-center justify-center rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-bold text-orange-600 transition hover:bg-orange-100"
                    >
                      📋 Review Owner Applications
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </aside>

          {/* Main forms */}
          <section className="space-y-6">

            {/* Account details */}
            <form
              className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-8"
              onSubmit={handleProfileSubmit}
            >
              <div className="mb-7 flex items-center gap-3 border-b border-slate-100 pb-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-xl">
                  👤
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Account details
                  </h2>
                  <p className="text-sm text-slate-500">
                    Update your personal information.
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Full name</label>
                  <input
                    className={inputClass}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                  />
                </div>

                <div>
                  <label className={labelClass}>Email address</label>
                  <input
                    className={inputClass}
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                  />
                </div>

                <div>
                  <label className={labelClass}>Favorite place</label>
                  <input
                    className={inputClass}
                    value={favoritePlace}
                    onChange={(e) => setFavoritePlace(e.target.value)}
                    placeholder="Your favorite food spot"
                    maxLength={150}
                  />
                </div>

                <div>
                  <label className={labelClass}>Account role</label>
                  <input
                    className={inputClass}
                    value={role}
                    disabled
                  />
                </div>
              </div>

              {profileMsg.text && (
                <p
                  role="status"
                  className={`mt-5 rounded-xl px-4 py-3 text-sm font-medium ${
                    profileMsg.type === "success"
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-600"
                  }`}
                >
                  {profileMsg.text}
                </p>
              )}

              <div className="mt-7 flex justify-end">
                <button
                  type="submit"
                  className={`${buttonClass} sm:w-auto`}
                >
                  Save changes
                </button>
              </div>
            </form>

            {/* Change password */}
            <form
              className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-8"
              onSubmit={handlePasswordSubmit}
            >
              <div className="mb-7 flex items-center gap-3 border-b border-slate-100 pb-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-xl">
                  🔒
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Change password
                  </h2>
                  <p className="text-sm text-slate-500">
                    Keep your account secure with a new password.
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <label className={labelClass}>Current password</label>
                  <input
                    className={inputClass}
                    type="password"
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>New password</label>
                    <input
                      className={inputClass}
                      type="password"
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Confirm new password</label>
                    <input
                      className={inputClass}
                      type="password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Enter new password again"
                    />
                  </div>
                </div>
              </div>

              {passwordMsg.text && (
                <p
                  role="status"
                  className={`mt-5 rounded-xl px-4 py-3 text-sm font-medium ${
                    passwordMsg.type === "success"
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-600"
                  }`}
                >
                  {passwordMsg.text}
                </p>
              )}

              <div className="mt-7 flex justify-end">
                <button
                  type="submit"
                  className={`${buttonClass} sm:w-auto`}
                >
                  Update password
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
