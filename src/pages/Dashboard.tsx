
import { useEffect, useState } from "react";
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from "recharts";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

interface DashboardSummary {
    total_locations: number;
    occupied_locations: number;
    free_locations: number;
    occupancy_percentage: number;
}

interface HistoryItem {
    date: string;
    occupied_count: number;
    free_count: number;
}

export default function Dashboard() {
    const { user } = useAuth();
    const [summary, setSummary] = useState<DashboardSummary | null>(null);
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [error, setError] = useState("");

    const fetchDashboard = async () => {
        try {
            const [summaryResponse, historyResponse] = await Promise.all([
                api.get("dashboard/summary/"),
                api.get("dashboard/history/"),
            ]);

            setSummary(summaryResponse.data);
            setHistory(historyResponse.data);
            setError("");
        } catch {
            setError("Unable to load dashboard data.");
        }
    };

    useEffect(() => {
        fetchDashboard();

        const interval = setInterval(fetchDashboard, 5000);
        return () => clearInterval(interval);
    }, []);

    if (error) {
        return <div className="dashboard-error">{error}</div>;
    }

    if (!summary) {
        return <p className="dashboard-loading">Loading dashboard...</p>;
    }

    return (
        <main className="dashboard-page">
            <div className="dashboard-heading">
                <div>
                    <h1>
                        {user?.role === "ADMIN" ? "Admin Dashboard" : "Auditor Dashboard"}
                    </h1>
                    <p>Monitor warehouse occupancy and storage utilization.</p>
                </div>

                <button onClick={fetchDashboard}>Refresh</button>
            </div>

            <section className="dashboard-stats">
                <div className="dashboard-stat-card">
                    <p>Total Storage Locations</p>
                    <h2>{summary.total_locations}</h2>
                </div>

                <div className="dashboard-stat-card">
                    <p>Occupied Locations</p>
                    <h2>{summary.occupied_locations}</h2>
                </div>

                <div className="dashboard-stat-card">
                    <p>Free Locations</p>
                    <h2>{summary.free_locations}</h2>
                </div>

                <div className="dashboard-stat-card">
                    <p>Occupancy</p>
                    <h2>{summary.occupancy_percentage}%</h2>
                </div>
            </section>

            <section className="dashboard-chart-card">
                <h2>7-Day Occupancy History</h2>
                <p>Daily occupied storage locations over the last seven days.</p>

                <div className="dashboard-chart">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={history}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" />
                            <YAxis allowDecimals={false} domain={[0, 24]} />
                            <Tooltip />
                            <Line
                                type="monotone"
                                dataKey="occupied_count"
                                name="Occupied Locations"
                                stroke="#2563eb"
                                strokeWidth={3}
                                dot={{ r: 4 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </section>
        </main>
    );
}