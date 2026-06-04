"use client";

import { useEffect, useState, useRef } from "react";
import {
  FiEdit2, FiSettings, FiBriefcase, FiTrendingUp,
  FiUsers, FiAward, FiUser, FiMail, FiPhone,
  FiHash, FiCheckCircle, FiDollarSign, FiBarChart2,
  FiRefreshCw, FiArrowUp, FiCreditCard, FiGift,
  FiCopy, FiCheck, FiAlertTriangle, FiShare2,
  FiX, FiDownload, FiLink, FiMessageCircle,
} from "react-icons/fi";
import { FaWhatsapp, FaTelegram } from "react-icons/fa";
import { MdAccountBalanceWallet, MdOutlineGroupAdd } from "react-icons/md";
import QRCode from "qrcode";
import "./profile.css";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://voltrixa.demoarrayblocks.site/api";

function getToken() {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("token") || sessionStorage.getItem("token") || "";
}

const fmt = (val) => {
  const n = parseFloat(val);
  if (isNaN(n)) return "$0.0000";
  return "$" + n.toLocaleString("en-IN", { minimumFractionDigits: 4, maximumFractionDigits: 4 });
};

const getInitials = (name = "") =>
  name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

export default function ProfilePage() {
  const [user,        setUser]        = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(null);

  /* copy states */
  const [copiedField, setCopiedField] = useState(null);
  const [codeCopied,  setCodeCopied]  = useState(false);
  const [linkCopied,  setLinkCopied]  = useState(false);

  /* modal states */
  const [showQR,      setShowQR]      = useState(false);
  const [showShare,   setShowShare]   = useState(false);
  const [qrDataUrl,   setQrDataUrl]   = useState("");

  /* ── fetch profile ── */
  const fetchProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getToken();
      const res = await fetch(`${API_BASE}/user`, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (data.status && data.user) {
        const u = Array.isArray(data.user) ? data.user[0] : data.user;
        setUser(u);
      } else {
        setError("Failed to load user data.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProfile(); }, []);

  /* ── QR generate ── */
  useEffect(() => {
    if (!showQR || !user?.referral_code) return;
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const link   = `${origin}/register?ref=${user.referral_code}`;
    QRCode.toDataURL(link, {
      width: 260,
      margin: 2,
      color: { dark: "#00d4ff", light: "#0a1628" },
      errorCorrectionLevel: "H",
    }).then(setQrDataUrl).catch(console.error);
  }, [showQR, user]);

  /* ── helpers ── */
  const copyField = async (text, field) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch { }
  };

  const copyCode = async () => {
    if (!user?.referral_code) return;
    await navigator.clipboard.writeText(user.referral_code);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2500);
  };

  const copyLink = async () => {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const link   = `${origin}/register?ref=${user?.referral_code}`;
    await navigator.clipboard.writeText(link);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2500);
  };

  const nativeShare = async () => {
    if (!user?.referral_code) return;
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const link   = `${origin}/register?ref=${user.referral_code}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join me on ArrayBlocks!",
          text: `Use my referral code ${user.referral_code} to register and earn 🎁`,
          url: link,
        });
      } catch { }
    } else {
      setShowShare(true);
    }
  };

  const downloadQR = () => {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.href     = qrDataUrl;
    a.download = `arrayblocks-ref-${user?.referral_code}.png`;
    a.click();
  };

  /* ── share options ── */
  const getShareOptions = () => {
    if (!user?.referral_code) return [];
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const link   = `${origin}/register?ref=${user.referral_code}`;
    const code   = user.referral_code;
    return [
      {
        label: "WhatsApp",
        icon:  <FaWhatsapp size={22} />,
        color: "#25d366",
        bg:    "rgba(37,211,102,0.1)",
        border:"rgba(37,211,102,0.28)",
        href:  `https://wa.me/?text=${encodeURIComponent(`Join ArrayBlocks using my referral code *${code}*!\n\nRegister here 👉 ${link}`)}`,
      },
      {
        label: "Telegram",
        icon:  <FaTelegram size={22} />,
        color: "#2aabee",
        bg:    "rgba(42,171,238,0.1)",
        border:"rgba(42,171,238,0.28)",
        href:  `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(`Join ArrayBlocks with my referral code: ${code}`)}`,
      },
      {
        label: "Email",
        icon:  <FiMail size={22} />,
        color: "#ffa726",
        bg:    "rgba(255,167,38,0.1)",
        border:"rgba(255,167,38,0.28)",
        href:  `mailto:?subject=${encodeURIComponent("Join me on ArrayBlocks!")}&body=${encodeURIComponent(`Hi!\n\nI'm inviting you to join ArrayBlocks.\n\nUse my referral code: ${code}\nOr register directly: ${link}\n\nSee you there! 🚀`)}`,
      },
      {
        label: linkCopied ? "Copied!" : "Copy Link",
        icon:  linkCopied ? <FiCheck size={22} /> : <FiLink size={22} />,
        color: linkCopied ? "#00e676" : "#00d4ff",
        bg:    linkCopied ? "rgba(0,230,118,0.1)"  : "rgba(0,212,255,0.1)",
        border:linkCopied ? "rgba(0,230,118,0.28)" : "rgba(0,212,255,0.28)",
        onClick: copyLink,
      },
    ];
  };

  /* ────────────────── LOADING ────────────────── */
  if (loading) {
    return (
      <div className="layout__loading">
        <div className="layout__spinner" />
        <span className="layout__spinner-text">Loading profile…</span>
      </div>
    );
  }

  /* ────────────────── ERROR ──────────────────── */
  if (error || !user) {
    return (
      <div className="profile__error">
        <span className="profile__error-icon"><FiAlertTriangle size={32} /></span>
        <p className="profile__error-title">Something went wrong</p>
        <p className="profile__error-msg">{error || "User not found."}</p>
        <button className="profile__retry-btn" onClick={fetchProfile}>Retry</button>
      </div>
    );
  }

  const isActive = user.status === 1 || user.status === "1" || user.status === true;
  const origin   = typeof window !== "undefined" ? window.location.origin : "";
  const regLink  = `${origin}/register?ref=${user.referral_code}`;

  /* ────────────────── MAIN ───────────────────── */
  return (
    <>
      <div className="profile">

        {/* ── Banner ── */}
        <div className="profile__banner">
          <div className="profile__banner-orb1" />
          <div className="profile__banner-orb2" />
        </div>

        {/* ── Header ── */}
        <div className="profile__header">
          <div className="profile__avatar-wrap">
            <div className="profile__avatar">
              {getInitials(user.name)}
              <span className="profile__avatar-online" />
            </div>
          </div>

          <div className="profile__info-row">
            <div>
              <div className="profile__name">{user.name}</div>
              <div className="profile__handle">
                <span>@{user.name?.toLowerCase().replace(/\s+/g, "")}</span>
              </div>
            </div>
            <span className={`profile__status-badge profile__status-badge--${isActive ? "active" : "inactive"}`}>
              <span className="profile__status-dot" />
              {isActive ? "Active" : "Inactive"}
            </span>
          </div>
        </div>

        {/* ── Stats Row ── */}
        <div className="profile__stats">
          <div className="profile__stat-card">
            <span className="profile__stat-icon"><FiBriefcase size={20} /></span>
            <div className="profile__stat-val">{fmt(user.total_income)}</div>
            <div className="profile__stat-lbl">Total Income</div>
          </div>
          <div className="profile__stat-card">
            <span className="profile__stat-icon"><FiTrendingUp size={20} /></span>
            <div className="profile__stat-val">{fmt(user.total_direct_business)}</div>
            <div className="profile__stat-lbl">Direct Business</div>
          </div>
          <div className="profile__stat-card">
            <span className="profile__stat-icon"><FiUsers size={20} /></span>
            <div className="profile__stat-val">{fmt(user.total_business)}</div>
            <div className="profile__stat-lbl">Total Business</div>
          </div>
          <div className="profile__stat-card">
            <span className="profile__stat-icon"><FiAward size={20} /></span>
            <div className="profile__stat-val">{Math.floor(Number(user.total_direct))}</div>
            <div className="profile__stat-lbl">Total Direct</div>
          </div>
        </div>

        {/* ── Content Grid ── */}
        <div className="profile__grid">

          {/* ── LEFT: Personal Info ── */}
          <div className="profile__card">
            <div className="profile__card-title">
              <FiUser size={16} /> Personal Information
            </div>
            <div className="profile__info-list">

              {/* Name */}
              <div className="profile__info-item">
                <div className="profile__info-icon"><FiUser size={16} /></div>
                <div className="profile__info-content">
                  <div className="profile__info-lbl">Full Name</div>
                  <div className="profile__info-val">{user.name}</div>
                </div>
                <button className="profile__copy-btn" onClick={() => copyField(user.name, "name")}>
                  {copiedField === "name" ? <FiCheck size={14} /> : <FiCopy size={14} />}
                </button>
              </div>

              {/* Email */}
              <div className="profile__info-item">
                <div className="profile__info-icon"><FiMail size={16} /></div>
                <div className="profile__info-content">
                  <div className="profile__info-lbl">Email Address</div>
                  <div className="profile__info-val">{user.email}</div>
                </div>
                <button className="profile__copy-btn" onClick={() => copyField(user.email, "email")}>
                  {copiedField === "email" ? <FiCheck size={14} /> : <FiCopy size={14} />}
                </button>
              </div>

              {/* Referral Code */}
              <div className="profile__info-item">
                <div className="profile__info-icon"><MdOutlineGroupAdd size={16} /></div>
                <div className="profile__info-content">
                  <div className="profile__info-lbl">Referral Code</div>
                  <div className="profile__info-val">{user.referral_code}</div>
                </div>
              </div>

              {/* Status */}
              <div className="profile__info-item">
                <div className="profile__info-icon"><FiCheckCircle size={16} /></div>
                <div className="profile__info-content">
                  <div className="profile__info-lbl">Account Status</div>
                  <div className="profile__info-val">{isActive ? "Active & Verified" : "Inactive"}</div>
                </div>
              </div>

            </div>
          </div>

          {/* ── RIGHT: Finance + Referral ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

            {/* ══════════════════════════
                REFERRAL CARD
            ══════════════════════════ */}
            <div className="profile__referral">
              <div className="profile__referral-title">
                <FiGift size={16} /> Your Referral Code
              </div>

              {/* Code + copy */}
              <div className="profile__referral-row">
                <div className="profile__referral-code">{user.referral_code}</div>
                <button
                  className={`profile__referral-copy ${codeCopied ? "profile__referral-copy--copied" : ""}`}
                  onClick={copyCode}
                >
                  {codeCopied
                    ? <><FiCheck size={14} style={{ marginRight: 6 }} />Copied!</>
                    : <><FiCopy size={14} style={{ marginRight: 6 }} />Copy</>
                  }
                </button>
              </div>

              {/* 3 action buttons */}
              <div className="ref__action-row">
                <button className="ref__action-btn ref__action-btn--share" onClick={nativeShare}>
                  <FiShare2 size={15} /> Share
                </button>
                <button className="ref__action-btn ref__action-btn--qr" onClick={() => setShowQR(true)}>
                  {/* QR icon inline SVG */}
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
                    <rect x="3" y="14" width="7" height="7" rx="1"/>
                    <path d="M14 14h2v2h-2zM18 14h3M14 18v3M18 18h3v3h-3z"/>
                  </svg>
                  QR Code
                </button>
                <button className="ref__action-btn ref__action-btn--options" onClick={() => setShowShare(true)}>
                  <FiMessageCircle size={15} /> More
                </button>
              </div>

              <div className="profile__referral-meta">
                Share your code and earn when friends join.
              </div>
            </div>

            {/* Finance Overview */}
            <div className="profile__card">
              <div className="profile__card-title">
                <FiDollarSign size={16} /> Finance Overview
              </div>
              <div className="profile__finance-grid">
                <div className="profile__finance-item">
                  <span className="profile__finance-icon"><FiRefreshCw size={18} /></span>
                  <div className="profile__finance-val">{fmt(user.roi_income)}</div>
                  <div className="profile__finance-lbl">ROI Income</div>
                </div>
                <div className="profile__finance-item">
                  <span className="profile__finance-icon"><FiArrowUp size={18} /></span>
                  <div className="profile__finance-val">{fmt(user.level_income)}</div>
                  <div className="profile__finance-lbl">Level Income</div>
                </div>
                <div className="profile__finance-item">
                  <span className="profile__finance-icon"><FiUsers size={18} /></span>
                  <div className="profile__finance-val">{fmt(user.direct_income)}</div>
                  <div className="profile__finance-lbl">Direct Income</div>
                </div>
                <div className="profile__finance-item">
                  <span className="profile__finance-icon"><FiAward size={18} /></span>
                  <div className="profile__finance-val">{fmt(user.reward_income)}</div>
                  <div className="profile__finance-lbl">EarnAge</div>
                </div>
                <div className="profile__finance-item">
                  <span className="profile__finance-icon"><FiDollarSign size={18} /></span>
                  <div className="profile__finance-val">{fmt(user.total_income)}</div>
                  <div className="profile__finance-lbl">Total Income</div>
                </div>
                <div className="profile__finance-item">
                  <span className="profile__finance-icon"><FiCreditCard size={18} /></span>
                  <div className="profile__finance-val">{fmt(user.total_withdraw)}</div>
                  <div className="profile__finance-lbl">Total Withdraw</div>
                </div>
              </div>
            </div>

            

          </div>{/* end right col */}
        </div>{/* end grid */}
      </div>{/* end .profile */}

      {/* ══════════════════════════════════════
          QR CODE MODAL
      ══════════════════════════════════════ */}
      {showQR && (
        <div className="ref__overlay" onClick={() => setShowQR(false)}>
          <div className="ref__modal" onClick={e => e.stopPropagation()}>
            <div className="ref__modal-header">
              <div className="ref__modal-title">Scan to Register</div>
              <button className="ref__modal-close" onClick={() => setShowQR(false)}>
                <FiX size={18} />
              </button>
            </div>

            <div className="ref__qr-wrap">
              {qrDataUrl
                ? <img src={qrDataUrl} alt="QR Code" className="ref__qr-img" />
                : <div className="ref__qr-loading">
                    <div className="ref__qr-spinner" />
                    <span>Generating…</span>
                  </div>
              }
            </div>

            <div className="ref__qr-code-label">{user.referral_code}</div>
            <div className="ref__qr-hint">
              Scan this QR code — registration page will open<br />
              with your referral code pre-filled automatically.
            </div>

            <div className="ref__modal-actions">
              <button className="ref__modal-btn ref__modal-btn--download" onClick={downloadQR}>
                <FiDownload size={15} style={{ marginRight: 7 }} /> Download QR
              </button>
              <button className="ref__modal-btn ref__modal-btn--share" onClick={nativeShare}>
                <FiShare2 size={15} style={{ marginRight: 7 }} /> Share Link
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════
          SHARE OPTIONS MODAL
      ══════════════════════════════════════ */}
      {showShare && (
        <div className="ref__overlay" onClick={() => setShowShare(false)}>
          <div className="ref__modal ref__modal--share" onClick={e => e.stopPropagation()}>
            <div className="ref__modal-header">
              <div className="ref__modal-title">Share Referral</div>
              <button className="ref__modal-close" onClick={() => setShowShare(false)}>
                <FiX size={18} />
              </button>
            </div>

            {/* link preview */}
            <div className="ref__share-link-preview">
              <FiLink size={13} style={{ color: "#00d4ff", flexShrink: 0 }} />
              <span className="ref__share-link-text">{regLink}</span>
            </div>

            {/* platform grid */}
            <div className="ref__share-grid">
              {getShareOptions().map(opt =>
                opt.href ? (
                  <a
                    key={opt.label}
                    href={opt.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ref__share-item"
                    style={{ "--s-color": opt.color, "--s-bg": opt.bg, "--s-border": opt.border }}
                    onClick={() => setShowShare(false)}
                  >
                    <span className="ref__share-icon">{opt.icon}</span>
                    <span className="ref__share-label">{opt.label}</span>
                  </a>
                ) : (
                  <button
                    key={opt.label}
                    className="ref__share-item"
                    style={{ "--s-color": opt.color, "--s-bg": opt.bg, "--s-border": opt.border }}
                    onClick={opt.onClick}
                  >
                    <span className="ref__share-icon">{opt.icon}</span>
                    <span className="ref__share-label">{opt.label}</span>
                  </button>
                )
              )}
            </div>

            {/* QR shortcut */}
            <button
              className="ref__share-qr-shortcut"
              onClick={() => { setShowShare(false); setShowQR(true); }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
                <rect x="3" y="14" width="7" height="7" rx="1"/>
                <path d="M14 14h2v2h-2zM18 14h3M14 18v3M18 18h3v3h-3z"/>
              </svg>
              Show QR Code instead
            </button>
          </div>
        </div>
      )}
    </>
  );
}