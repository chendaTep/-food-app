import { useState } from "react";
import { apiFetch } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import Input from "../../components/Input";
import Button from "../../components/Button";

export default function LoginPage() {
    // A. state: what the user typed, plus an error message
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    // B. tools from other files
    const { login } = useAuth();
    const navigate = useNavigate();

    // C. runs when the form is submitted
    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        try {
            const data = await apiFetch("/auth/login", {
                method: "POST",
                body: JSON.stringify({ email, password }),
            });
            login(data);       // save token + user
            navigate("/");     // go to the home page
        } catch (err) {
            setError(err.message);
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center px-4">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-sm space-y-5 rounded-2xl border border-line bg-surface p-8 shadow-2xl"
            >
                <div className="text-center">
                    <p className="text-3xl font-extrabold tracking-tight text-brand">Munch</p>
                    <h2 className="mt-3 text-xl font-semibold">Welcome back</h2>
                    <p className="mt-1 text-sm text-muted">Log in to order your favorites</p>
                </div>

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
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                {error && (
                    <p className="rounded-lg bg-bad/10 px-3 py-2 text-sm text-bad">{error}</p>
                )}

                <Button type="submit">Log in</Button>

                <p className="text-center text-sm text-muted">
                    New here?{" "}
                    <Link to="/register" className="font-medium text-brand hover:underline">
                        Create an account
                    </Link>
                </p>
            </form>
        </div>
    );
}