"use client";
import { useState } from "react";
import Link from "next/link";
import { navLinks, site } from "./content";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="lp-nav">
      <nav className="lp-nav-inner">
        <a href="#home" className="lp-brand">
          <span className="auth-logo-icon" aria-hidden="true">{"\u2696\uFE0E"}</span>
          {site.name}
        </a>

        <button
          type="button"
          className="lp-toggle"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="nav-menu"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none">
            <path d={open ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} />
          </svg>
        </button>

        <div
          id="nav-menu"
          className={open ? "lp-menu open" : "lp-menu"}
        >
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} onClick={close}>
              {link.label}
            </a>
          ))}
          <Link href="/login" className="lp-btn lp-btn-light">
            Login
          </Link>
        </div>
      </nav>
    </header>
  );
}