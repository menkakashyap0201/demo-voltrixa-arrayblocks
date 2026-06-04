"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  FiGrid, FiUser, FiUsers,
  FiDollarSign, FiTrendingUp, FiLogOut,
} from "react-icons/fi";
import "./Sidebar.css";
import { useEffect } from "react";

const NAV_ITEMS = [
  { icon: FiGrid,       label: "Dashboard", href: "/dashboard" },
  { icon: FiUser,       label: "Profile",   href: "/profile"   },
  { icon: FiUsers,      label: "Team",      href: "/team"      },
  { icon: FiDollarSign, label: "Purchase",  href: "/purchase"  },
  { icon: FiTrendingUp, label: "Withdraw",  href: "/withdraw"  },
];

export default function Sidebar({ user, isOpen, onClose }) {
  const pathname = usePathname();
  const router   = useRouter();
  useEffect(() => {
  if (isOpen && onClose) onClose();
}, [pathname]);

  const close = () => { if (onClose) onClose(); };

  const handleLogout = () => {
    localStorage.removeItem("token");
    close();
    router.push("/login");
  };

  const getInitials = (name = "") =>
    name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <aside className={`sidebar ${isOpen ? "sidebar--open" : ""}`}>

      {/* Logo */}
      <Link href="/dashboard" className="sidebar__logo" onClick={close}>
        <div className="sidebar__logo-icon">
          <Image src="/voltrixa/logo.png" alt="Logo" width={36} height={36} />
        </div>
        <span className="sidebar__logo-text">
          Array<span className="sidebar__logo-accent">Blocks</span>
        </span>
      </Link>

      {/* Nav */}
      <nav className="sidebar__nav">
        <span className="sidebar__sec-label">Main Menu</span>

        {NAV_ITEMS.map(({ icon: Icon, label, href, badge }) => (
          <Link
            key={href}
            href={href}
            className={`sidebar__item ${pathname === href || pathname.startsWith(href + "/") ? "sidebar__item--active" : ""}`}
            onClick={close}   // ✅ yahi fix hai
          >
            <span className="sidebar__item-icon"><Icon size={18} /></span>
            <span className="sidebar__item-label">{label}</span>
            {badge && <span className="sidebar__badge">{badge}</span>}
          </Link>
        ))}

        <span className="sidebar__sec-label" style={{ marginTop: "12px" }}>Account</span>

        <button className="sidebar__item sidebar__item--logout" onClick={handleLogout}>
          <span className="sidebar__item-icon"><FiLogOut size={18} /></span>
          <span className="sidebar__item-label">Logout</span>
        </button>
      </nav>

      {/* User Footer */}
      {/* {user && (
        <div className="sidebar__user" onClick={() => { router.push("/profile"); close(); }}>
          <div className="sidebar__user-av">{getInitials(user.name)}</div>
          <div className="sidebar__user-info">
            <div className="sidebar__user-name">{user.name}</div>
            <div className="sidebar__user-role">{user.email}</div>
          </div>
          <span className="sidebar__user-arrow">›</span>
        </div>
      )} */}
    </aside>
  );
}