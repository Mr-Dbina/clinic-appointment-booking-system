"use client";

import { useState } from "react";

export type Row = {
  id: string;
  no: string;
  patient: string;
  service: string;
  doctor: string;
  date: string;
  time: string;
  status: string;
};

export default function RecentAppointments({ rows }: { rows: Row[] }) {
  const [q, setQ] = useState("");
  const query = q.toLowerCase();
  const shown = rows.filter((r) =>
    [r.no, r.patient, r.service, r.doctor, r.date, r.time, r.status].join(" ").toLowerCase().includes(query),
  );

  return (
    <div className="section-card">
      <div className="section-header">
        <h2>Recent Appointments</h2>
        <a href="/admin/appointments" style={{ fontSize: ".85rem", color: "var(--pink)", textDecoration: "none" }}>
          View all &rarr;
        </a>
        <div className="search-bar">
          <i className="fa-solid fa-magnifying-glass"></i>
          <input type="text" placeholder="Search patient..." aria-label="Search patient" value={q} onChange={(e) => setQ(e.target.value)} />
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
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={8} style={{ textAlign: "center", padding: 30, color: "#888" }}>
                  No appointments yet.
                </td>
              </tr>
            )}
            {shown.map((r) => (
              <tr key={r.id}>
                <td>{r.no}</td>
                <td>{r.patient}</td>
                <td>{r.service}</td>
                <td>{r.doctor}</td>
                <td>{r.date}</td>
                <td>{r.time}</td>
                <td>
                  <span className={`badge ${r.status}`}>{r.status.charAt(0).toUpperCase() + r.status.slice(1)}</span>
                </td>
                <td>
                  <div className="action-btns">
                    {r.status === "pending" ? (
                      <>
                        <a href="/admin/appointments" className="btn-sm btn-confirm">Confirm</a>
                        <a href="/admin/appointments" className="btn-sm btn-cancel">Cancel</a>
                      </>
                    ) : (
                      <a href="/admin/appointments" className="btn-sm btn-view" aria-label="View">
                        <i className="fa-solid fa-eye"></i>
                      </a>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
