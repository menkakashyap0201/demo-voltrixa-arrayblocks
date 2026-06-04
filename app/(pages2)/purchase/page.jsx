"use client";

import { useEffect, useState, useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import PurchaseHistory from "../../components/PurchaseHistory";
import "./purchase.css";
import {
  FiPackage,
  FiCopy,
  FiLoader,
  FiArrowRight,
  FiTrendingUp,
  FiX,
  FiClock,
  FiCheckCircle,
} from "react-icons/fi";

const API = process.env.NEXT_PUBLIC_API_URL;

const formatCurrency = (v) => "$" + Number(v).toLocaleString();

export default function PurchasePage() {
  const [packages, setPackages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [show, setShow] = useState(false);
  const [tx, setTx] = useState("");
  const [loading, setLoading] = useState(false);
  const [apiLoading, setApiLoading] = useState(false);

  // Purchase API response
  const [purchaseData, setPurchaseData] = useState(null);

  // Countdown
  const [timeLeft, setTimeLeft] = useState(null);
  const countdownRef = useRef(null);

  // Payment status polling
  const [paymentStatus, setPaymentStatus] = useState(null); // null | "pending" | "success"
  const pollRef = useRef(null);

  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem("token");
      const p = await fetch(`${API}/packages`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const pkg = await p.json();
      const sorted = (pkg.data || []).sort((a, b) => Number(a.amount) - Number(b.amount));
      setPackages(sorted);
    };
    init();
  }, []);

  // ── Countdown ──────────────────────────────────────────────────────────────
  const startCountdown = (validUntil) => {
    if (countdownRef.current) clearInterval(countdownRef.current);
    const endTime = new Date(validUntil).getTime();

    const tick = () => {
      const remaining = Math.floor((endTime - Date.now()) / 1000);
      setTimeLeft(remaining <= 0 ? 0 : remaining);
      if (remaining <= 0) clearInterval(countdownRef.current);
    };

    tick();
    countdownRef.current = setInterval(tick, 1000);
  };

  // ── Payment Status Polling ─────────────────────────────────────────────────
  const startPolling = (purchaseId) => {
    if (pollRef.current) clearInterval(pollRef.current);
    setPaymentStatus("pending");

    const check = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API}/payment-status/${purchaseId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();

        if (data.status === "success") {
          setPaymentStatus("success");
          clearInterval(pollRef.current);
          // Close modal and redirect to dashboard after 2 seconds
          setTimeout(() => {
            closeModal();
            window.location.href = "/purchase";
          }, 2000);
        }
        // If still pending, polling continues
      } catch (err) {
        console.error("Polling error:", err);
      }
    };

    check(); // Check immediately once
    pollRef.current = setInterval(check, 5000); // Then every 5 seconds
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  const formatTime = (secs) => {
    if (secs === null) return "--:--";
    if (secs <= 0) return "00:00";
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  // ── Card click → Purchase API call ────────────────────────────────────────
  const openModal = async (pkg) => {
    setSelected(pkg);
    setPurchaseData(null);
    setTimeLeft(null);
    setPaymentStatus(null);
    setTx("");
    setShow(true);
    setApiLoading(true);

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API}/purchase`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ package_id: pkg.id }),
      });

      const data = await res.json();

      if (data.status) {
        setPurchaseData(data.data);
        startCountdown(data.data.valid_until);
        startPolling(data.data.purchase_id); // Start polling with selected package's purchase_id
      } else {
        alert(data.message || "Something went wrong");
        setShow(false);
      }
    } catch (err) {
      alert("Network error: " + err.message);
      setShow(false);
    } finally {
      setApiLoading(false);
    }
  };

  // ── Close modal ───────────────────────────────────────────────────────────
  const closeModal = () => {
    setShow(false);
    setPurchaseData(null);
    setTimeLeft(null);
    setPaymentStatus(null);
    if (countdownRef.current) clearInterval(countdownRef.current);
    if (pollRef.current) clearInterval(pollRef.current);
  };

  // ── Confirm purchase (TX hash submit) ─────────────────────────────────────
  const confirmPurchase = async () => {
    if (!tx) return alert("Enter transaction hash");
    setLoading(true);

    const token = localStorage.getItem("token");
    const res = await fetch(`${API}/purchase/confirm`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        purchase_id: purchaseData.purchase_id,
        transaction_hash: tx,
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (data.status) {
      alert("✅ Success");
      window.location.href = "/dashboard";
    } else {
      alert(data.message);
    }
  };

  const isExpired = timeLeft !== null && timeLeft <= 0;
  const isWarning = timeLeft !== null && timeLeft > 0 && timeLeft <= 300;

  return (
    <div className="page">
      <div className="header">
        <h1>🚀 Choose Package</h1>
        <p>Select an investment plan to get started</p>
      </div>

      {/* PACKAGES */}
      <div className="grid">
        {packages.map((p) => {
          const isPopular = p.amount >= 1000;
          return (
            <div
              key={p.id}
              className={`card ${selected?.id === p.id ? "active" : ""}`}
              onClick={() => openModal(p)}
            >
              {isPopular && <div className="badge">🔥 Most Popular</div>}

              <div className="card-top"><FiPackage /></div>

              <h2>{formatCurrency(p.amount)}</h2>

              <div className="roi">
                <FiTrendingUp />
                <span>ROI {p.roi}</span>
              </div>

              <div className="guide-box">
                <p className="guide-title">📌 Choose Package to Start</p>
                <p>Select your package, complete payment, and submit TX Hash to activate.</p>
              </div>

              <p className="sub">✔ Secure Payment • ✔ Fast Activation • ✔ Daily Earnings</p>

              <div className="card-glow" />
            </div>
          );
        })}
      </div>

      <PurchaseHistory />

      {/* MODAL */}
      {show && selected && (
        <div className="overlay">
          <div className="modal">

            {/* HEADER */}
            <div className="modal-header">
              <h2>{formatCurrency(selected.amount)}</h2>
              <button onClick={closeModal}><FiX /></button>
            </div>

            {/* ── PAYMENT SUCCESS STATE ── */}
            {paymentStatus === "success" && (
              <div className="payment-success">
                <div className="success-icon">
                  <FiCheckCircle size={48} />
                </div>
                <p className="success-title">Payment Confirmed! 🎉</p>
                <p className="success-sub">Redirecting to dashboard...</p>
                <div className="success-loader">
                  <div className="success-loader-bar" />
                </div>
              </div>
            )}

            {/* API LOADING */}
            {apiLoading && (
              <div className="api-loading">
                <FiLoader className="spin" size={28} />
                <p>Initiating payment, please wait...</p>
              </div>
            )}

            {/* PAYMENT CONTENT — visible until success */}
            {!apiLoading && purchaseData && paymentStatus !== "success" && (
              <div className="modal-body">

                {/* LEFT — pay_address + QR */}
                <div className="left">
                  <p className="label">
                    Payment Address ({purchaseData.pay_currency?.toUpperCase()})
                  </p>

                  <div className="address">
                    <span>{purchaseData.pay_address}</span>
                    <button
                      onClick={() =>
                        navigator.clipboard.writeText(purchaseData.pay_address)
                      }
                    >
                      <FiCopy />
                    </button>
                  </div>

                  <div className="qr">
                    <QRCodeCanvas
                      value={purchaseData.pay_address}
                      size={150}
                      bgColor="#ffffff"
                      fgColor="#000000"
                    />
                  </div>

                  <div className="amount-chip">
                    <span className="chip-label">Send Exactly:</span>
                    <span className="chip-value">
                      {purchaseData.pay_amount} {purchaseData.pay_currency?.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* RIGHT — Countdown + Polling status + TX input */}
                <div className="right">

                  {/* COUNTDOWN */}
                  <div className={`countdown-box ${isExpired ? "expired" : isWarning ? "warning" : ""}`}>
                    <FiClock size={20} />
                    <div>
                      <p className="countdown-label">Payment Time Remaining</p>
                      <p className="countdown-time">{formatTime(timeLeft)}</p>
                    </div>
                    {isExpired && <span className="expired-tag">⛔ Expired</span>}
                  </div>

                  {/* POLLING STATUS INDICATOR */}
                  {paymentStatus === "pending" && (
                    <div className="polling-status">
                      <span className="polling-dot" />
                      <span className="polling-text">Detecting payment... (auto checking)</span>
                    </div>
                  )}

                  <div className="payment-note">
                    <p className="title">🔒 Secure Payment Instructions</p>
                    <p>Please send the exact amount using <strong>BEP20 (BSC Network)</strong> only.</p>
                    <p>Do not use ERC20, TRC20, or TRX network. Wrong network payments may be lost permanently.</p>
                    <p>After payment, paste your transaction hash (TXID) above and click <strong>Confirm Purchase</strong>.</p>
                    <p className="warning">⚠ Double-check the wallet address before sending funds.</p>
                  </div>

                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}