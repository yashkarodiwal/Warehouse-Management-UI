
import { useEffect, useState } from "react";
import api from "../services/api";

interface ManagedUser {
    id: number;
    username: string;
    email: string;
    role: "ADMIN" | "AUDITOR" | "TECHNICIAN";
    is_active: boolean;
}

export default function Users() {
    const [users, setUsers] = useState<ManagedUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState<"AUDITOR" | "TECHNICIAN">("TECHNICIAN");

    const fetchUsers = async () => {
        try {
            const response = await api.get("auth/users/");
            setUsers(response.data);
        } catch {
            setError("Unable to load users.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const createUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage("");
        setError("");

        try {
            await api.post("auth/users/", {
                username,
                email,
                password,
                role,
            });

            setMessage("User created successfully.");

            setUsername("");
            setEmail("");
            setPassword("");
            setRole("TECHNICIAN");

            await fetchUsers();
        } catch (err: any) {
            const data = err.response?.data;
            setError(
                typeof data === "object"
                    ? JSON.stringify(data)
                    : "Unable to create user."
            );
        }
    };

    const updateUser = async (
        id: number,
        changes: Partial<ManagedUser> & { password?: string }
    ) => {
        setMessage("");
        setError("");

        try {
            await api.patch(`auth/users/${id}/`, changes);

            setMessage("User updated successfully.");
            await fetchUsers();
        } catch (err: any) {
            setError(
                JSON.stringify(err.response?.data || "Unable to update user.")
            );
        }
    };

    const resetPassword = async (id: number) => {
        const newPassword = window.prompt(
            "Enter the new password (minimum 8 characters):"
        );

        if (newPassword === null) return;

        if (newPassword.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        await updateUser(id, { password: newPassword });
    };

    if (loading) {
        return <p>Loading users...</p>;
    }

    return (
        <main className="users-page">
            <h2>User Management</h2>

            {message && <p className="success-message">{message}</p>}
            {error && <p className="error-message">{error}</p>}

            <section className="user-form-section">
                <h3>Create New User</h3>

                <form onSubmit={createUser} className="user-form">
                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />

                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Temporary password (minimum 8 characters)"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        minLength={8}
                        required
                    />

                    <select
                        value={role}
                        onChange={(e) =>
                            setRole(e.target.value as "AUDITOR" | "TECHNICIAN")
                        }
                    >
                        <option value="TECHNICIAN">Technician</option>
                        <option value="AUDITOR">Auditor</option>
                    </select>

                    <button type="submit">Create User</button>
                </form>
            </section>

            <section className="user-list-section">
                <h3>Existing Users</h3>

                {users.length === 0 ? (
                    <p>No users found.</p>
                ) : (
                    <div className="users-table-wrapper">
                        <table className="users-table">
                            <thead>
                                <tr>
                                    <th>Username</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {users.map((user) => (
                                    <tr key={user.id}>
                                        <td>{user.username}</td>
                                        <td>{user.email || "—"}</td>

                                        <td>
                                            {user.role === "ADMIN" ? (
                                                "Admin"
                                            ) : (
                                                <select
                                                    value={user.role}
                                                    onChange={(e) =>
                                                        updateUser(user.id, {
                                                            role: e.target.value as
                                                                | "AUDITOR"
                                                                | "TECHNICIAN",
                                                        })
                                                    }
                                                >
                                                    <option value="TECHNICIAN">Technician</option>
                                                    <option value="AUDITOR">Auditor</option>
                                                </select>
                                            )}
                                        </td>

                                        <td>
                                            {user.is_active ? "Active" : "Inactive"}
                                        </td>

                                        <td>
                                            {user.role !== "ADMIN" && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() => resetPassword(user.id)}
                                                    >
                                                        Reset Password
                                                    </button>

                                                    <button
                                                        type="button"
                                                        disabled={!user.is_active}
                                                        onClick={() =>
                                                            updateUser(user.id, { is_active: false })
                                                        }
                                                    >
                                                        Deactivate
                                                    </button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </main>
    );
}