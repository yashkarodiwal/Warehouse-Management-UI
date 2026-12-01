
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Warehouse, Lock, User } from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setError("");
        setLoading(true);

        try {
            await login(username, password);
            navigate("/warehouse");
        } catch {
            setError("Invalid username or password.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <div className="login-logo">
                    <Warehouse size={38} />
                </div>

                <h1>Warehouse Management</h1>
                <p className="login-subtitle">
                    Sign in to manage your warehouse operations
                </p>

                <form onSubmit={handleSubmit}>

                    <label htmlFor="username">Username</label>
                    <div className="login-input">
                        <User size={18} />
                        <input
                            id="username"
                            name="username"
                            type="text"
                            placeholder="Enter username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>

                    <label htmlFor="password">Password</label>
                    <div className="login-input">
                        <Lock size={18} />
                        <input
                            id="password"
                            name="password"
                            type="password"
                            placeholder="Enter password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    {error && <p className="login-error">{error}</p>}

                    <button type="submit" disabled={loading}>
                        {loading ? "Signing in..." : "Sign In"}
                    </button>
                </form>

                <p className="login-footer">
                    Warehouse Management System
                </p>
            </div>
        </div>
    );
}