import { useEffect, useState } from "react";
import { Package, RefreshCw, Plus, X, Trash2 } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import ShuttleStatus from "../components/ShuttleStatus";

interface Pallet {
    id: number;
    pallet_number: string;
    barcode: string;
    product_name: string;
    quantity: number;
    created_at: string;
}

interface WarehouseLocation {
    id: number;
    location_code: string;
    is_occupied: boolean;
    pallet: Pallet | null;
}

export default function Warehouse() {
    const { user } = useAuth();

    const [locations, setLocations] = useState<WarehouseLocation[]>([]);
    const [selectedLocation, setSelectedLocation] =
        useState<WarehouseLocation | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [showLoadForm, setShowLoadForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [form, setForm] = useState({
        pallet_number: "",
        barcode: "",
        product_name: "",
        quantity: "1",
        destination: "",
    });

    const canOperate =
        user?.role === "ADMIN" || user?.role === "TECHNICIAN";

    const fetchLocations = async () => {
        try {
            const response = await api.get<WarehouseLocation[]>(
                "warehouse/locations/"
            );

            setLocations(response.data);

            setSelectedLocation((current) => {
                if (!current) return null;

                return response.data.find(
                    (location) => location.id === current.id
                ) ?? null;
            });

            setError("");
        } catch {
            setError("Unable to load warehouse locations.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLocations();

        const interval = setInterval(fetchLocations, 5000);

        return () => clearInterval(interval);
    }, []);

    const occupiedCount = locations.filter(
        (location) =>
            location.location_code !== "A1" && location.is_occupied
    ).length;

    const freeCount = 24 - occupiedCount;

    const sortedLocations = [...locations].sort((a, b) =>
        a.location_code.localeCompare(b.location_code)
    );

    const freeLocations = sortedLocations.filter(
        (location) =>
            location.location_code !== "A1" && !location.is_occupied
    );

    const handleLoad = async (event: React.FormEvent) => {
        event.preventDefault();

        setError("");
        setMessage("");
        setSubmitting(true);

        try {
            await api.post("warehouse/load/", {
                ...form,
                quantity: Number(form.quantity),
            });

            setMessage("Pallet loaded successfully!");

            setShowLoadForm(false);

            setForm({
                pallet_number: "",
                barcode: "",
                product_name: "",
                quantity: "1",
                destination: "",
            });

            await fetchLocations();
        } catch (err: any) {
            setError(
                err.response?.data?.error ||
                JSON.stringify(err.response?.data) ||
                "Unable to load pallet."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleUnload = async () => {
        if (!selectedLocation) return;

        const confirmed = window.confirm(
            `Unload pallet from ${selectedLocation.location_code}?`
        );

        if (!confirmed) return;

        setError("");
        setMessage("");

        try {
            await api.post("warehouse/unload/", {
                location: selectedLocation.location_code,
            });

            setMessage("Pallet unloaded successfully!");

            setSelectedLocation(null);

            await fetchLocations();
        } catch (err: any) {
            setError(
                err.response?.data?.error ||
                JSON.stringify(err.response?.data) ||
                "Unable to unload pallet."
            );
        }
    };

    if (loading) {
        return <div className="warehouse-loading">Loading warehouse...</div>;
    }

    return (
        <div className="warehouse-page">
            
            <ShuttleStatus />

            <div className="warehouse-header">
                <div>
                    <h1>Warehouse Overview</h1>
                    <p>Monitor your warehouse storage locations.</p>
                </div>

                <div className="warehouse-actions">
                    <button className="refresh-button" onClick={fetchLocations}>
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                    {canOperate && (
                        <button
                            className="load-button"
                            onClick={() => setShowLoadForm(true)}
                            disabled={freeLocations.length === 0}
                        >
                            <Plus size={17} />
                            Load Pallet
                        </button>
                    )}
                </div>
            </div>

            {message && (
                <div className="success-message">{message}</div>
            )}

            {error && (
                <div className="error-message">{error}</div>
            )}

            <div className="warehouse-stats">
                <div className="stat-card">
                    <span>Total Storage Locations</span>
                    <h2>24</h2>
                </div>

                <div className="stat-card">
                    <span>Occupied Locations</span>
                    <h2>{occupiedCount}</h2>
                </div>

                <div className="stat-card">
                    <span>Free Locations</span>
                    <h2>{freeCount}</h2>
                </div>
            </div>

            <div className="warehouse-content">

                <section className="warehouse-grid-section">
                    <h2>Warehouse Floor (5 × 5)</h2>

                    <div className="warehouse-legend">
                        <span><i className="legend-free" /> Free</span>
                        <span><i className="legend-occupied" /> Occupied</span>
                        <span><i className="legend-transfer" /> Transfer Point</span>
                    </div>

                    <div className="warehouse-grid">
                        {sortedLocations.map((location) => {
                            const isTransfer = location.location_code === "A1";

                            const className = isTransfer
                                ? "transfer-location"
                                : location.is_occupied
                                    ? "occupied-location"
                                    : "free-location";

                            return (
                                <button
                                    key={location.id}
                                    className={`warehouse-cell ${className}`}
                                    onClick={() => setSelectedLocation(location)}
                                >
                                    <strong>{location.location_code}</strong>

                                    <span>
                                        {isTransfer
                                            ? "Transfer"
                                            : location.is_occupied
                                                ? "Occupied"
                                                : "Free"}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </section>

                <section className="location-details">
                    <h2>Location Details</h2>

                    {selectedLocation ? (
                        <>
                            <h3>{selectedLocation.location_code}</h3>

                            {selectedLocation.location_code === "A1" ? (
                                <p>This is the warehouse transfer point.</p>
                            ) : selectedLocation.pallet ? (
                                <div className="pallet-details">
                                    <Package size={28} />

                                    <p>
                                        <strong>Pallet Number:</strong>{" "}
                                        {selectedLocation.pallet.pallet_number}
                                    </p>

                                    <p>
                                        <strong>Barcode:</strong>{" "}
                                        {selectedLocation.pallet.barcode}
                                    </p>

                                    <p>
                                        <strong>Product:</strong>{" "}
                                        {selectedLocation.pallet.product_name}
                                    </p>

                                    <p>
                                        <strong>Quantity:</strong>{" "}
                                        {selectedLocation.pallet.quantity}
                                    </p>

                                    {canOperate && (
                                        <button
                                            className="unload-button"
                                            onClick={handleUnload}
                                        >
                                            <Trash2 size={17} />
                                            Unload Pallet
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <p>This storage location is currently free.</p>
                            )}
                        </>
                    ) : (
                        <p>Select a location to view its details.</p>
                    )}
                </section>
            </div>

            {showLoadForm && (
                <div className="modal-overlay">
                    <div className="load-modal">

                        <div className="modal-header">
                            <h2>Load New Pallet</h2>

                            <button
                                className="close-button"
                                onClick={() => setShowLoadForm(false)}
                                type="button"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleLoad}>

                            <label>Pallet Number</label>
                            <input
                                value={form.pallet_number}
                                onChange={(e) =>
                                    setForm({ ...form, pallet_number: e.target.value })
                                }
                                required
                            />

                            <label>Barcode</label>
                            <input
                                value={form.barcode}
                                onChange={(e) =>
                                    setForm({ ...form, barcode: e.target.value })
                                }
                                required
                            />

                            <label>Product Name</label>
                            <input
                                value={form.product_name}
                                onChange={(e) =>
                                    setForm({ ...form, product_name: e.target.value })
                                }
                                required
                            />

                            <label>Quantity</label>
                            <input
                                type="number"
                                min="1"
                                value={form.quantity}
                                onChange={(e) =>
                                    setForm({ ...form, quantity: e.target.value })
                                }
                                required
                            />

                            <label>Destination Location</label>
                            <select
                                value={form.destination}
                                onChange={(e) =>
                                    setForm({ ...form, destination: e.target.value })
                                }
                                required
                            >
                                <option value="">Select a location</option>

                                {freeLocations.map((location) => (
                                    <option
                                        key={location.id}
                                        value={location.location_code}
                                    >
                                        {location.location_code}
                                    </option>
                                ))}
                            </select>

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="cancel-button"
                                    onClick={() => setShowLoadForm(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="load-button"
                                    disabled={submitting}
                                >
                                    {submitting ? "Loading..." : "Load Pallet"}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}