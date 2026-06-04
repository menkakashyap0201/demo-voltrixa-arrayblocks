"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { FiMenu, FiX } from "react-icons/fi";
// import Script from "next/script";
import Sidebar from "../components/Sidebar";
import "./Layout.css";

const PAGE_TITLES = {
  "/dashboard": { title: "Dashboard", sub: "Welcome back 👋" },
  "/profile":   { title: "User Profile", sub: "Manage your account" },
  "/team":      { title: "My Team", sub: "View your network" },
  "/roi":       { title: "ROI Income", sub: "Your earnings overview" },
  "/referrals": { title: "Referrals", sub: "Grow your network" },
};

export default function PagesLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const user = { name: "Guest User" };

  const page = PAGE_TITLES[pathname] || { title: "Dashboard", sub: "Welcome Back 👋" };

  const getInitials = (name = "") =>
    name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="layout">

      {/* ✅ Tawk.to Live Chat Script */}
      {/* <Script id="tawk-to" strategy="afterInteractive">
        {`
          var Tawk_API=Tawk_API||{}, Tawk_LoadStart=new Date();
          (function(){
            var s1=document.createElement("script"),
            s0=document.getElementsByTagName("script")[0];
            s1.async=true;
            s1.src='https://embed.tawk.to/6a06b7888cf2871c31cc501b/1jol3prj1';
            s1.charset='UTF-8';
            s1.setAttribute('crossorigin','*');
            s0.parentNode.insertBefore(s1,s0);
          })();
        `}
      </Script> */}

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`layout__sidebar ${sidebarOpen ? "layout__sidebar--open" : ""}`}>
        <button className="sidebar-close-btn" onClick={() => setSidebarOpen(false)}>
          <FiX />
        </button>
        <Sidebar
          user={user}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
      </aside>

      {/* Main */}
      <main className="layout__main">
        <header className="topbar">
          <div className="topbar__left">
            <button className="menu-toggle" onClick={() => setSidebarOpen(true)}>
              <FiMenu />
            </button>
          </div>
          <div className="topbar__right" />
        </header>

        <div className="layout__content">
          {children}
        </div>
      </main>
    </div>
  );
}