"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  FiTrendingUp,
  FiDollarSign,
  FiBriefcase,
  FiUsers,
  FiZap,
  FiBarChart2,
  FiHash,
  FiCheckCircle,
  FiRefreshCw,
  FiAward,
  FiCreditCard,
  FiPlusCircle,
  FiUserPlus,
  FiArrowDownCircle,
  FiFileText,
  FiChevronRight,
  FiSend,
  FiArrowUp,
  FiClock,
  FiXCircle,
  FiTarget,
  FiAlertCircle,
  FiCalendar,
} from "react-icons/fi";
import "./dashboard.css";

const QUICK_ACTIONS = [
  { Icon: FiPlusCircle, label: "New Investment", url: "/purchase" },
  { Icon: FiUserPlus, label: "Invite Member", url: "/profile" },
];

/* ─────────────────────────────────────
   Helpers
───────────────────────────────────── */
const fmt = (val) => {
  const n = parseFloat(val);
  if (isNaN(n)) return "$0.0000";
  return (
    "$" +
    n.toLocaleString("en-IN", {
      minimumFractionDigits: 4,
      maximumFractionDigits: 4,
    })
  );
};

// Compact money for badges/labels (no 4 decimals)
const fmtShort = (val) => {
  const n = parseFloat(val);
  if (isNaN(n)) return "$0";
  return "$" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
};

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

// Always build a clean ENGLISH requirement line (ignores API's language)
const buildRequirementText = (booster) => {
  const need = booster.directs_required ?? 0;
  const amt = booster.required_direct_amount;
  const days = booster.total_days ?? 0;
  const amtPart =
    amt != null ? ` each investing ${fmtShort(amt)} or more` : "";
  return `Refer ${need} direct member(s)${amtPart} within ${days} day(s).`;
};

const typeLabelFor = (type) => {
  if (type === "7_day") return "7-Day Booster";
  if (type === "14_day") return "14-Day Booster";
  if (type === "15_day") return "15-Day Booster";
  return "Booster";
};

/* ─────────────────────────────────────
   Booster Card Component (individual booster)
───────────────────────────────────── */
function BoosterCard({ booster, index }) {
  const isExpired = booster.expired === true || booster.status === "expired";
  const isAchieved = booster.status === "achieved";

  // support both field names: directs_done (old) or qualifying_directs (new)
  const directsDone = booster.directs_done ?? booster.qualifying_directs ?? 0;

  const directProgress = Math.min(
    100,
    (directsDone / (booster.directs_required || 1)) * 100,
  );
  const dayProgress = Math.min(
    100,
    (booster.days_passed / (booster.total_days || 1)) * 100,
  );

  const colorKey = isExpired ? "red" : isAchieved ? "green" : "amber";
  const StatusIcon = isExpired
    ? FiXCircle
    : isAchieved
      ? FiCheckCircle
      : FiClock;
  const statusLabel = isExpired
    ? "Expired"
    : isAchieved
      ? "Achieved"
      : "Pending";

  const typeLabel = typeLabelFor(booster.booster_type);
  const bonusVal = parseFloat(booster.bonus_percentage);
  const requirementText = buildRequirementText(booster);

  return (
    <div
      className={`booster__card booster__card--${colorKey}`}
      style={{ animationDelay: `${index * 0.12}s` }}
    >
      <div className={`booster__ribbon booster__ribbon--${colorKey}`} />

      {/* Header */}
      <div className="booster__card-header">
        <div className="booster__type">
          <div className={`booster__type-icon booster__type-icon--${colorKey}`}>
            <FiTarget size={13} />
          </div>
          <span className="booster__type-label">{typeLabel}</span>
        </div>
        <div
          className={`booster__status-pill booster__status-pill--${colorKey}`}
        >
          <StatusIcon size={10} />
          {statusLabel}
        </div>
      </div>

      {/* Bonus highlight */}
      <div className="booster__bonus-row">
        <div className={`booster__bonus-val booster__bonus-val--${colorKey}`}>
          +{bonusVal}%
        </div>
        <div className="booster__bonus-desc">Bonus ROI on your investment</div>
      </div>

      <div className="booster__divider" />

      {/* Directs progress */}
      <div className="booster__stat-row">
        <div className="booster__stat-head">
          <span className="booster__stat-lbl">
            <FiUsers size={10} /> Referrals
            {booster.required_direct_amount != null && (
              <span className="booster__stat-req">
                (≥ {fmtShort(booster.required_direct_amount)})
              </span>
            )}
          </span>
          <span className="booster__stat-count">
            <span
              className={`booster__stat-done booster__stat-done--${colorKey}`}
            >
              {directsDone}
            </span>
            /{booster.directs_required}
          </span>
        </div>
        <div className="booster__bar-track">
          <div
            className={`booster__bar-fill booster__bar-fill--${colorKey}`}
            style={{ width: `${directProgress}%` }}
          />
        </div>
        {booster.directs_pending > 0 && !isExpired && (
          <div className="booster__stat-hint">
            {booster.directs_pending} more referral(s) needed
          </div>
        )}
      </div>

      {/* Days progress */}
      <div className="booster__stat-row">
        <div className="booster__stat-head">
          <span className="booster__stat-lbl">
            <FiCalendar size={10} /> Time Window
          </span>
          <span className="booster__stat-count">
            <span
              className={`booster__stat-done booster__stat-done--${isExpired ? "red" : "cyan"}`}
            >
              {booster.days_passed}d
            </span>
            /{booster.total_days}d
          </span>
        </div>
        <div className="booster__bar-track">
          <div
            className={`booster__bar-fill booster__bar-fill--${isExpired ? "red" : "cyan"}`}
            style={{ width: `${dayProgress}%` }}
          />
        </div>
        {!isExpired && booster.days_left > 0 && (
          <div className="booster__stat-hint">
            {booster.days_left} day(s) remaining
          </div>
        )}
      </div>

      {/* Qualifying details (new structure only) */}
      {Array.isArray(booster.qualifying_details) &&
        booster.qualifying_details.length > 0 && (
          <div className="booster__qual-list">
            {booster.qualifying_details.map((q, qi) => (
              <div className="booster__qual-item" key={qi}>
                <FiCheckCircle size={10} />
                <span>
                  User #{q.direct_user_id} · {fmtShort(q.amount)}
                </span>
              </div>
            ))}
          </div>
        )}

      {/* Requirement (always English, generated locally) */}
      {!isExpired && (
        <div className="booster__req-text">
          <FiTarget size={11} />
          <span>{requirementText}</span>
        </div>
      )}

      {/* Status message */}
      <div className={`booster__msg booster__msg--${colorKey}`}>
        <FiAlertCircle size={11} />
        <span>{booster.message}</span>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────
   Purchase Booster Group (one purchase block)
───────────────────────────────────── */
function PurchaseBoosterGroup({ purchase, groupIndex }) {
  const achieved = purchase.already_achieved === true;
  const hasBoosters =
    Array.isArray(purchase.boosters) && purchase.boosters.length > 0;

  return (
    <div
      className="booster__purchase-group"
      style={{ animationDelay: `${groupIndex * 0.1}s` }}
    >
      {/* Purchase header */}
      <div className="booster__purchase-head">
        <div className="booster__purchase-left">
          <div className="booster__purchase-icon">
            <FiBriefcase size={14} />
          </div>
          <div>
            <div className="booster__purchase-amt">
              {fmt(purchase.package_amount)}
            </div>
            <div className="booster__purchase-meta">
              <span>
                <FiCalendar size={10} /> {purchase.purchase_date}
              </span>
              <span>
                <FiClock size={10} /> Day {purchase.days_passed}
              </span>
            </div>
          </div>
        </div>
        {achieved ? (
          <span className="booster__header-tag booster__header-tag--green">
            <FiCheckCircle size={11} /> Achieved
          </span>
        ) : (
          <span className="booster__header-tag booster__header-tag--cyan">
            <FiClock size={11} /> In Progress
          </span>
        )}
      </div>

      {/* Achieved state — boosters empty, show summary */}
      {achieved && (
        <div className="booster__achieved-banner">
          <div className="booster__achieved-icon">
            <FiAward size={20} />
          </div>
          <div className="booster__achieved-body">
            <div className="booster__achieved-title">
              {typeLabelFor(purchase.booster_type)} Achieved
              {purchase.roi_bonus != null && (
                <span className="booster__achieved-bonus">
                  +{parseFloat(purchase.roi_bonus)}%
                </span>
              )}
            </div>
            <div className="booster__achieved-msg">{purchase.message}</div>
            {purchase.applied_at && (
              <div className="booster__achieved-applied">
                <FiCheckCircle size={10} /> Applied on {purchase.applied_at}
              </div>
            )}
            {Array.isArray(purchase.qualifying_directs) &&
              purchase.qualifying_directs.length > 0 && (
                <div className="booster__qual-list">
                  {purchase.qualifying_directs.map((q, qi) => (
                    <div className="booster__qual-item" key={qi}>
                      <FiCheckCircle size={10} />
                      <span>
                        User · {fmtShort(q.amount)}
                        {q.created_at && (
                          <span className="booster__qual-date">
                            {" "}
                            · {q.created_at.split(" ")[0]}
                          </span>
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              )}
          </div>
        </div>
      )}

      {/* Pending state — booster cards grid */}
      {!achieved && hasBoosters && (
        <div className="booster__grid">
          {purchase.boosters.map((b, i) => (
            <BoosterCard key={i} booster={b} index={i} />
          ))}
        </div>
      )}

      {/* Pending but no boosters at all */}
      {!achieved && !hasBoosters && (
        <div className="booster__stat-hint" style={{ padding: "8px 4px" }}>
          No active boosters for this investment.
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────
   Main Dashboard Component
───────────────────────────────────── */
export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activity, setActivity] = useState([]);
  const [boosterData, setBoosterData] = useState(null);
  const [boosterLoading, setBoosterLoading] = useState(true);
  const [noPackage, setNoPackage] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }

    const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

    /* ── Fetch User ── */
    const fetchUser = async () => {
      try {
        const res = await fetch(`${baseUrl}/user`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        if (!res.ok) {
          router.push("/login");
          return;
        }
        setUser(data.user || data);
      } catch (err) {
        console.error(err);
        router.push("/login");
      } finally {
        setLoading(false);
      }
    };

    /* ── Fetch Activity ── */
  const fetchActivity = async () => {
  try {
    const res = await fetch(`${baseUrl}/income-history`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    const result = await res.json();
    if (!res.ok || !result.success) return;

    const rows = Array.isArray(result.data?.histories)
      ? result.data.histories
      : [];

    // ✅ Sort latest first (highest id = most recent)
    const sorted = [...rows].sort((a, b) => b.id - a.id);

    const formatted = sorted.map((item) => ({
      id: item.id,
      Icon:
        item.type === 1
          ? FiTrendingUp
          : item.type === 4
            ? FiAward
            : item.type === 3
              ? FiUserPlus
              : FiDollarSign,
      color:
        item.type === 1 ? "cyan"
        : item.type === 4 ? "amber"
        : item.type === 3 ? "green"
        : "purple",
      title: item.type_label,
      name: item.from_user?.name || "System",
      referral: item.from_user?.referral_code || null,
      level: item.level ?? null,
      amt: `+$${parseFloat(item.amount_raw ?? item.amount).toFixed(4)}`,
      amtColor: "green",
      // ✅ Use formatted date string from API
      time: item.date_formatted || item.date || null,
    }));

    setActivity(formatted);
  } catch (err) {
    console.error("fetchActivity error:", err);
  }
};

    /* ── Fetch Booster ── */
    const fetchBooster = async () => {
      try {
        const res = await fetch(`${baseUrl}/booster-status`, {
          
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        const json = await res.json();
        console.log("BOOSTER RESPONSE 👉", res.status, json);

        const hasPurchases =
          Array.isArray(json.purchases) && json.purchases.length > 0;
        const hasBoosters =
          Array.isArray(json.boosters) && json.boosters.length > 0;

        if (json.success && (hasPurchases || hasBoosters)) {
          setBoosterData(json);
        } else {
          setNoPackage(true);
        }
      } catch (e) {
        console.error(e);
        setNoPackage(true);
      } finally {
        setBoosterLoading(false);
      }
    };

    fetchUser();
    fetchActivity();
    fetchBooster();
  }, []);

  if (loading) {
    return <div className="dash">Loading...</div>;
  }

  if (!user) return null;

  const u = user;

  return (
    <div className="dash">
      {/* ── Welcome Banner ── */}
      <div className="dash__welcome">
        <div className="dash__welcome-orb" />
        <div className="dash__welcome-left">
          <div className="dash__welcome-greeting">{getGreeting()},</div>
          <div className="dash__welcome-name">
            Welcome, <span>{u.name.split(" ")[0]}</span>{" "}
            <FiSend
              size={20}
              style={{ display: "inline", verticalAlign: "middle" }}
            />
          </div>
          <div className="dash__welcome-meta">
            <span className="dash__welcome-tag dash__welcome-tag--cyan">
              <FiCheckCircle size={12} style={{ marginRight: 4 }} />
              Account Active
            </span>
            <span className="dash__welcome-tag">
              <FiUsers size={12} style={{ marginRight: 4 }} />
              {u.total_direct} Team Members
            </span>
          </div>
        </div>
        <div className="dash__welcome-right">
          <div className="dash__welcome-balance-lbl">Total Withdrawn</div>
          <div className="dash__welcome-balance">{fmt(u.total_withdraw)}</div>
        </div>
      </div>

      {/* ── Stats Row ── */}
      <div className="dash__stats">
        <div className="dash__stat dash__stat--cyan">
          <div className="dash__stat-top">
            <div className="dash__stat-icon dash__stat-icon--cyan">
              <FiTrendingUp size={18} />
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                width: "56px",
                height: "56px",
                borderRadius: "50%",
                background: "rgba(0,212,255,0.1)",
                border: "1px solid rgba(0,212,255,0.28)",
                padding: "4px",
                gap: "1px",
              }}
            >
              <span
                style={{
                  fontSize: "10px",
                  color: "rgba(0,212,255,0.5)",
                  fontWeight: 700,
                  lineHeight: 1,
                  letterSpacing: "0.04em",
                }}
              >
                2x
              </span>
              <div
                style={{
                  width: "28px",
                  height: "1px",
                  background: "rgba(0,212,255,0.25)",
                }}
              />
              <span
                style={{
                  fontSize: "8px",
                  color: "#00d4ff",
                  fontWeight: 800,
                  lineHeight: 1.3,
                  textAlign: "center",
                }}
              >
                {u.total_investment * 2 - u.total_withdraw}
              </span>
            </div>
          </div>
          <div className="dash__stat-val">{fmt(u.total_investment)}</div>
          <div className="dash__stat-lbl">Total Investment</div>
        </div>

        <div className="dash__stat dash__stat--green">
          <div className="dash__stat-top">
            <div className="dash__stat-icon dash__stat-icon--green">
              <FiDollarSign size={18} />
            </div>
          </div>
          <div className="dash__stat-val">{fmt(u.total_income)}</div>
          <div className="dash__stat-lbl">Total Income</div>
        </div>

        <div className="dash__stat dash__stat--purple">
          <div className="dash__stat-top">
            <div className="dash__stat-icon dash__stat-icon--purple">
              <FiBriefcase size={18} />
            </div>
          </div>
          <div className="dash__stat-val">{fmt(u.total_business)}</div>
          <div className="dash__stat-lbl">Total Business</div>
        </div>

        <div className="dash__stat dash__stat--amber">
          <div className="dash__stat-top">
            <div className="dash__stat-icon dash__stat-icon--amber">
              <FiUsers size={18} />
            </div>
          </div>
          <div className="dash__stat-val">{u.total_direct}</div>
          <div className="dash__stat-lbl">Direct Team Members</div>
        </div>
      </div>

      {/* ── Middle: Activity + Quick Actions ── */}
      <div className="dash__mid">
        {/* Recent Activity */}
        <div className="dash__card">
          <div className="dash__card-head">
            <div className="dash__card-title">
              <FiZap size={16} /> Recent Activity
            </div>
          </div>
          <div className="dash__activity">
           {activity.map(({ id, Icon, color, title, name, referral, level, amt, amtColor, time }) => (
  <div className="dash__activity-item" key={id}>
    <div className={`dash__activity-dot dash__activity-dot--${color}`}>
      <Icon size={16} />
    </div>
    <div className="dash__activity-info">
      <div className="dash__activity-title">{title}</div>
      <div className="dash__activity-sub">
        <span className="dash__activity-badge dash__activity-badge--name">
          Name: {name}
        </span>
        {referral && (
          <span className="dash__activity-badge dash__activity-badge--username">
            User Id: {referral}
          </span>
        )}
        {level != null && (
          <span className="dash__activity-badge dash__activity-badge--level">
            Level: {level}
          </span>
        )}
        {/* ✅ Time badge */}
        {time && (
          <span className="dash__activity-badge dash__activity-badge--time">
            <FiClock size={9} style={{ marginRight: 3 }} />
            {time}
          </span>
        )}
      </div>
    </div>
    <div className={`dash__activity-amt dash__activity-amt--${amtColor}`}>
      {amt}
    </div>
  </div>
))}
            {activity.length === 0 && (
              <div
                style={{
                  textAlign: "center",
                  color: "#aaa",
                  padding: "20px 0",
                }}
              >
                No activity yet.
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="dash__card">
          <div className="dash__card-head">
            <div className="dash__card-title">
              <FiRefreshCw size={16} /> Quick Actions
            </div>
          </div>
          <div className="dash__actions">
            {QUICK_ACTIONS.map(({ Icon, label, url }) => (
              <button
                className="dash__action-btn"
                onClick={() => router.push(url)}
                key={label}
              >
                <div className="dash__action-icon">
                  <Icon size={18} />
                </div>
                {label}
                <FiChevronRight size={14} className="dash__action-arrow" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Booster Status ── */}
      <div className="dash__card booster__section">
        <div className="dash__card-head">
          <div className="dash__card-title">
            <FiZap size={16} /> Booster Status
          </div>
          {boosterData && (
            <div className="booster__header-tags">
              {boosterData.days_passed != null && (
                <span className="booster__header-tag">
                  <FiClock size={11} /> Day {boosterData.days_passed}
                </span>
              )}
              <span className="booster__header-tag booster__header-tag--cyan">
                <FiUsers size={11} />{" "}
                {boosterData.total_direct ?? boosterData.total_active_directs}{" "}
                Directs
              </span>
              {boosterData.total_purchases != null && (
                <span className="booster__header-tag">
                  <FiBriefcase size={11} /> {boosterData.total_purchases}{" "}
                  Investment(s)
                </span>
              )}
              {boosterData.already_achieved && (
                <span className="booster__header-tag booster__header-tag--green">
                  <FiCheckCircle size={11} /> Achieved!
                </span>
              )}
              {boosterData.first_purchase && (
                <span className="booster__header-tag">
                  <FiCalendar size={11} /> Since {boosterData.first_purchase}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Loading skeleton */}
        {boosterLoading && (
          <div className="booster__grid">
            <div className="booster__skeleton" />
            <div className="booster__skeleton" />
          </div>
        )}

        {/* No package state */}
        {!boosterLoading && noPackage && (
          <div className="booster__empty">
            <div className="booster__empty-icon">
              <FiTarget size={30} />
            </div>
            <p className="booster__empty-title">No Active Investment Found</p>
            <p className="booster__empty-sub">
              Make an investment to unlock booster earnage
            </p>
            <button
              className="booster__empty-btn"
              onClick={() => router.push("/purchase")}
            >
              <FiPlusCircle size={14} /> Make Investment
            </button>
          </div>
        )}

        {/* CASE A: Old structure — top-level boosters[] */}
        {!boosterLoading &&
          boosterData &&
          Array.isArray(boosterData.boosters) &&
          boosterData.boosters.length > 0 && (
            <div className="booster__grid">
              {boosterData.boosters.map((b, i) => (
                <BoosterCard key={i} booster={b} index={i} />
              ))}
            </div>
          )}

        {/* CASE B: New structure — purchases[] groups */}
        {!boosterLoading &&
          boosterData &&
          Array.isArray(boosterData.purchases) &&
          boosterData.purchases.length > 0 && (
            <div className="booster__purchases">
              {boosterData.purchases.map((p, i) => (
                <PurchaseBoosterGroup
                  key={p.purchase_id ?? i}
                  purchase={p}
                  groupIndex={i}
                />
              ))}
            </div>
          )}
      </div>

      {/* ── Finance Overview ── */}
      <div className="dash__finance">
        <div className="dash__card-head">
          <div className="dash__card-title">
            <FiDollarSign size={16} /> Finance Overview
          </div>
        </div>
        <div className="dash__finance-grid">
          {[
            {
              Icon: FiRefreshCw,
              label: "ROI Income",
              key: "roi_income",
              color: "cyan",
            },
            {
              Icon: FiArrowUp,
              label: "Level Income",
              key: "level_income",
              color: "green",
            },
            {
              Icon: FiUsers,
              label: "Direct Income",
              key: "direct_income",
              color: "purple",
            },
            {
              Icon: FiAward,
              label: "EarnAge",
              key: "reward_income",
              color: "amber",
            },
            {
              Icon: FiBarChart2,
              label: "Total Income",
              key: "total_income",
              color: "green",
            },
            {
              Icon: FiCreditCard,
              label: "Total Withdraw",
              key: "total_withdraw",
              color: "cyan",
            },
          ].map(({ Icon, label, key, color }) => (
            <div
              className={`dash__finance-item dash__finance-item--${color}`}
              key={key}
            >
              <div className={`dash__finance-icon dash__finance-icon--${color}`}>
                <Icon size={18} />
              </div>
              <div className="dash__finance-val">{fmt(u?.[key])}</div>
              <div className="dash__finance-lbl">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}