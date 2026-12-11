"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import LogoutButton from "./logout-button";

// Port of legacy/shared/nav.php + public/js/nav.js. Pair with styles/nav.css.
// loggedIn comes from the server page (getCurrentUser). Every link is a plain <a> (full page load).

// Department pages keep the legacy file names as slugs (app/users/[department]/page.tsx).
const DEPT_SLUG: Record<string, string> = {
  "General Medicine": "gen_service",
  "OB-GYN": "ob_service",
  Pediatrics: "pedia_service",
  Dermatology: "derma_service",
};

type Result = { key: string; label: string; sub: string; href: string; icon: string };
type Notif = {
  id: string;
  appointment_no: string;
  status: string;
  service: { name: string } | null;
  slot: { slot_date: string; start_time: string } | null;
};
type Menu = "search" | "bell" | "user" | null;

const statusLabel = (s: string) => (s === "no_show" ? "No-show" : s.charAt(0).toUpperCase() + s.slice(1));
const when = (slot: Notif["slot"]) =>
  slot
    ? new Date(`${slot.slot_date}T${slot.start_time}`).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "Date to be set";
const todayISO = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" });

export default function UserNav({ loggedIn }: { loggedIn: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState<Menu>(null);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<Result[] | null>(null);
  const [notifs, setNotifs] = useState<Notif[] | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    const onPointer = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setMenu(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(null);
    };
    window.addEventListener("scroll", onScroll);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  // The bell dot needs the count before the menu opens, so notifications load with the page.
  useEffect(() => {
    if (!loggedIn) return;
    (async () => {
      const supabase = createClient();
      const { data: auth } = await supabase.auth.getClaims();
      const uid = auth?.claims.sub;
      if (!uid) return setNotifs([]);
      // Filter by patient_id too: RLS would give an admin every patient's appointments.
      const { data } = await supabase
        .from("appointments")
        .select("id, appointment_no, status, service:services(name), slot:time_slots(slot_date, start_time)")
        .eq("patient_id", uid)
        .order("created_at", { ascending: false })
        .limit(8);
      setNotifs((data as unknown as Notif[]) ?? []);
    })();
  }, [loggedIn]);

  async function loadSearch() {
    if (items) return;
    const supabase = createClient();
    const [services, doctors] = await Promise.all([
      supabase.from("services").select("id, name, department:departments(name)").eq("status", "active").order("name"),
      supabase.from("doctors").select("id, name, specialty, department:departments(name)").eq("status", "active").order("name"),
    ]);
    const dept = (d: unknown) => (d as { name: string } | null)?.name ?? "";
    setItems([
      ...(services.data ?? []).map((s) => ({
        key: s.id,
        label: s.name,
        sub: dept(s.department) || "Service",
        href: `/users/appointment?service=${encodeURIComponent(s.name)}`,
        icon: "fa-stethoscope",
      })),
      ...(doctors.data ?? []).map((d) => {
        const slug = DEPT_SLUG[dept(d.department)];
        return {
          key: d.id,
          label: d.name,
          sub: d.specialty,
          href: slug ? `/users/${slug}` : "/users/service",
          icon: "fa-user-doctor",
        };
      }),
    ]);
  }

  function toggle(which: Exclude<Menu, null>) {
    setMenu((m) => (m === which ? null : which));
    if (which === "search") {
      loadSearch();
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }

  const q = query.trim().toLowerCase();
  const results = q && items ? items.filter((r) => `${r.label} ${r.sub}`.toLowerCase().includes(q)).slice(0, 8) : [];
  const today = todayISO();
  const upcoming = (notifs ?? []).filter(
    (n) => (n.status === "pending" || n.status === "confirmed") && (n.slot?.slot_date ?? "") >= today,
  );
  const pending = (notifs ?? []).filter((n) => n.status === "pending").length;

  return (
    <nav ref={navRef} className={scrolled ? "scrolled" : undefined}>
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
          <div className={`search-box${menu === "search" ? " open" : ""}`}>
            <button
              type="button"
              className="search-icon"
              aria-label={menu === "search" ? "Close search" : "Search services and doctors"}
              aria-expanded={menu === "search"}
              onClick={() => toggle("search")}
            >
              <i className="fa-solid fa-magnifying-glass"></i>
            </button>
            <input
              ref={inputRef}
              type="search"
              className="search-input"
              placeholder="Services or doctors"
              aria-label="Search services and doctors"
              tabIndex={menu === "search" ? 0 : -1}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && results[0]) window.location.replace(results[0].href);
              }}
            />
            <button
              type="button"
              className={`search-clear${query ? " visible" : ""}`}
              tabIndex={query ? 0 : -1}
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
            <div className={`search-dropdown${menu === "search" && q ? " open" : ""}`} role="listbox">
              {!items && <div className="search-no-result">Loading…</div>}
              {items && results.length === 0 && (
                <div className="search-no-result">
                  <i className="fa-solid fa-circle-info"></i> No matches for “{query.trim()}”
                </div>
              )}
              {results.map((r) => (
                <a key={r.key} href={r.href} className="search-result-item" role="option" aria-selected={false}>
                  <i className={`fa-solid ${r.icon}`}></i>
                  <span>
                    {r.label}
                    <small>{r.sub}</small>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="bell-menu-toggle">
          <button
            type="button"
            className="nav-icon"
            aria-label={upcoming.length ? `Notifications, ${upcoming.length} upcoming` : "Notifications"}
            aria-expanded={menu === "bell"}
            onClick={() => toggle("bell")}
          >
            <i className="fa-solid fa-bell"></i>
            {upcoming.length > 0 && <span className="badge"></span>}
          </button>
          <div className={`bell-dropdown${menu === "bell" ? " open" : ""}`}>
            <div className="bell-header">
              <span className="bell-title">Notifications</span>
              <span className="bell-count">{upcoming.length || ""}</span>
            </div>
            {loggedIn && notifs && notifs.length > 0 && (
              <p className="bell-summary">
                {upcoming.length} upcoming · {pending} awaiting confirmation
              </p>
            )}
            <div className="bell-body">
              {!loggedIn ? (
                <div className="bell-empty">
                  <i className="fa-solid fa-bell-slash"></i>
                  <a href="/auth/login">Sign in to view notifications</a>
                </div>
              ) : notifs === null ? (
                <div className="bell-empty"><p>Loading…</p></div>
              ) : notifs.length === 0 ? (
                <div className="bell-empty">
                  <i className="fa-solid fa-bell-slash"></i>
                  <p>No appointments yet</p>
                  <a href="/users/appointment">Book an appointment</a>
                </div>
              ) : (
                notifs.map((n) => (
                  <a key={n.id} href="/users/profile" className="notif-card">
                    <div className="notif-icon-wrap"><i className="fa-solid fa-calendar-check"></i></div>
                    <div className="notif-content">
                      <p className="notif-message">
                        {n.service?.name ?? "Appointment"} · {when(n.slot)}
                      </p>
                      <div className="notif-meta">
                        <span className="notif-appt-no">#{n.appointment_no}</span>
                        <span className={`notif-status notif-status--${n.status}`}>{statusLabel(n.status)}</span>
                      </div>
                    </div>
                  </a>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="user-menu-toggle">
          <button
            type="button"
            className="nav-icon"
            aria-label="Account menu"
            aria-haspopup="menu"
            aria-expanded={menu === "user"}
            onClick={() => toggle("user")}
          >
            <i className="fa-solid fa-user"></i>
          </button>
          <div className={`user-dropdown${menu === "user" ? " open" : ""}`} role="menu">
            {loggedIn ? (
              <>
                <a href="/users/profile" className="dropdown-item" role="menuitem">
                  <i className="fa-solid fa-user"></i> My Profile
                </a>
                <a href="/users/appointment" className="dropdown-item" role="menuitem">
                  <i className="fa-solid fa-calendar-plus"></i> Book Appointment
                </a>
                <LogoutButton className="dropdown-item signout">
                  <i className="fa-solid fa-right-from-bracket"></i> Sign Out
                </LogoutButton>
              </>
            ) : (
              <>
                <a href="/auth/login" className="dropdown-item" role="menuitem">
                  <i className="fa-solid fa-right-to-bracket"></i> Sign In
                </a>
                <a href="/auth/register" className="dropdown-item" role="menuitem">
                  <i className="fa-solid fa-user-plus"></i> Register
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
