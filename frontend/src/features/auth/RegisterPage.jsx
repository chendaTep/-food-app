
import { useState } from "react";
import { apiFetch } from "../../api/client";
import { Link, useNavigate } from "react-router-dom";
import Input from "../../components/Input";
import Button from "../../components/Button";

export default function RegisterPage() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");

        try {
            await apiFetch("/auth/register", {
                method: "POST",
                body: JSON.stringify({ name, email, password }),
            });

            navigate("/login");
        } catch (err) {
            setError(err.message);
        }
    }

    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-10">

            {/* Background decoration */}
            <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-orange-200/40 blur-3xl" />
            <div className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-orange-100/60 blur-3xl" />

            {/* Register card */}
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
                        Create your account
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Join Munch and discover something delicious.
                    </p>
                </div>

                {/* Form fields */}
                <div className="space-y-4">
                    <Input
                        label="Name"
                        type="text"
                        placeholder="Enter your name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />

                    <Input
                        label="Email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <Input
                        label="Password"
                        type="password"
                        placeholder="Create a password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                {/* Error message */}
                {error && (
                    <div className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                        <span className="font-bold">!</span>
                        <p>{error}</p>
                    </div>
                )}

                {/* Register button */}
                <div className="pt-1">
                    <Button type="submit">Create account</Button>
                </div>

                {/* Login link */}
                <div className="border-t border-slate-100 pt-5 text-center">
                    <p className="text-sm text-slate-500">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="font-bold text-orange-600 transition hover:text-orange-700 hover:underline"
                        >
                            Log in
                        </Link>
                    </p>
                </div>
            </form>
        </div>
    );
}
