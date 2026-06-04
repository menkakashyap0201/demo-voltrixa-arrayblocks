"use client";

import { useEffect, useState } from "react";
import { FiClock, FiHash, FiDollarSign, FiActivity } from "react-icons/fi";
import "./PurchaseHistory.css";

const API = process.env.NEXT_PUBLIC_API_URL;

const statusMap = {
    0: { text: "Pending", color: "#facc15" },
    1: { text: "Approved", color: "#22c55e" },
    2: { text: "Rejected", color: "#ef4444" },
};

export default function PurchaseHistory() {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const token = localStorage.getItem("token");

                const res = await fetch(`${API}/purchase-history`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                const data = await res.json();
                setHistory(data.data || []);
            } catch (err) {
                console.error("Failed to load history", err);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, []);

    if (loading) {
        return (
            <div className="loader">
                <FiActivity className="spin" />
                Loading history...
            </div>
        );
    }

    return (
        <div className="wrapper">
            <h2>📜 Purchase History</h2>

            <div className="grid">
                {history.map((item) => (
                    <div key={item.id} className="card">

                        <div className="top">
                            <span className="amount">
                                {/* <FiDollarSign /> */} ${item.amount}
                            </span>

                            <span
                                className="status"
                                style={{ color: statusMap[item.status]?.color }}
                            >
                                {statusMap[item.status]?.text || "Unknown"}
                            </span>
                        </div>

                        <div className="row">
                           
                            <span>{item.transaction_hash}</span>
                        </div>

                        <div className="row">
                            <FiClock />
                            <span>{new Date(item.created_at).toLocaleString()}</span>
                        </div>

                        <div className="roi">
                             ROI: {item.roi}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}