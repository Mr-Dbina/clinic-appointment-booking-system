"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type Appt = {
  id: string;
  no: string;
  patient: string;
  service: string;
  doctor: string;
  date: string;
  time: string;
  fee: number | null;
  status: string;
  payment: { id: string; ref: string; status: string; method: string } | null;
};

const STATUSES = ["pending", "confirmed", "completed", "cancelled", "no_show"];
const PAYMENT_STATUSES = ["pending", "paid", "refunded"];
const label = (s: string) => (s === "no_show" ? "No-show" : s.charAt(0).toUpperCase() + s.slice(1));
const peso = (n: number) => "₱" + n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function AppointmentsTable({ rows }: { rows: Appt[] }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const counts = Object.fromEntries(STATUSES.map((s) => [s, rows.filter((r) => r.status === s).length]));
  const query = q.toLowerCase();
  const shown = rows.filter(
    (r) =>
      (!status || r.status === status) &&
      [r.no, r.patient, r.service, r.doctor, r.date, r.payment?.ref ?? ""].join(" ").toLowerCase().includes(query),
  );

  // Full reload, not router.refresh, to match the rest of the port.
  async function update(table: "appointments" | "payments", id: string, value: string) {
    setBusy(id);
    setError("");
    const { error } = await createClient().from(table).update({ status: value }).eq("id", id);
    if (error) {
      setError(`Update failed: ${error.message}`);
      setBusy("");
    } else {
      window.location.replace(window.location.href);
    }
  }

  return (
    <>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats-grid" style={{ marginBottom: 20 }}>
        {(["pending", "confirmed", "completed", "cancelled"] as const).map((s) => (
          <div className="stat-card" key={s}>
            <div className={`stat-icon ${s === "completed" ? "total" : s}`}>
              <i className={`fa-solid ${{ pending: "fa-clock", confirmed: "fa-circle-check", completed: "fa-calendar-check", cancelled: "fa-circle-xmark" }[s]}`}></i>
            </div>
            <div className="stat-info">
              <p>{label(s)}</p>
              <h2>{counts[s]}</h2>
            </div>
          </div>
        ))}
      </div>

      <div className="section-card">
        <div className="section-header">
          <h2>All Appointments</h2>
          <div className="filter-bar">
            <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {label(s)} ({counts[s]})
                </option>
              ))}
            </select>
            <div className="search-bar">
              <i className="fa-solid fa-magnifying-glass"></i>
              <input type="text" placeholder="Search patient, doctor, service..." aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Appt #</th>
                <th>Patient</th>
                <th>Service</th>
                <th>Doctor</th>
                <th>Date</th>
                <th>Time</th>
                <th>Fee</th>
                <th>Payment</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {shown.length === 0 && (
                <tr>
                  <td colSpan={9} className="empty-row">
                    {rows.length === 0 ? "No appointments found in the database." : "No appointments match the filter."}
                  </td>
                </tr>
              )}
              {shown.map((r) => (
                <tr key={r.id}>
                  <td>
                    <span className="appt-no">{r.no}</span>
                  </td>
                  <td>{r.patient}</td>
                  <td>{r.service}</td>
                  <td>{r.doctor}</td>
                  <td>{r.date}</td>
                  <td>{r.time}</td>
                  <td>{r.fee === null ? "—" : peso(r.fee)}</td>
                  <td>
                    {r.payment ? (
                      <select
                        aria-label={`Payment status for ${r.no}`}
                        title={`${r.payment.ref} · ${r.payment.method}`}
                        value={r.payment.status}
                        disabled={busy !== ""}
                        onChange={(e) => update("payments", r.payment!.id, e.target.value)}
                      >
                        {PAYMENT_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {label(s)}
                          </option>
                        ))}
                      </select>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>
                    <span className={`badge ${r.status}`}>{label(r.status)}</span>{" "}
                    <select
                      aria-label={`Status for ${r.no}`}
                      value={r.status}
                      disabled={busy !== ""}
                      onChange={(e) => update("appointments", r.id, e.target.value)}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {label(s)}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
