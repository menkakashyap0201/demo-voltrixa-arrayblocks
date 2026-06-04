"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Footer from "./components/Footer";
import Link from "next/link";
import Image from "next/image";

export default function Home() {
  const router = useRouter();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            observer.unobserve(e.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

    const handleScroll = () => {
      const nav = document.querySelector(".navbar") as HTMLElement;
      if (nav) {
        const scrolled = window.scrollY > 30;
        nav.style.padding = scrolled ? "12px 24px" : "18px 32px";
        nav.style.background = scrolled ? "rgba(5, 11, 26, 0.98)" : "rgba(5, 11, 26, 0.85)";
        nav.style.backdropFilter = scrolled ? "blur(20px)" : "blur(16px)";
      }
    };
    window.addEventListener("scroll", handleScroll);

    const handleResize = () => {
      if (window.innerWidth > 768 && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, [mobileMenuOpen]);

  const toggleFAQ = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const roiLevels = [
    { amount: 100, roi: "0.5%", earnings: "$0.50", color: "#00d4ff" },
    { amount: 500, roi: "0.6%", earnings: "$3.00", color: "#42a5f5" },
    { amount: 1000, roi: "0.75%", earnings: "$7.50", color: "#7c6aff" },
    { amount: 5000, roi: "1%", earnings: "$50.00", color: "#f5b042" },
  ];

  const commissionLevels = [
    { level: 1, percentage: "25%", desc: "Direct referral commission", icon: "👑", color: "#FFD700" },
    { level: 2, percentage: "10%", desc: "2nd level team commission", icon: "⭐", color: "#C0C0C0" },
    { level: 3, percentage: "5%", desc: "3rd level team commission", icon: "💎", color: "#CD7F32" },
    { level: 4, percentage: "5%", desc: "4th level team commission", icon: "🔷", color: "#42a5f5" },
    { level: 5, percentage: "5%", desc: "5th level team commission", icon: "🔶", color: "#f5b042" },
  ];

  const targetearnage = [
    { target: 5000, earnage: 50, tag: "Starter", color: "#42a5f5" },
    { target: 15000, earnage: 100, tag: "Bronze", color: "#CD7F32" },
    { target: 40000, earnage: 200, tag: "Silver", color: "#C0C0C0" },
    { target: 90000, earnage: 500, tag: "Gold", color: "#FFD700" },
    { target: 190000, earnage: 1000, tag: "Platinum", color: "#00d4ff" },
    { target: 690000, earnage: 5000, tag: "Diamond", color: "#7c6aff" },
    { target: 1000000, earnage: 10000, tag: "Legend", color: "#f5b042" },
  ];

  const features = [
    { icon: "🌡️", name: "AI Climate Control", desc: "Self-learning thermostat that cuts energy bills by 32%" },
    { icon: "💡", name: "Smart Lighting", desc: "Adaptive scenes that follow your daily rhythm" },
    { icon: "🔒", name: "Quantum Security", desc: "Military-grade encryption & real-time threat detection" },
    { icon: "💰", name: "Wealth Dashboard", desc: "Track commissions, levels, and monthly payouts" },
  ];

  const testimonials = [
    { text: "I invested $1000 and within 3 months I was earning $450/week from commissions + ROI.", name: "Rajesh Mehta", role: "Team Leader", stars: 5 },
    { text: "The weekly EarnEge changed my life. Now earning $520 every Friday just from my team's activity.", name: "Amara", role: "Homeowner", stars: 5 },
    { text: "ROI on my $5000 investment gives steady returns while the smart home tech saves me money.", name: "Jordan", role: "Investor", stars: 5 },
    { text: "5% direct income + level commissions — finally a transparent plan that pays what it promises.", name: "Avery", role: "Full-time Earner", stars: 5 },
  ];

  const faqs = [
    { q: "How does the weekly EarnEge work?", a: "Weekly EarnEge is calculated based on your active team volume and rank. Paid every Friday via direct bank transfer or crypto. Minimum EarnEge starts at $150/week for Bronze rank." },
    { q: "What is 'Direct Income 5%'?", a: "Any personal sale you make (smart home kit, subscription, device) gives you an instant 5% commission on top of level bonuses. No caps, unlimited." },
    { q: "How many levels can I earn from?", a: "You earn from 5 levels deep: 25% (level 1), 10% (level 2), 5% (levels 3,4,5). All based on your team's purchase volume." },
    { q: "Is there ROI on the initial investment?", a: "Yes. Based on your package ($100 to $5000), you receive weekly ROI between 0.5% to 1% every week. ROI is credited separately from commissions." },
    { q: "When are payouts sent?", a: "Weekly EarnEge on Friday, ROI every Tuesday, and direct/level commissions are real-time. All earnings appear in your dashboard." },
    { q: "Do I need technical skills?", a: "None! The smart home is plug-and-play; the earning dashboard is automated. Just share your referral link." },
  ];

  return (
    <div className="page">
      {/* Background Elements */}
      <div className="ambient" />
      <div className="gradientLine" />

      {/* Mobile Menu Overlay */}
      <div className={`mobileOverlay ${mobileMenuOpen ? "active" : ""}`} onClick={closeMobileMenu} />

      {/* NAVBAR */}
      <nav className="navbar">
        <a href="#" className="logo">
          <div className="logoIcon"> 
            <Link href="/" className="logoWrap">
            <div className="logoIcon">
              <Image src="/voltrixa/logo.png" width={40} height={40} alt="arrayblocks logo" />
            </div>
          </Link></div>
          {/* <span className="logoText"><span>ArrayBlocks</span></span> */}
        </a>

        <ul className={`navLinks ${mobileMenuOpen ? "active" : ""}`}>
          <li><a href="#hero" onClick={closeMobileMenu}>Home</a></li>
          <li><a href="#features" onClick={closeMobileMenu}>Features</a></li>
          <li><a href="#earn" onClick={closeMobileMenu}>Earn</a></li>
          <li><a href="#commission" onClick={closeMobileMenu}>Commission</a></li>
          <li><a href="#testimonials" onClick={closeMobileMenu}>Reviews</a></li>
          <li><a href="#faq" onClick={closeMobileMenu}>FAQ</a></li>
          <li><button className="mobileCta" onClick={() => router.push('/register')}>Get Started →</button></li>
        </ul>

        <div className="navCta">
          <button className="btnGhost" onClick={() => router.push('/login')}>Login</button>
          <button className="btnPrimary" onClick={() => router.push('/register')}>Get Started →</button>
        </div>

        <button className={`menuBtn ${mobileMenuOpen ? "active" : ""}`} onClick={toggleMobileMenu}>
          <span></span><span></span><span></span>
        </button>
      </nav>

      {/* HERO SECTION */}
      <section id="hero" className="hero">
        <div className="heroContainer">
          <div className="heroLeft">
            <div className="badge">
              <span className="badgeDot" />
              <span className="badgeText">🔥 LIMITED OFFER: EARN WHILE YOU SAVE</span>
            </div>
            <h1 className="heroTitle">
              Smart Home,<br />
              <span className="gradientText">Smarter Earnings</span>
            </h1>
            <p className="heroDesc">
              Control your home with AI automation AND build passive income.
              Earn weekly salaries, 5% direct income, and multi-level earnage — all from one platform.
            </p>
            <div className="heroCta">
              <a href="/voltrixa/register" className="btnCta">Start Earning Today →</a>
              <a href="/voltrixa/login" className="btnOutline">Login</a>
            </div>
            <div className="heroStats">
              <div className="stat"><div className="statNum">5<span>+</span></div><div className="statLbl">Commission Levels</div></div>
              <div className="stat"><div className="statNum">Weekly</div><div className="statLbl">EarnEge Payouts</div></div>
              <div className="stat"><div className="statNum">5%</div><div className="statLbl">Direct Income</div></div>
            </div>
          </div>

          <div className="heroRight">
            <div className="heroCard">
              <div className="heroImageFrame">
                <img src="hero-right-image.png" alt="Smart Home Automation" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="divider" />

      {/* EARNING PLAN SECTION */}
      <section id="earn" className="earnSection">
        <div className="sectionHeader reveal">
          <span className="badge2">💰 Wealth Blueprint</span>
          <h2>Your <span className="gradientText">Income Streams</span></h2>
          <p>Three powerful ways to earn — ROI, commissions, and weekly EarnEge</p>
        </div>

        <div className="earnGrid">
          {/* ROI Card */}
          <div className="earnCard roiCard reveal">
            <div className="cardHeader">
              <span className="cardIcon">📈</span>
              <h3>ROI on Investment</h3>
              <span className="cardBadge">Daily Payouts</span>
            </div>
            <div className="roiTable">
              {roiLevels.map((item, idx) => (
                <div key={idx} className="roiRow">
                  <span className="roiAmount">${item.amount}</span>
                  <span className="roiPercent" style={{ color: item.color }}>{item.roi}</span>
                  <span className="roiEarnings">{item.earnings}<span>/Daily</span></span>
                </div>
              ))}
            </div>
            <div className="cardFooter">💰 Recurring every Friday</div>
          </div>

          {/* Direct Income + EarnEge Card */}
          <div className="earnCard directCard reveal">
            <div className="cardHeader">
              <span className="cardIcon">💵</span>
              <h3>Direct Income & EarnEge</h3>
              <span className="cardBadge">Weekly</span>
            </div>
            <div className="statsCircle">
              <div className="circleStat">
                <span className="circlePercent">5%</span>
                <span className="circleLabel">Direct Income</span>
              </div>
              <div className="circleStat">
                <span className="circleAmount">$150+</span>
                <span className="circleLabel">Weekly EarnEge</span>
              </div>
            </div>
            <div className="directFeatures">
              <div className="dfItem">✅ On every personal sale</div>
              <div className="dfItem">✅ No caps, unlimited</div>
              <div className="dfItem">✅ Paid every Friday</div>
            </div>
          </div>
        </div>

        
      </section>

      {/* DIVIDER */}
<div className="divider" />

{/* BOOSTER INCOME SECTION */}
<section id="booster" className="boosterSection">
  <div className="sectionHeader reveal">
    <span className="badge2">⚡ Referral Booster System</span>
    <h2>7 & 15 Days <span className="gradientText">Booster Income</span></h2>
    <p>Refer fast, earn more — unlock extra ROI by completing 2 direct referrals within your booster window</p>
  </div>

  <div className="boosterGrid">
    {/* 7 Days Card */}
    <div className="boosterCard boost7 reveal">
      <div className="boostCardTop">
        <div className="boostIconBox icon7">⚡</div>
        <div>
          <h3 className="boostTitle">7-Day Booster</h3>
          <span className="boostCond cond7">⏱ Complete within 7 days</span>
        </div>
      </div>

      <div className="boostHighlight bh7">
        <span className="boostEmoji">🚀</span>
        <div>
          <div className="boostLabel">EXTRA ROI BONUS</div>
          <div className="boostVal val7">+0.50% / Daily</div>
        </div>
      </div>

      <div className="boostTableWrap">
        <table className="boostTable">
          <thead>
            <tr>
              <th>Package</th>
              <th>Normal ROI</th>
              <th></th>
              <th>Booster ROI</th>
            </tr>
          </thead>
          <tbody>
            {[
              { pkg: "$100", normal: "0.50%", boosted: "1.00%" },
              { pkg: "$500", normal: "0.60%", boosted: "1.10%" },
              { pkg: "$1,000", normal: "0.75%", boosted: "1.25%" },
              { pkg: "$5,000", normal: "1.00%", boosted: "1.50%" },
            ].map((row, i) => (
              <tr key={i}>
                <td><span className="boostPkg">{row.pkg}</span></td>
                <td><span className="normalRoi">{row.normal}</span></td>
                <td><span className="arrow">→</span></td>
                <td><span className="boostedRoi r7">{row.boosted} <span className="pill p7">+0.5%</span></span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="reqRow">
        <span>✅</span>
        <span>Requirement: 2 Direct Referrals within 7 days</span>
      </div>
    </div>

    {/* 15 Days Card */}
    <div className="boosterCard boost15 reveal">
      <div className="boostCardTop">
        <div className="boostIconBox icon15">🎯</div>
        <div>
          <h3 className="boostTitle">15-Day Booster</h3>
          <span className="boostCond cond15">⏱ Complete within 15 days</span>
        </div>
      </div>

      <div className="boostHighlight bh15">
        <span className="boostEmoji">💎</span>
        <div>
          <div className="boostLabel">EXTRA ROI BONUS</div>
          <div className="boostVal val15">+0.25% / Daily</div>
        </div>
      </div>

      <div className="boostTableWrap">
        <table className="boostTable">
          <thead>
            <tr>
              <th>Package</th>
              <th>Normal ROI</th>
              <th></th>
              <th>Booster ROI</th>
            </tr>
          </thead>
          <tbody>
            {[
              { pkg: "$100", normal: "0.50%", boosted: "0.75%" },
              { pkg: "$500", normal: "0.60%", boosted: "0.85%" },
              { pkg: "$1,000", normal: "0.75%", boosted: "1.00%" },
              { pkg: "$5,000", normal: "1.00%", boosted: "1.25%" },
            ].map((row, i) => (
              <tr key={i}>
                <td><span className="boostPkg">{row.pkg}</span></td>
                <td><span className="normalRoi">{row.normal}</span></td>
                <td><span className="arrow">→</span></td>
                <td><span className="boostedRoi r15">{row.boosted} <span className="pill p15">+0.25%</span></span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="reqRow">
        <span>✅</span>
        <span>Requirement: 2 Direct Referrals within 15 days</span>
      </div>
    </div>
  </div>

  <div className="boostBanner">
    <div className="boostBannerItem">
      <span className="bDot dot7" />
      7-Day: +0.50% bonus — highest earnage, fastest window
    </div>
    <div className="boostBannerItem">
      <span className="bDot dot15" />
      15-Day: +0.25% bonus — more time, still earnage
    </div>
  </div>
</section>




      <div className="divider" />

      {/* COMMISSION SECTION */}
      <section id="commission" className="commissionSection">
        <div className="sectionHeader reveal">
          <span className="badge2">🏆 Multi-Level EarnAge</span>
          <h2>5-Level <span className="gradientText">Commission Plan</span></h2>
          <p>Earn from your network up to 5 levels deep — unlimited potential</p>
        </div>

        <div className="commissionList">
          {commissionLevels.map((lvl, i) => (
            <div key={lvl.level} className="levelItem reveal">
              <div className="levelIcon" style={{ background: lvl.color, boxShadow: `0 0 15px ${lvl.color}` }}>{lvl.icon}</div>
              <div className="levelInfo">
                <div className="levelNum">Level {lvl.level}</div>
                <div className="levelPercent" style={{ color: lvl.color }}>{lvl.percentage}</div>
                <div className="levelDesc">{lvl.desc}</div>
              </div>
              {i < commissionLevels.length - 1 && <div className="levelConnector">↓</div>}
            </div>
          ))}
        </div>

        <div className="commissionBonus">
          <span className="bonusIcon">🎁</span>
          <span className="bonusText">+ <strong>5% Direct Income</strong> on all personal sales (excluded from level caps)</span>
        </div>
      </section>

      <div className="divider" />

      {/* TARGET REWARDS SECTION */}
      <section className="targetSection">
        <div className="sectionHeader reveal">
          <span className="badge2">🎯 Milestone Bonuses</span>
          <h2>Reach Targets, <span className="gradientText">Claim Earnage</span></h2>
          <p>One-time cash earnage when you hit volume milestones</p>
        </div>

        <div className="targetScroll">
          <div className="targetTrack">
            {targetearnage.map((t, i) => (
              <div key={i} className="targetCard reveal" style={{ borderTopColor: t.color }}>
                <div className="targetTag" style={{ background: t.color }}>{t.tag}</div>
                <div className="targetAmount">${t.target.toLocaleString()}</div>
                <div className="targetReward">+${t.earnage.toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="divider" />

      {/* TESTIMONIALS SECTION */}
      <section id="testimonials" className="testimonialsSection">
        <div className="sectionHeader reveal">
          <span className="badge2">❤️ Success Stories</span>
          <h2>Loved by <span className="gradientText">15,000+ Earners</span></h2>
          <p>Real people building real wealth with domain name</p>
        </div>

        <div className="testimonialsGrid">
          {/* <div className="testimonialFeatured reveal"> */}
            {/* <div className="quoteMark">"</div>
            <p>{testimonials[0].text}</p>
            <div className="tfStats">
              <div className="tfStat"><span>$2.4k</span> Total Earned</div>
              <div className="tfStat"><span>Level 3</span> Active Rank</div>
            </div>
            <div className="tfAuthor">— {testimonials[0].name}, <span>{testimonials[0].role}</span></div>
          </div> */}

          {testimonials.slice(1).map((t, i) => (
            <div key={i} className="testimonialCard reveal">
              <div className="testStars">★★★★★</div>
              <p className="testText">"{t.text}"</p>
              <div className="testAuthor">
                <div className="testAv">{t.name.charAt(0)}</div>
                <div>
                  <div className="testName">{t.name}</div>
                  <div className="testRole">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="divider" />

      {/* CTA SECTION */}
      <section id="cta" className="ctaSection">
        <div className="ctaCard reveal">
          <div className="ctaGlow" />
          <span className="badge2">🚀 Limited Time Offer</span>
          <h2>Ready to Start Your <span className="gradientText">Wealth Journey?</span></h2>
          <p>Join 15,000+ members earning weekly salaries, direct 5% income, and multi-level commissions.</p>
          <div className="ctaButtons">
            <a href="/register" className="ctaPrimary">Get Started →</a>
            <a href="#" className="ctaSecondary">View Compensation Plan</a>
          </div>
          <div className="ctaPerks">
            <span>✨ 30-day free trial</span>
            <span>💰 No credit card needed</span>
            <span>📈 Cancel anytime</span>
            <span>🎧 24/7 support</span>
          </div>
        </div>
      </section>

      <div className="divider" />

      {/* FAQ SECTION */}
      <section id="faq" className="faqSection">
        <div className="sectionHeader reveal">
          <span className="badge2">❓ Got Questions?</span>
          <h2>Frequently Asked <span className="gradientText">Questions</span></h2>
          <p>Everything you need to know about earnings, commissions, and platform</p>
        </div>

        <div className="faqGrid">
          {faqs.map((item, i) => (
            /* ✅ FIX: removed "reveal" from here — React state changes were wiping the
               "visible" class added by IntersectionObserver, making items disappear */
            <div key={i} className={`faqItem ${activeFaq === i ? "open" : ""}`}>
              <button
                className="faqQ"
                onClick={() => toggleFAQ(i)}
                aria-expanded={activeFaq === i}
              >
                <span className="faqQuestion">{item.q}</span>
                <span className="faqIcon">
                  {activeFaq === i ? "−" : "+"}
                </span>
              </button>
              <div className="faqA">
                <p>{item.a}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Footer />

      {/* FOOTER */}
      {/* <footer className="footer">
        <div className="footerContent">
          <div className="footerLogo">
            <div className="logoIconSmall">✦</div>
            <span>Domain Name</span>
          </div>
          <div className="footerLinks">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Compensation Plan</a>
            <a href="#">Support Center</a>
          </div>
          <div className="footerCopy">© 2026 Domain Name — Build wealth, smarter.</div>
        </div>
      </footer> */}
    </div>
  );
}