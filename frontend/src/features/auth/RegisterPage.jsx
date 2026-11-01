import { useState } from "react";
import { apiFetch } from "../../api/client";
import { Link, useNavigate } from "react-router-dom";
import Input from "../../components/Input";
import Button from "../../components/Button";

export default function RegisterPage() {
    const [name, setName] = useState("");          // CHANGE 1: a third state
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const navigate = useNavigate();                 // no useAuth: register gives no token

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        try {
            await apiFetch("/auth/register", {          // CHANGE 2: different endpoint
                method: "POST",
                body: JSON.stringify({ name, email, password }),
            });
            navigate("/login");                         // CHANGE 3: go to login, don't log in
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
                    <h2 className="mt-3 text-xl font-semibold">Create your account</h2>
                    <p className="mt-1 text-sm text-muted">Hungry? It takes 30 seconds</p>
                </div>

                <Input label="Name" type="text" placeholder="Your name"
                    value={name} onChange={(e) => setName(e.target.value)} />
                <Input label="Email" type="email" placeholder="you@example.com"
                    value={email} onChange={(e) => setEmail(e.target.value)} />
                <Input label="Password" type="password" placeholder="••••••••"
                    value={password} onChange={(e) => setPassword(e.target.value)} />

                {error && (
                    <p className="rounded-lg bg-bad/10 px-3 py-2 text-sm text-bad">{error}</p>
                )}

                <Button type="submit">Sign up</Button>

                <p className="text-center text-sm text-muted">
                    Already have an account?{" "}
                    <Link to="/login" className="font-medium text-brand hover:underline">
                        Log in
                    </Link>
                </p>
            </form>
        </div>
    );
}