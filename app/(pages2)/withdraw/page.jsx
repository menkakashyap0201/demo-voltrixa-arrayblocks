"use client";

import { useEffect, useState } from "react";
import {
  FiArrowUpRight, FiClock, FiCheckCircle, FiXCircle,
  FiDollarSign, FiAlertCircle, FiLoader, FiCreditCard,
  FiRefreshCw, FiTrendingDown,
} from "react-icons/fi";
import "./withdraw.css";

const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "https://swap.cryptodiary.uk/api";

function getToken() {
  if (typeof window !== "undefined") {
    return localStorage.getItem("token") || sessionStorage.getItem("token") || "";
  }
  return "";
}

const fmt = (val) => {
  const n = parseFloat(val);
  if (isNaN(n)) return "$0.0000";
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 4, maximumFractionDigits: 4 });
};

const STATUS_MAP = {
  Pending:  { color: "#ffa726", bg: "rgba(255,167,38,0.12)",  border: "rgba(255,167,38,0.3)",  Icon: FiClock },
  Approved: { color: "#00e676", bg: "rgba(0,230,118,0.12)",  border: "rgba(0,230,118,0.3)",   Icon: FiCheckCircle },
  Rejected: { color: "#ff5252", bg: "rgba(255,82,82,0.12)",  border: "rgba(255,82,82,0.3)",   Icon: FiXCircle },
};

export default function WithdrawPage() {
  const [user, setUser]                 = useState(null);
  const [history, setHistory]           = useState([]);
  const [userLoading, setUserLoading]   = useState(true);
  const [histLoading, setHistLoading]   = useState(true);
  const [submitting, setSubmitting]     = useState(false);

  const [amount, setAmount]             = useState("");
  const [wallet, setWallet]             = useState("");
  const [formMsg, setFormMsg]           = useState(null);

  // ── Fetch user info ──
  const fetchUser = async () => {
    setUserLoading(true);
    try {
      const res = await fetch(`${API_BASE}/user`, {
        headers: { Authorization: `Bearer ${getToken()}`, Accept: "application/json" },
      });
      const data = await res.json();
      if (data.status && data.user) setUser(data.user);
    } catch (e) {
      console.error(e);
    } finally {
      setUserLoading(false);
    }
  };

  // ── Fetch withdraw history ──
  const fetchHistory = async () => {
    setHistLoading(true);
    try {
      const res = await fetch(`${API_BASE}/withdraw-history`, {
        headers: { Authorization: `Bearer ${getToken()}`, Accept: "application/json" },
      });
      const data = await res.json();
      if (data.success && data.data) setHistory(data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setHistLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
    fetchHistory();
  }, []);

  // ── Submit withdraw ──
  const handleSubmit = async () => {
    setFormMsg(null);

    const amt = parseFloat(amount);

    // Validation
    if (!amount || isNaN(amt)) {
      setFormMsg({ type: "error", text: "Please enter a valid amount." });
      return;
    }
    if (amt < 20) {
      setFormMsg({ type: "error", text: "Minimum withdrawal amount is $20.00." });
      return;
    }
    if (amt % 10 !== 0) {
      setFormMsg({ type: "error", text: "Amount must be a multiple of 10 (e.g. 20, 30, 40, 50...)." });
      return;
    }
    if (!wallet.trim()) {
      setFormMsg({ type: "error", text: "Please enter your BEP20 wallet address." });
      return;
    }
    if (amt > totalIncome) {
      setFormMsg({ type: "error", text: "Amount exceeds your available balance." });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/withdraw`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getToken()}`,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount: amt, wallet_address: wallet.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setFormMsg({ type: "success", text: data.message || "Withdraw request submitted!" });
        setAmount("");
        setWallet("");
        fetchHistory();
        fetchUser();
      } else {
        setFormMsg({ type: "error", text: data.message || "Request failed." });
      }
    } catch (e) {
      setFormMsg({ type: "error", text: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  const totalIncome   = parseFloat(user?.total_income   || 0);
  const totalWithdraw = parseFloat(user?.total_withdraw || 0);

  const pendingCount  = history.filter(h => h.status === "Pending").length;

  // MAX button: round down to nearest multiple of 10, minimum 20
  const handleMax = () => {
    const maxAmt = Math.floor(totalIncome / 10) * 10;
    setAmount(maxAmt >= 20 ? String(maxAmt) : "20");
  };

  return (
    <div className="wd">

      {/* ── Banner ── */}
      <div className="wd__banner">
        <div className="wd__banner-orb wd__banner-orb--1" />
        <div className="wd__banner-orb wd__banner-orb--2" />
        <div className="wd__banner-content">
          <div className="wd__banner-label">Finance</div>
          <div className="wd__banner-title">Withdraw <span>Funds</span></div>
          <div className="wd__banner-sub">Transfer your earnings to your wallet</div>
        </div>
        <div className="wd__banner-stats">
          <div className="wd__bstat-divider" />
          <div className="wd__bstat">
            <div className="wd__bstat-val wd__bstat-val--amber">{userLoading ? "—" : fmt(totalWithdraw)}</div>
            <div className="wd__bstat-lbl">Withdrawn</div>
          </div>
          <div className="wd__bstat-divider" />
          <div className="wd__bstat">
            <div className="wd__bstat-val wd__bstat-val--green">{userLoading ? "—" : fmt(totalIncome)}</div>
            <div className="wd__bstat-lbl">Available</div>
          </div>
        </div>
      </div>

      {/* ── Summary Cards ── */}
      <div className="wd__cards">
        <div className="wd__card wd__card--amber">
          <div className="wd__card-icon"><FiTrendingDown size={20} /></div>
          <div className="wd__card-body">
            <div className="wd__card-val">{userLoading ? "—" : fmt(totalWithdraw)}</div>
            <div className="wd__card-lbl">Total Withdrawn</div>
          </div>
        </div>
        <div className="wd__card wd__card--green">
          <div className="wd__card-icon"><FiCreditCard size={20} /></div>
          <div className="wd__card-body">
            <div className="wd__card-val">{userLoading ? "—" : fmt(totalIncome)}</div>
            <div className="wd__card-lbl">Available Balance</div>
          </div>
        </div>
        <div className="wd__card wd__card--purple">
          <div className="wd__card-icon"><FiClock size={20} /></div>
          <div className="wd__card-body">
            <div className="wd__card-val">{histLoading ? "—" : pendingCount}</div>
            <div className="wd__card-lbl">Pending Requests</div>
          </div>
        </div>
      </div>

      {/* ── Main Layout: Form + History ── */}
      <div className="wd__main">

        {/* ── Withdraw Form ── */}
        <div className="wd__form-box">
          <div className="wd__box-head">
            <div className="wd__box-title"><FiArrowUpRight size={16} /> New Withdrawal</div>
          </div>

          {/* Available balance hint */}
          <div className="wd__avail-hint">
            <span>Available Balance</span>
            <span className="wd__avail-val">{userLoading ? "—" : fmt(totalIncome)}</span>
          </div>

          {/* ✅ AMOUNT FIELD */}
          <div className="wd__field">
            <label className="wd__label">Amount (USD)</label>
            <div className="wd__input-wrap">
              <span className="wd__input-prefix"><FiDollarSign size={14} /></span>
              <input
                className="wd__input"
                type="number"
                min="20"
                step="10"
                placeholder="Min $20, multiples of 10"
                value={amount}
                onChange={e => setAmount(e.target.value)}
              />
              <button className="wd__max-btn" onClick={handleMax}>
                MAX
              </button>
            </div>
            <div className="wd__field-hint">Minimum $20 • Must be multiple of 10 (20, 30, 40…)</div>
          </div>

          {/* ✅ WALLET FIELD — only once */}
          <div className="wd__field">
            <label className="wd__label">Wallet Address (BEP20 only)</label>
            <div className="wd__input-wrap">
              <span className="wd__input-prefix"><FiCreditCard size={14} /></span>
              <input
                className="wd__input"
                type="text"
                placeholder="Enter BEP20 wallet address"
                value={wallet}
                onChange={e => setWallet(e.target.value)}
              />
            </div>
          </div>

          {/* Message */}
          {formMsg && (
            <div className={`wd__msg wd__msg--${formMsg.type}`}>
              {formMsg.type === "success" ? <FiCheckCircle size={15} /> : <FiAlertCircle size={15} />}
              {formMsg.text}
            </div>
          )}

          <button
            className="wd__submit-btn"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <>
                <span className="wd__spin"><FiLoader size={16} /></span>
                Processing…
              </>
            ) : (
              <>
                <FiArrowUpRight size={16} />
                Submit Withdrawal
              </>
            )}
          </button>

          <div className="wd__notice">
            <FiAlertCircle size={12} />
            Min $20 • Multiples of 10 only • Reviewed within 24–48 hours.
          </div>
        </div>

        {/* ── Withdraw History ── */}
        <div className="wd__history-box">
          <div className="wd__box-head">
            <div className="wd__box-title"><FiClock size={16} /> History</div>
            <button className="wd__refresh-btn" onClick={fetchHistory} disabled={histLoading}>
              <span style={{ animation: histLoading ? "spin 1s linear infinite" : "none", display: "inline-flex" }}>
                <FiRefreshCw size={13} />
              </span>
            </button>
          </div>

          {histLoading ? (
            <div className="wd__loading">
              <span className="wd__spin"><FiLoader size={28} color="#00d4ff" /></span>
              <span>Loading history…</span>
            </div>
          ) : history.length === 0 ? (
            <div className="wd__empty">
              <FiClock size={32} color="rgba(255,255,255,0.18)" />
              <div>No withdrawal history yet</div>
            </div>
          ) : (
            <div className="wd__hist-list">
              {history.map(item => {
                const s = STATUS_MAP[item.status] || STATUS_MAP.Pending;
                return (
                  <div className="wd__hist-item" key={item.id}>
                    <div
                      className="wd__hist-icon"
                      style={{ background: s.bg, border: `1px solid ${s.border}`, color: s.color }}
                    >
                      <s.Icon size={16} />
                    </div>
                    <div className="wd__hist-info">
                      <div className="wd__hist-wallet">{item.wallet_address}</div>
                      <div className="wd__hist-date">{item.date}</div>
                      {item.remark && (
                        <div className="wd__hist-remark">{item.remark}</div>
                      )}
                    </div>
                    <div className="wd__hist-right">
                      <div className="wd__hist-amount">−{fmt(item.amount)}</div>
                      <span
                        className="wd__hist-status"
                        style={{ color: s.color, background: s.bg, border: `1px solid ${s.border}` }}
                      >
                        {item.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}