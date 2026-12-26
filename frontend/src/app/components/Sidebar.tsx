"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "../context/AuthContext";

interface NavItem {
  label: string;
  href: string;
  icon: string;
}

const adminNav: NavItem[] = [
  { label: "Overview",     href: "/admin",              icon: "▦" },
//  { label: "Govt Actors",  href: "/govt-actors",  icon: "👤" },
];

const govtNav: NavItem[] = [
 // { label: "Dashboard", href: "/dashboard", icon: "▦" },
  { label: "Land Parcels",href: "/land",               icon: "🗺" },
  { label: "Register",href: "/land/register",               icon: "⛰️" },
  { label: "Verify", href: "/land/verify", icon: "✓" },
  { label: "History", href: "/history", icon: "⏳" },
];

const govtNav1: NavItem[] = [
  //{ label: "Dashboard", href: "/dashboard", icon: "▦" },
  { label: "Land Parcels",href: "/land",               icon: "⛰️" },
  { label: "Assigned Parcels",href: "/land/approve",               icon: "🗺" },
  { label: "Transfers",   href: "/transfers/approve",          icon: "⇄" },
  { label: "Register",href: "/land/register",               icon: "🗺" },
  { label: "Verify", href: "/land/verify", icon: "✓" },
  { label: "History", href: "/history", icon: "⏳" },
];

const landownerNav: NavItem[] = [
  { label: "My Land",     href: "/land",               icon: "🗺" },
  { label: "Verify",   href: "/land/verify",          icon: "✓" },
  { label: "Transfers", href: "/transfers", icon: "⇄" },
  { label: "History", href: "/history", icon: "⏳" },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  if (!user) return null;

  const navItems =
    user.role === "ADMIN" ? adminNav :
    user.role === "LANDOWNER" ? landownerNav :
    user.role === "PATWARI" ? govtNav : govtNav1;

  const initials = user.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-name">Land Record System</div>
        <div className="sidebar-logo-sub">Government Portal</div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Navigation</div>
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`nav-item ${pathname === item.href ? "active" : ""}`}
          >
            <span>{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-chip">
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <div className="user-name">{user.name}</div>
            <div className="user-role">{user.role}</div>
          </div>
          <button className="btn-logout" onClick={logout} title="Sign out">✕</button>
        </div>
      </div>
    </aside>
  );
}
