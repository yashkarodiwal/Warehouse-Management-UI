
import { useEffect, useState } from "react";
import { Battery, Truck, RefreshCw } from "lucide-react";
import api from "../services/api";

interface Shuttle {
    id: number;
    shuttle_id: string;
    status: "IDLE" | "BUSY" | "MAINTENANCE";
    battery_percentage: number;
}

export default function ShuttleStatus() {
    const [shuttle, setShuttle] = useState<Shuttle | null>(null);
    const [error, setError] = useState("");

    const fetchShuttle = async () => {
        try {
            const response = await api.get<Shuttle>("shuttle/status/");
            setShuttle(response.data);
            setError("");
        } catch {
            setError("Unable to fetch shuttle status.");
        }
    };

    useEffect(() => {
        fetchShuttle();

        const interval = setInterval(fetchShuttle, 5000);

        return () => clearInterval(interval);
    }, []);

    if (error) {
        return <div className="shuttle-error">{error}</div>;
    }

    if (!shuttle) {
        return <div className="shuttle-loading">Loading shuttle status...</div>;
    }

    const statusLabel = {
        IDLE: "Idle",
        BUSY: "Busy",
        MAINTENANCE: "Maintenance",
    }[shuttle.status];

    return (
        <section className="shuttle-card">
            <div className="shuttle-header">
                <div className="shuttle-icon">
                    <Truck size={25} />
                </div>

                <div>
                    <h2>Shuttle Status</h2>
                    <p>{shuttle.shuttle_id}</p>
                </div>

                <button
                    className="shuttle-refresh"
                    onClick={fetchShuttle}
                    aria-label="Refresh shuttle status"
                >
                    <RefreshCw size={17} />
                </button>
            </div>

            <div className="shuttle-status-row">
                <span>Current Status</span>
                <strong className={`status-${shuttle.status.toLowerCase()}`}>
                    {statusLabel}
                </strong>
            </div>

            <div className="shuttle-battery">
                <div className="battery-heading">
                    <span>
                        <Battery size={18} /> Battery Level
                    </span>
                    <strong>{shuttle.battery_percentage}%</strong>
                </div>

                <div
                    className="battery-track"
                    role="progressbar"
                    aria-valuenow={shuttle.battery_percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Shuttle battery"
                >
                    <div
                        className="battery-fill"
                        style={{
                            width: `${shuttle.battery_percentage}%`,
                        }}
                    />
                </div>
            </div>
        </section>
    );
}