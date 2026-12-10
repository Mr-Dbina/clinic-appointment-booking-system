"use client";

import { useState } from "react";
import LogoutButton from "./logout-button";

// Port of legacy/admin/sidebar.php + the hamburger script. Pair with styles/admin.css.
const MAIN = [
  { page: "dashboard", icon: "fa-gauge", label: "Dashboard" },
  { page: "appointments", icon: "fa-calendar-check", label: "Appointments" },
  { page: "patients", icon: "fa-users", label: "Patients" },
  { page: "doctors", icon: "fa-user-doctor", label: "Doctors" },
];
const SETTINGS = [
  { page: "services", icon: "fa-stethoscope", label: "Services" },
  { page: "settings", icon: "fa-gear", label: "Settings" },
];

export default function AdminLayout({
  active,
  title,
  subtitle,
  children,
}: {
  active: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const close = () => {
    if (window.innerWidth <= 768) setOpen(false);
  };

  const links = (items: typeof MAIN) =>
    items.map((l) => (
      <a key={l.page} className={`nav-item${l.page === active ? " active" : ""}`} href={`/admin/${l.page}`} onClick={close}>
        <i className={`fa-solid ${l.icon}`}></i> {l.label}
      </a>
    ));

  return (
    <>
      <div className={`overlay${open ? " open" : ""}`} onClick={() => setOpen(false)}></div>

      <div className="layout">
        <aside className={`sidebar${open ? " open" : ""}`}>
          <a className="sidebar-brand" href="/users/main">
            {/* eslint-disable-next-line @next/next/no-img-element -- admin.css sizes it */}
            <img src="/images/logo.png" alt="Logo" />
            <span>
              Happy Care
              <br />
              Clinic
            </span>
          </a>

          <nav>
            <div className="nav-section">Main</div>
            {links(MAIN)}
            <div className="nav-section">Settings</div>
            {links(SETTINGS)}
          </nav>

          <div className="sidebar-footer">
            <div className="admin-tag">
              <strong>Admin</strong>
              Logged in as Admin
            </div>
            <div style={{ marginTop: 10 }}>
              <LogoutButton className="nav-item">
                <i className="fa-solid fa-right-from-bracket"></i> Logout
              </LogoutButton>
            </div>
          </div>
        </aside>

        <main className="main">
          <div className="topbar">
            <button className="hamburger" aria-label="Open menu" onClick={() => setOpen(true)}>
              <i className="fa-solid fa-bars"></i>
            </button>
            <div>
              <h1>{title}</h1>
              {subtitle && <span>{subtitle}</span>}
            </div>
          </div>
          {children}
        </main>
      </div>
    </>
  );
}
