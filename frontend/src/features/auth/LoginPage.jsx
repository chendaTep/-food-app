import { useState } from "react";
import { apiFetch } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Input from "../../components/Input";
import Button from "../../components/Button";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const explicitFrom =
    typeof location.state?.from === "string" &&
    location.state.from.startsWith("/")
      ? location.state.from
      : null;
  const infoMessage = location.state?.message || "";

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setSubmitting(true);

    try {
      const data = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: normalizedEmail, password }),
      });

      login(data);
      const destination =
        data.role === "admin" && (!explicitFrom || explicitFrom === "/")
          ? "/admin"
          : explicitFrom || "/";
      navigate(destination, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-10">
      {/* Background decoration */}
      <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-orange-200/40 blur-3xl" />
      <div className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-orange-100/60 blur-3xl" />

      {/* Login card */}
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-md space-y-6 rounded-3xl border border-slate-100 bg-white p-7 shadow-xl shadow-slate-200/60 sm:p-10"
      >
        {/* Logo and heading */}
        <div className="text-center">
          <Link
            to="/"
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-500 text-3xl font-extrabold text-white shadow-lg shadow-orange-200 transition hover:scale-105"
          >
            M
          </Link>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-800">
            Welcome back!
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Log in to discover delicious food and order your favorites.
          </p>
        </div>

        {/* Context banner (e.g. from cart checkout or post-registration) */}
        {infoMessage && (
          <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm font-medium text-orange-800">
            {infoMessage}
          </div>
        )}

        {/* Form fields */}
        <div className="space-y-4">
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Input
            label="Password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {/* Error message */}
        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
            <span className="font-bold">!</span>
            <p>{error}</p>
          </div>
        )}

        {/* Login button */}
        <div className="pt-1">
          <Button type="submit" disabled={submitting}>
            {submitting ? "Logging in..." : "Log in"}
          </Button>
        </div>

        {/* Register & back links */}
        <div className="space-y-3 border-t border-slate-100 pt-5 text-center">
          <p className="text-sm text-slate-500">
            Don't have an account yet?{" "}
            <Link
              to="/register"
              state={location.state}
              className="font-bold text-orange-600 transition hover:text-orange-700 hover:underline"
            >
              Create an account
            </Link>
          </p>

          <Link
            to="/"
            className="inline-block text-xs font-semibold text-slate-400 transition hover:text-orange-600"
          >
            ← Back to restaurants
          </Link>
        </div>
      </form>
    </div>
  );
}
