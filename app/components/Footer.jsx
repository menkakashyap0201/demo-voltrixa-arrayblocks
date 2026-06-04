'use client';

import { useState } from 'react';
import Link from 'next/link';
import './Footer.css';
import Image from 'next/image';

//  React Icons
import {
  FaTwitter,
  FaLinkedin,
  FaGithub,
  FaDiscord,
  FaYoutube,
  FaBolt,
  FaHeart
} from 'react-icons/fa';

import { MdCheckCircle } from 'react-icons/md';

// ══ FOOTER DATA ══
const footerLinks = {
  Product: [
    { label: 'Features', href: '/features' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Changelog', href: '/changelog', badge: 'New', badgeType: 'new' },
    { label: 'Roadmap', href: '/roadmap' },
    { label: 'API Docs', href: '/docs', badge: 'Beta', badgeType: 'default' },
  ],
  Company: [
    { label: 'About Us', href: '/about' },
    { label: 'Blog', href: '/blog' },
    { label: 'Careers', href: '/careers', badge: 'Hiring', badgeType: 'new' },
    { label: 'Press Kit', href: '/press' },
    { label: 'Contact', href: '/contact' },
  ],
  Support: [
    { label: 'Help Center', href: '/help' },
    { label: 'Community', href: '/community' },
    { label: 'Status Page', href: '/status' },
    { label: 'Report a Bug', href: '/bug' },
    { label: 'Security', href: '/security' },
  ],
};

// ✅ Replace emoji with icons
const socialLinks = [
  { icon: <FaTwitter />, href: 'https://twitter.com', label: 'Twitter / X' },
  { icon: <FaLinkedin />, href: 'https://linkedin.com', label: 'LinkedIn' },
  { icon: <FaGithub />, href: 'https://github.com', label: 'GitHub' },
  { icon: <FaDiscord />, href: 'https://discord.com', label: 'Discord' },
  { icon: <FaYoutube />, href: 'https://youtube.com', label: 'YouTube' },
];

const stats = [
  { num: '50', suffix: 'K+', label: 'Active Users' },
  { num: '99.9', suffix: '%', label: 'Uptime SLA' },
  { num: '120', suffix: '+', label: 'Countries' },
  { num: '4.9', suffix: '', label: 'Avg Rating' },
  { num: '2M', suffix: '+', label: 'Tasks Done' },
];

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subState, setSubState] = useState('idle');

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setSubState('error');
      return;
    }
    setSubState('loading');
    await new Promise((r) => setTimeout(r, 1400));
    setSubState('success');
    setEmail('');
  };

  return (
    <footer className="footer">
      <div className="footerTopLine" />
      <div className="footerAmbient" />

      {/* ══ MAIN GRID ══ */}
      <div className="footerMain">
        {/* Brand Column */}
        <div className="brandCol">
          <div>
            <Link href="/" className="footerLogo">
              <Link href="/" className="logoWrap">
  <div className="logoIcon">
    <Image src="/voltrixa/logo.png" width={40} height={40} />
  </div>
</Link>
              <span className="footerLogoText">ArrayBlocks</span>
            </Link>

            <p className="brandDesc">
              The all-in-one platform for modern teams. Build, ship, and scale your ideas faster than ever before.
            </p>
          </div>

          <div>
            {/* Social Icons */}
            <div className="socialIcons">
              {socialLinks.map((s, i) => (
                <a
                  key={i}
                  href={s.href}
                  className="socialIcon"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  title={s.label}
                >
                  {s.icon}
                </a>
              ))}
            </div>

            {/* Status Badge */}
            <div className="statusBadge">
              <div className="statusDot" />
              <span className="statusText">
                <MdCheckCircle style={{ marginRight: 6 }} />
                All Systems Operational
              </span>
            </div>
          </div>
        </div>

        {/* Link Columns */}
        {Object.entries(footerLinks).map(([title, links]) => (
          <div key={title} className="linkCol">
            <h4 className="colTitle">{title}</h4>
            <ul className="linkList">
              {links.map((link, i) => (
                <li key={i}>
                  <Link href={link.href}>
                    {link.label}
                    {link.badge && (
                      <span className={`linkBadge${link.badgeType === 'new' ? ' linkBadgeNew' : ''}`}>
                        {link.badge}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* ══ STATS ROW ══ */}
      <div className="footerStats">
        {stats.map((s, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
            <div className="fStat">
              <div className="fStatNum">
                {s.num}<span>{s.suffix}</span>
              </div>
              <div className="fStatLbl">{s.label}</div>
            </div>
            {i < stats.length - 1 && <div className="fStatDivider" style={{ margin: '0 40px' }} />}
          </div>
        ))}
      </div>

      {/* ══ BOTTOM BAR ══ */}
      <div className="footerBottom">
        <p className="footerCopy">
          © {new Date().getFullYear()} <a href="/">ArrayBlocks, Inc.</a> All rights reserved.
        </p>

        <div className="footerBottomLinks">
          <a href="/privacy">Privacy Policy</a>
          <a href="/terms">Terms of Service</a>
          <a href="/cookies">Cookie Policy</a>
          <a href="/sitemap">Sitemap</a>
        </div>

       
      </div>
    </footer>
  );
}