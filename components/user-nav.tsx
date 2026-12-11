"use client";

import { useEffect, useState } from "react";
import LogoutButton from "./logout-button";

// Port of legacy/shared/nav.php + public/js/nav.js. Pair with styles/nav.css.
// shortcut: search results and notifications are not wired yet (no pages/API to point at); port them with those pages.
// loggedIn comes from the server page (getCurrentUser); logged-out visitors get a Sign In link instead of the user menu.
export default function UserNav({ loggedIn }: { loggedIn: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState<"user" | "bell" | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    const close = () => {
      setMenu(null);
      setSearchOpen(false);
    };
    window.addEventListener("scroll", onScroll);
    document.addEventListener("click", close);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", close);
    };
  }, []);

  function toggle(which: "user" | "bell") {
    return (e: React.MouseEvent) => {
      e.stopPropagation();
      setMenu((m) => (m === which ? null : which));
    };
  }

  return (
    <nav className={scrolled ? "scrolled" : undefined}>
      <a href="/users/main" className="nav-logo">
        {/* eslint-disable-next-line @next/next/no-img-element -- nav.css sizes it */}
        <img src="/images/logo.png" alt="" />
        <span>Happy Care Clinic</span>
      </a>

      <ul className="nav-links">
        <li><a href="/users/service">Services</a></li>
        <li><a href="/users/aboutus">About Us</a></li>
        <li><a href="/users/appointment">Appointment</a></li>
      </ul>

      <div className="nav-actions">
        <div className="nav-search">
          <div className={`search-box${searchOpen ? " open" : ""}`} onClick={(e) => e.stopPropagation()}>
            <i className="fa-solid fa-magnifying-glass search-icon" onClick={() => setSearchOpen((o) => !o)}></i>
            <input type="text" className="search-input" placeholder="Search...." aria-label="Search" />
            <i className="fa-solid fa-xmark search-clear"></i>
          </div>
        </div>

        <div className="nav-icon bell-menu-toggle" onClick={toggle("bell")}>
          <i className="fa-solid fa-bell"></i>
          <div className={`bell-dropdown${menu === "bell" ? " open" : ""}`}>
            <div className="bell-header">
              <span className="bell-title">Notifications</span>
              <span className="bell-count"></span>
            </div>
            <div className="bell-body">
              <div className="bell-empty">
                <i className="fa-solid fa-bell-slash"></i>
                <p>No notifications</p>
              </div>
            </div>
          </div>
        </div>

        {loggedIn ? (
          <div className="nav-icon user-menu-toggle" onClick={toggle("user")}>
            <i className="fa-solid fa-user"></i>
            <div className={`user-dropdown${menu === "user" ? " open" : ""}`}>
              <a href="/users/profile" className="dropdown-item">
                <i className="fa-solid fa-user"></i> Profile
              </a>
              <LogoutButton className="dropdown-item signout">
                <i className="fa-solid fa-right-from-bracket"></i> Sign out
              </LogoutButton>
            </div>
          </div>
        ) : (
          <a href="/auth/login">Sign In</a>
        )}
      </div>
    </nav>
  );
}
