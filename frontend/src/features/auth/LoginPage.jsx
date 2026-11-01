import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");


    const { login } = useAuth();
    const nagivate = useNavigate();

    async function handleSumbit(e) {
        e.preventDefault();
        setError("");

        try {
            const data = await apiFetch("auth/login", {
                method: "POST",
                body: JSON.stringify({ email, password })
            });
            login(data);
            nagivate("/");
        } catch (err) {
            setError(err.message)
        }
    }

    return (
        <form onSubmit={handleSumbit}>
            <h2>Login</h2>
            <input type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />
            <input type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />
            {error && <p style={{ color: "red" }}>{error}</p>}
            <button type="submit">Login</button>

        </form>
    );

}