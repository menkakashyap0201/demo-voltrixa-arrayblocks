"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import "./home.css";

export default function PayChainHome() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openSolution, setOpenSolution] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);

    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("pc-visible"); observer.unobserve(e.target); }
      }),
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    document.querySelectorAll(".pc-reveal").forEach((el) => observer.observe(el));

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const brands = ["Jacfic", "eworld", "ZenGo", "LEDGER", "bitpay", "Sorare", "EXODUS", "BEAM"];

  const solutions = [
    { icon: "🏗️", title: "Developers & Builders", desc: "Build and scale blockchain applications faster with powerful APIs, SDKs, and full documentation.", cta: "Start Building →" },
    { icon: "🏛️", title: "Financial Institutions", desc: "Upgrade your financial infrastructure with secure, compliant, and scalable blockchain solutions.", cta: "Explore Infrastructure →" },
    { icon: "🏗️", title: "Developers & Builders", desc: "Build and scale blockchain applications faster with powerful APIs, SDKs, and full documentation.", cta: "Start Building →" },
    { icon: "💳", title: "Fintech & Wallets", desc: "Create modern financial products with seamless payment and asset integration.", cta: "View Solutions →" },
  ];

  const whyFeatures = [
    { icon: "⚡", label: "Rapid Transfers" },
    { icon: "🌐", label: "Elastic Systems" },
    { icon: "💸", label: "Ultra-Low Fees" },
    { icon: "🔓", label: "Universal Access" },
  ];

  const navItems = [
    { label: "Home", href: "#" },
    { label: "Solutions", href: "#solutions", dropdown: true },
    { label: "Developers", href: "#developers" },
    { label: "Company", href: "#company" },
    { label: "Resources", href: "#resources" },
  ];

  return (
    <div className="pc-page">
      {/* BG Effects */}
      <div className="pc-grid-bg" />
      <div className="pc-orb pc-orb1" />
      <div className="pc-orb pc-orb2" />
      <div className="pc-orb pc-orb3" />

      {/* ── NAVBAR ── */}
      <nav className={`pc-nav ${scrolled ? "pc-nav-scrolled" : ""}`}>
        <div className="pc-nav-inner">
          <a href="#" className="pc-logo">
            <div className="pc-logo-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="#f5b042" strokeWidth="1.5" strokeLinejoin="round"/>
                <path d="M2 17l10 5 10-5" stroke="#f5b042" strokeWidth="1.5" strokeLinejoin="round"/>
                <path d="M2 12l10 5 10-5" stroke="#f5b042" strokeWidth="1.5" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="pc-logo-text">PayChain</span>
          </a>

          <ul className={`pc-nav-links ${menuOpen ? "pc-open" : ""}`}>
            {navItems.map((item, i) => (
              <li key={i} className={item.dropdown ? "pc-has-dropdown" : ""}>
                <a href={item.href} onClick={() => item.dropdown && setOpenSolution(!openSolution)}>
                  {item.label}
                  {item.dropdown && <span className="pc-chevron">▾</span>}
                </a>
              </li>
            ))}
            <li className="pc-mobile-ctas">
              <a href="#" className="pc-btn-ghost-sm">Sign up</a>
              <a href="#" className="pc-btn-gold-sm">Log in</a>
            </li>
          </ul>

          <div className="pc-nav-ctas">
            <a href="#" className="pc-btn-ghost-sm">Sign up</a>
            <a href="#" className="pc-btn-gold-sm">Log in</a>
          </div>

          <button className={`pc-burger ${menuOpen ? "pc-open" : ""}`} onClick={() => setMenuOpen(!menuOpen)}>
            <span /><span /><span />
          </button>
        </div>
      </nav>

      {/* Mobile overlay */}
      {menuOpen && <div className="pc-overlay" onClick={() => setMenuOpen(false)} />}

      {/* ── HERO ── */}
      <section className="pc-hero">
        <div className="pc-hero-content">
          <div className="pc-hero-text pc-reveal">
            <h1 className="pc-hero-h1">
              Redefining how the world moves<br />
              <span className="pc-hero-accent">money with blockchain</span>
            </h1>
            <p className="pc-hero-sub">
              PayChain enables fast, secure, and low-cost transactions for businesses,<br className="pc-br-hide" />
              developers, and financial institutions worldwide.
            </p>
            <a href="#" className="pc-btn-cta">Get Started</a>
          </div>

          {/* Stacked cards */}
          <div className="pc-cards-wrap pc-reveal">
            <div className="pc-card pc-card-1">
              <div className="pc-card-inner" style={{ background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 40%, #0f3460 100%)" }}>
                <div className="pc-card-chip" />
                <div className="pc-card-brand">PayChain</div>
                <div className="pc-card-number">4000  1234  5678</div>
                <div className="pc-card-bottom">
                  <span className="pc-card-name">BLOCKCHAIN CARD</span>
                  <span className="pc-card-logo">PC</span>
                </div>
                <div className="pc-card-shine" />
              </div>
            </div>
            <div className="pc-card pc-card-2">
              <div className="pc-card-inner" style={{ background: "linear-gradient(135deg, #2d1b69 0%, #7c3aed 50%, #db2777 100%)" }}>
                <div className="pc-card-chip" />
                <div className="pc-card-brand">PayChain</div>
                <div className="pc-card-number">4000  1234  5678</div>
                <div className="pc-card-bottom">
                  <span className="pc-card-name">PREMIUM CARD</span>
                  <span className="pc-card-logo">PC</span>
                </div>
                <div className="pc-card-shine" />
              </div>
            </div>
            <div className="pc-card pc-card-3">
              <div className="pc-card-inner" style={{ background: "linear-gradient(135deg, #064e3b 0%, #065f46 40%, #0d9488 100%)" }}>
                <div className="pc-card-chip" />
                <div className="pc-card-brand">PayChain</div>
                <div className="pc-card-number">4000  1234  5678</div>
                <div className="pc-card-bottom">
                  <span className="pc-card-name">CRYPTO CARD</span>
                  <span className="pc-card-logo">PC</span>
                </div>
                <div className="pc-card-shine" />
              </div>
            </div>
            <div className="pc-card pc-card-4">
              <div className="pc-card-inner" style={{ background: "linear-gradient(135deg, #1f2937 0%, #111827 100%)" }}>
                <div className="pc-card-chip" />
                <div className="pc-card-brand">PayChain</div>
                <div className="pc-card-number">4000  1234  5678</div>
                <div className="pc-card-bottom">
                  <span className="pc-card-name">STANDARD CARD</span>
                  <span className="pc-card-logo">PC</span>
                </div>
                <div className="pc-card-shine" />
              </div>
            </div>
          </div>
        </div>

        {/* Brands ticker */}
        <div className="pc-brands-section">
          <p className="pc-brands-label">Trusted by leading global innovators worldwide</p>
          <div className="pc-brands-ticker">
            <div className="pc-brands-track">
              {[...brands, ...brands].map((b, i) => (
                <span key={i} className="pc-brand-item">{b}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── BUILT FOR ── */}
      <section id="solutions" className="pc-built-section">
        <div className="pc-section-inner">
          <div className="pc-built-header pc-reveal">
            <h2 className="pc-section-h2">Built for financial ecosystems</h2>
            <p className="pc-section-sub">
              Built for financial ecosystems, PayChain enables seamless integration, secure<br />
              transactions, and scalable solutions for modern global finance.
            </p>
          </div>

          <div className="pc-solutions-grid">
            {/* Center logo */}
            <div className="pc-solutions-center">
              <div className="pc-center-logo">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="#f5b042" strokeWidth="1.5" strokeLinejoin="round" fill="rgba(245,176,66,0.08)"/>
                  <path d="M2 17l10 5 10-5" stroke="#f5b042" strokeWidth="1.5" strokeLinejoin="round"/>
                  <path d="M2 12l10 5 10-5" stroke="#f5b042" strokeWidth="1.5" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="pc-center-lines">
                <div className="pc-cline pc-cline-tl" />
                <div className="pc-cline pc-cline-tr" />
                <div className="pc-cline pc-cline-bl" />
                <div className="pc-cline pc-cline-br" />
              </div>
            </div>

            {solutions.map((s, i) => (
              <div key={i} className="pc-sol-card pc-reveal" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="pc-sol-icon">{s.icon}</div>
                <h3 className="pc-sol-title">{s.title}</h3>
                <p className="pc-sol-desc">{s.desc}</p>
                <a href="#" className="pc-sol-cta">{s.cta}</a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHY PAYCHAIN ── */}
      <section className="pc-why-section">
        <div className="pc-section-inner">
          <div className="pc-why-header pc-reveal">
            <h2 className="pc-section-h2">Why choose PayChain</h2>
            <p className="pc-section-sub">
              Choose PayChain for fast, secure, transparent payments with scalable<br />
              blockchain infrastructure designed for global financial innovation and growth.
            </p>
          </div>

          <div className="pc-why-layout">
            {/* Left features */}
            <div className="pc-why-left pc-reveal">
              <div className="pc-why-feat">
                <div className="pc-why-feat-icon">⚡</div>
                <div>
                  <div className="pc-why-feat-title">Rapid Transfers</div>
                  <div className="pc-why-feat-desc">Near-instant settlement across global networks</div>
                </div>
              </div>
              <div className="pc-why-feat">
                <div className="pc-why-feat-icon">💸</div>
                <div>
                  <div className="pc-why-feat-title">Ultra-Low Fees</div>
                  <div className="pc-why-feat-desc">Fractions of a cent per transaction at scale</div>
                </div>
              </div>
            </div>

            {/* Center logo */}
            <div className="pc-why-center pc-reveal">
              <div className="pc-why-logo-ring pc-ring1" />
              <div className="pc-why-logo-ring pc-ring2" />
              <div className="pc-why-logo-core">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="#f5b042" strokeWidth="1.2" strokeLinejoin="round" fill="rgba(245,176,66,0.1)"/>
                  <path d="M2 17l10 5 10-5" stroke="#f5b042" strokeWidth="1.2" strokeLinejoin="round"/>
                  <path d="M2 12l10 5 10-5" stroke="#f5b042" strokeWidth="1.2" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>

            {/* Right features */}
            <div className="pc-why-right pc-reveal">
              <div className="pc-why-feat pc-feat-right">
                <div>
                  <div className="pc-why-feat-title">Elastic Systems</div>
                  <div className="pc-why-feat-desc">Auto-scales to handle millions of transactions</div>
                </div>
                <div className="pc-why-feat-icon">🌐</div>
              </div>
              <div className="pc-why-feat pc-feat-right">
                <div>
                  <div className="pc-why-feat-title">Universal Access</div>
                  <div className="pc-why-feat-desc">Available to anyone, anywhere, on any device</div>
                </div>
                <div className="pc-why-feat-icon">🔓</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="pc-stats-section">
        <div className="pc-section-inner">
          <div className="pc-stats-grid">
            {[
              { num: "$2.4B+", lbl: "Transaction Volume" },
              { num: "190+", lbl: "Countries Supported" },
              { num: "99.98%", lbl: "Uptime Guarantee" },
              { num: "0.3s", lbl: "Average Settlement" },
            ].map((s, i) => (
              <div key={i} className="pc-stat-card pc-reveal">
                <div className="pc-stat-num">{s.num}</div>
                <div className="pc-stat-lbl">{s.lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── DEVELOPERS ── */}
      <section id="developers" className="pc-dev-section">
        <div className="pc-section-inner">
          <div className="pc-dev-layout">
            <div className="pc-dev-left pc-reveal">
              <span className="pc-dev-tag">For Developers</span>
              <h2 className="pc-section-h2" style={{ textAlign: "left" }}>
                Build the future of<br /><em className="pc-gold">finance, faster.</em>
              </h2>
              <p className="pc-section-sub" style={{ textAlign: "left", margin: "0 0 32px" }}>
                Access powerful REST APIs, WebSocket feeds, and SDKs for every major language. Go from zero to mainnet in hours.
              </p>
              <div className="pc-dev-checks">
                {["REST & GraphQL APIs","WebSocket real-time feeds","SDKs: JS, Python, Rust, Go","Sandbox environment","99.98% uptime SLA"].map((t, i) => (
                  <div key={i} className="pc-dev-check">
                    <span className="pc-check-mark">✓</span>
                    <span>{t}</span>
                  </div>
                ))}
              </div>
              <a href="#" className="pc-btn-cta" style={{ marginTop: "32px", display: "inline-block" }}>Start Building →</a>
            </div>

            <div className="pc-dev-right pc-reveal">
              <div className="pc-code-window">
                <div className="pc-code-bar">
                  <span className="pc-dot pc-red" /><span className="pc-dot pc-yellow" /><span className="pc-dot pc-green" />
                  <span className="pc-code-title">paychain.js</span>
                </div>
                <pre className="pc-code-body">{`import PayChain from '@paychain/sdk';

const client = new PayChain({
  apiKey: process.env.PC_API_KEY,
  network: 'mainnet'
});

// Send a transaction
const tx = await client.transfer({
  to: '0xRecipient...',
  amount: 100.00,
  currency: 'USDC',
  memo: 'Payment for services'
});

console.log('TX Hash:', tx.hash);
// ✓ Settled in 0.3s · Fee: $0.001`}</pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECURITY ── */}
      <section className="pc-security-section">
        <div className="pc-section-inner">
          <div className="pc-security-layout">
            <div className="pc-security-cards pc-reveal">
              {[
                { icon: "🔐", title: "256-bit Encryption", desc: "Military-grade AES encryption on every transaction and data point." },
                { icon: "🛡️", title: "Multi-Sig Protection", desc: "Require multiple approvals for high-value transfers." },
                { icon: "🔍", title: "On-chain Audits", desc: "Every transaction permanently recorded and publicly verifiable." },
                { icon: "⚙️", title: "Compliance Ready", desc: "KYC/AML modules built-in for regulated industries." },
              ].map((c, i) => (
                <div key={i} className="pc-sec-card">
                  <span className="pc-sec-icon">{c.icon}</span>
                  <div className="pc-sec-title">{c.title}</div>
                  <div className="pc-sec-desc">{c.desc}</div>
                </div>
              ))}
            </div>

            <div className="pc-security-text pc-reveal">
              <span className="pc-dev-tag">Security First</span>
              <h2 className="pc-section-h2" style={{ textAlign: "left" }}>
                Enterprise-grade<br /><em className="pc-gold">security, always.</em>
              </h2>
              <p className="pc-section-sub" style={{ textAlign: "left", margin: "0 0 32px" }}>
                PayChain is built with security at its foundation — from encryption and multi-sig to full on-chain audit trails.
              </p>
              <a href="#" className="pc-btn-outline-gold">Explore Security →</a>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="pc-cta-section">
        <div className="pc-section-inner">
          <div className="pc-cta-card pc-reveal">
            <div className="pc-cta-glow" />
            <h2 className="pc-cta-h2">Ready to build on PayChain?</h2>
            <p className="pc-cta-sub">Join thousands of developers and institutions already building the future of global payments.</p>
            <div className="pc-cta-btns">
              <a href="#" className="pc-btn-cta">Get Started Free</a>
              <a href="#" className="pc-btn-outline-gold">Talk to Sales</a>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="pc-footer">
        <div className="pc-section-inner">
          <div className="pc-footer-top">
            <div className="pc-footer-brand">
              <a href="#" className="pc-logo">
                <div className="pc-logo-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="#f5b042" strokeWidth="1.5" strokeLinejoin="round"/>
                    <path d="M2 17l10 5 10-5" stroke="#f5b042" strokeWidth="1.5" strokeLinejoin="round"/>
                    <path d="M2 12l10 5 10-5" stroke="#f5b042" strokeWidth="1.5" strokeLinejoin="round"/>
                  </svg>
                </div>
                <span className="pc-logo-text">PayChain</span>
              </a>
              <p className="pc-footer-tagline">Redefining how the world moves money with blockchain.</p>
            </div>

            {[
              { heading: "Solutions", links: ["Developers", "Financial Institutions", "Fintech & Wallets", "Enterprise"] },
              { heading: "Resources", links: ["Documentation", "API Reference", "GitHub", "Status"] },
              { heading: "Company", links: ["About", "Blog", "Careers", "Contact"] },
            ].map((col, i) => (
              <div key={i} className="pc-footer-col">
                <h4 className="pc-footer-heading">{col.heading}</h4>
                {col.links.map((l, j) => <a key={j} href="#" className="pc-footer-link">{l}</a>)}
              </div>
            ))}
          </div>

          <div className="pc-footer-bottom">
            <span>© 2026 PayChain Inc. All rights reserved.</span>
            <div className="pc-footer-legal">
              <a href="#">Privacy Policy</a>
              <a href="#">Terms of Service</a>
              <a href="#">Cookie Settings</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}