"use client";

import { useState, useEffect, useMemo } from "react";
import {
  FiUsers, FiCheckCircle, FiGitBranch, FiSearch,
  FiLayers, FiChevronRight, FiArrowLeft, FiLoader,
  FiAlertCircle, FiDollarSign,
} from "react-icons/fi";
import "./team.css";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://voltrixa.demoarrayblocks.site/api";

function getAuthToken() {
  if (typeof window !== "undefined") {
    return localStorage.getItem("token") || sessionStorage.getItem("token") || "";
  }
  return "";
}

const fmt = (val) => {
  const n = parseFloat(val);
  if (isNaN(n) || n === 0) return "—";
  return "$" + n.toLocaleString("en-IN", { minimumFractionDigits: 4, maximumFractionDigits: 4 });
};

const LEVEL_COLORS = {
  1: { bg: "rgba(21,101,192,0.22)",  border: "rgba(0,212,255,0.35)",   text: "#00d4ff", bar: "linear-gradient(90deg,#1565c0,#00d4ff)" },
  2: { bg: "rgba(94,53,177,0.22)",   border: "rgba(179,157,219,0.35)", text: "#b39ddb", bar: "linear-gradient(90deg,#5e35b1,#b39ddb)" },
  3: { bg: "rgba(0,178,72,0.18)",    border: "rgba(0,230,118,0.32)",   text: "#00e676", bar: "linear-gradient(90deg,#00b248,#00e676)" },
  4: { bg: "rgba(230,81,0,0.18)",    border: "rgba(255,167,38,0.32)",  text: "#ffa726", bar: "linear-gradient(90deg,#e65100,#ffa726)" },
  5: { bg: "rgba(173,20,87,0.18)",   border: "rgba(244,143,177,0.32)", text: "#f48fb1", bar: "linear-gradient(90deg,#ad1457,#f48fb1)" },
};

const ALL_LEVELS = [1, 2, 3, 4, 5];

export default function TeamPage() {
  const [levelData,   setLevelData]   = useState({});
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(null);
  const [activeLevel, setActiveLevel] = useState(null);
  const [search,      setSearch]      = useState("");

  /* ── fetch all level data once ── */
  useEffect(() => {
    const fetchTeam = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${API_BASE}/team-levels`, {
          headers: {
            Authorization: `Bearer ${getAuthToken()}`,
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        });
        if (!res.ok) throw new Error(`Server error: ${res.status}`);
        const json = await res.json();
        if (json.success && json.data) {
          console.log("Level 1 first member:", JSON.stringify(json.data[1]?.[0], null, 2));
  setLevelData(json.data);
        } else {
          throw new Error(json.message || "Invalid response");
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchTeam();
  }, []);

  /* ── click handler ── */
  const handleLevelTeams = (level) => {
    setSearch("");
    setActiveLevel(level);
  };

  /* ── derived stats ── */
  const totalMembers    = ALL_LEVELS.reduce((s, l) => s + (levelData[l]?.length || 0), 0);
  const directMembers   = levelData[1]?.length || 0;
  const totalInvestment = ALL_LEVELS.reduce((s, l) =>
    s + (levelData[l] || []).reduce((a, m) => a + parseFloat(m.investment || 0), 0), 0);
  const activeLevels    = ALL_LEVELS.filter(l => (levelData[l]?.length || 0) > 0).length;
  const maxLevelCount   = Math.max(...ALL_LEVELS.map(l => levelData[l]?.length || 0), 1);

  /* ── filtered members for drill-down ── */
  const filteredMembers = useMemo(() => {
    if (activeLevel === null) return [];
    const q = search.toLowerCase();
    return (levelData[activeLevel] || []).filter(m =>
      m.name?.toLowerCase().includes(q) ||
      m.email?.toLowerCase().includes(q) ||
      m.referral_code?.toLowerCase().includes(q) ||
      String(m.id).includes(q)
    );
  }, [activeLevel, levelData, search]);

  /* ══════════════════════════════════════════
     SINGLE RETURN
  ══════════════════════════════════════════ */
  return (
    <div className="team">

      {/* ── DRILL-DOWN VIEW (level selected) ── */}
      {activeLevel !== null ? (
        <div className="team__level-panel">

          {/* header */}
          <div className="team__level-panel-header">
            <button className="team__back-btn" onClick={() => setActiveLevel(null)}>
              <FiArrowLeft size={16} /> Back
            </button>
            <div className="team__level-panel-title">
              <div
                className="team__level-num"
                style={{
                  background: LEVEL_COLORS[activeLevel].bg,
                  border: `1px solid ${LEVEL_COLORS[activeLevel].border}`,
                  color: LEVEL_COLORS[activeLevel].text,
                  width: 38, height: 38, fontSize: 15,
                }}
              >
                L{activeLevel}
              </div>
              <div>
                <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: 16, color: "#fff" }}>
                  Level {activeLevel} Members
                </div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)" }}>
                  {levelData[activeLevel]?.length || 0} member{(levelData[activeLevel]?.length || 0) !== 1 ? "s" : ""}
                </div>
              </div>
            </div>
          </div>

          {/* search */}
          <div className="team__search-wrap" style={{ maxWidth: "100%", marginBottom: 20 }}>
            <span className="team__search-icon"><FiSearch size={15} /></span>
            <input
              className="team__search"
              placeholder="Search by name, email or ID…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {/* member grid or empty */}
          {filteredMembers.length === 0 ? (
            <div className="team__empty">
              <div className="team__empty-icon"><FiSearch size={36} /></div>
              <div className="team__empty-title">No members found</div>
              <div className="team__empty-sub">Try a different search term</div>
            </div>
          ) : (
            <div className="team__grid">
              {filteredMembers.map(member => (
                <div
                  className="team__member-card"
                  key={member.id}
                  style={{ "--member-color": "#00d4ff" }}
                >
                  <div className="team__member-top">
                    <div
                      className="team__member-avatar"
                      style={{ background: `hsl(${(member.id * 47) % 360}, 55%, 40%)` }}
                    >
                      {member.name?.slice(0, 2).toUpperCase() || "??"}
                    </div>
                    <span className={`team__member-status team__member-status--${member.investment > 0 ? "active" : "inactive"}`}>
                      <span className="team__member-status-dot" />
                      {member.investment > 0 ? "Invested" : "Pending"}
                    </span>
                  </div>

                  <div className="team__member-name">{member.name}</div>
                  <div className="team__member-handle">
                    <span>{member.email}</span>
                     {/* <span>{member.referral_code}</span> */}
                      
                    <span className="team__member-id-badge"> {member.referral_code}</span>
                  </div>

                  <div className="team__member-divider" />

                  <div className="team__member-stats">
                    <div className="team__member-stat">
                      <div className="team__member-stat-val">{fmt(member.investment)}</div>
                      <div className="team__member-stat-lbl">Investment</div>
                    </div>
                    <div className="team__member-stat">
                      <div className="team__member-stat-val">{member.total_team ?? 0}</div>
                      <div className="team__member-stat-lbl">Team Size</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      ) : (
        /* ── OVERVIEW (no level selected) ── */
        <>

          {/* Banner */}
          <div className="team__banner">
            <div className="team__banner-orb" />
            <div className="team__banner-left">
              <div className="team__banner-label">Network Overview</div>
              <div className="team__banner-title">Your <span>Team</span></div>
              <div className="team__banner-tags">
                <span className="team__banner-tag team__banner-tag--glass">
                  <FiGitBranch size={12} style={{ marginRight: 4 }} /> 5 Levels Deep
                </span>
                <span className="team__banner-tag team__banner-tag--cyan">
                  <FiUsers size={12} style={{ marginRight: 4 }} />
                  {loading ? "..." : `${totalMembers} Members`}
                </span>
                <span className="team__banner-tag team__banner-tag--green">
                  <FiCheckCircle size={12} style={{ marginRight: 4 }} />
                  {loading ? "..." : `${directMembers} Direct`}
                </span>
              </div>
            </div>
            <div className="team__banner-right">
              <div className="team__banner-stat">
                <div className="team__banner-stat-val">{loading ? "—" : totalMembers}</div>
                <div className="team__banner-stat-lbl">Total Team</div>
              </div>
              <div className="team__banner-stat">
                <div className="team__banner-stat-val">{loading ? "—" : directMembers}</div>
                <div className="team__banner-stat-lbl">Direct</div>
              </div>
              <div className="team__banner-stat">
                <div className="team__banner-stat-val">{loading ? "—" : activeLevels}</div>
                <div className="team__banner-stat-lbl">Active Lvls</div>
              </div>
            </div>
          </div>

          {/* Stats Row */}
          <div className="team__stats">
            <div className="team__stat-card team__stat-card--cyan">
              <div className="team__stat-top">
                <div className="team__stat-icon team__stat-icon--cyan"><FiUsers size={18} /></div>
              </div>
              <div className="team__stat-val">{loading ? "—" : totalMembers}</div>
              <div className="team__stat-lbl">Total Members</div>
            </div>
            <div className="team__stat-card team__stat-card--green">
              <div className="team__stat-top">
                <div className="team__stat-icon team__stat-icon--green"><FiCheckCircle size={18} /></div>
              </div>
              <div className="team__stat-val">{loading ? "—" : directMembers}</div>
              <div className="team__stat-lbl">Direct Referrals</div>
            </div>
            <div className="team__stat-card team__stat-card--purple">
              <div className="team__stat-top">
                <div className="team__stat-icon team__stat-icon--purple"><FiDollarSign size={18} /></div>
              </div>
              <div className="team__stat-val">{loading ? "—" : fmt(totalInvestment)}</div>
              <div className="team__stat-lbl">Total Investment</div>
            </div>
            <div className="team__stat-card team__stat-card--amber">
              <div className="team__stat-top">
                <div className="team__stat-icon team__stat-icon--amber"><FiLayers size={18} /></div>
              </div>
              <div className="team__stat-val">5</div>
              <div className="team__stat-lbl">Network Levels</div>
            </div>
          </div>

          {/* Level Tree */}
          <div className="team__tree-section">
            <div className="team__section-head">
              <div className="team__section-title">
                <FiGitBranch size={16} /> Level Tree
              </div>
              <span style={{ fontSize: 11, color: "rgba(255,255,255,0.35)" }}>
                Click a level to view members
              </span>
            </div>

            {loading && (
              <div className="team__empty" style={{ padding: "40px 20px" }}>
                <div style={{ animation: "spin 1s linear infinite", display: "inline-block" }}>
                  <FiLoader size={32} color="#00d4ff" />
                </div>
                <div className="team__empty-title" style={{ fontSize: 15 }}>Loading team data…</div>
              </div>
            )}

            {error && (
              <div className="team__empty" style={{ padding: "40px 20px" }}>
                <FiAlertCircle size={32} color="#ff5252" />
                <div className="team__empty-title" style={{ color: "#ff5252" }}>Failed to load</div>
                <div className="team__empty-sub">{error}</div>
              </div>
            )}

            {!loading && !error && (
              <div className="team__level-rows">
                {ALL_LEVELS.map(level => {
                  const c          = LEVEL_COLORS[level];
                  const members    = levelData[level] || [];
                  const count      = members.length;
                  const pct        = Math.round((count / maxLevelCount) * 100);
                  const levelInvst = members.reduce((s, m) => s + parseFloat(m.investment || 0), 0);

                  return (
                    <div
                      key={level}
                      className="team__level-row team__level-row--clickable"
                      onClick={() => handleLevelTeams(level)}
                    >
                      <div
                        className="team__level-num"
                        style={{ background: c.bg, border: `1px solid ${c.border}`, color: c.text }}
                      >
                        {level}
                      </div>
                      <div className="team__level-info">
                        <div className="team__level-label">Level {level}{level === 1 ? " — Direct" : ""}</div>
                        <div className="team__level-sub">{count} member{count !== 1 ? "s" : ""}</div>
                      </div>
                      <div className="team__level-bar-wrap">
                        <div className="team__level-bar-bg">
                          <div
                            className="team__level-bar-fill"
                            style={{ width: `${pct}%`, background: c.bar }}
                          />
                        </div>
                      </div>
                      <div className="team__level-count" style={{ color: c.text }}>{count}</div>
                      <div className="team__level-income">
                        {levelInvst > 0
                          ? fmt(levelInvst)
                          : <span style={{ color: "rgba(255,255,255,0.25)" }}>—</span>
                        }
                      </div>
                      <div style={{ color: "rgba(255,255,255,0.25)", flexShrink: 0 }}>
                        <FiChevronRight size={16} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </>
      )}

    </div>
  );
}