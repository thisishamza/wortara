"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { LogoutButton } from "../auth/logout-button";
import { NavLinks } from "./nav-links";
import { ThemeToggle } from "../theme/theme-toggle";

export function SiteHeader({ user }: { user: { email?: string | null } | null }) {
  const pathname = usePathname();
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!profileOpen) return;
    const onDocClick = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [profileOpen]);

  const isAuthPage =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/forgot-password";

  if (isAuthPage) return null;

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <a className="brand" href={user ? "/dashboard" : "/login"}>
          <span className="brand-mark" aria-hidden="true">W</span>
          <span translate="no">Wortara</span>
        </a>
        {user ? (
          <nav className="site-nav" aria-label="Main">
            <NavLinks />
          </nav>
        ) : null}
        {user ? (
          <div className="header-auth">
            <ThemeToggle />
            <LogoutButton />
            <div className={`profile-menu${profileOpen ? " is-open" : ""}`} ref={profileRef}>
              <span className="avatar" aria-hidden="true">
                {user.email ? user.email.charAt(0).toUpperCase() : "U"}
              </span>
              <button
                type="button"
                className="profile-trigger"
                aria-label={user.email ? `Account: ${user.email}` : "Account"}
                aria-expanded={profileOpen}
                onClick={() => setProfileOpen((open) => !open)}
              />
              <span className="profile-email" role="tooltip">
                {user.email}
              </span>
            </div>
          </div>
        ) : (
          <div className="header-auth">
            <a className="nav-link" href="/login">Log in</a>
            <a className="btn btn-primary nav-cta" href="/register">Create account</a>
            <ThemeToggle />
          </div>
        )}
      </div>
    </header>
  );
}