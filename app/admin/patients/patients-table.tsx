"use client";

import { useState } from "react";

export type Patient = {
  id: string;
  name: string;
  email: string;
  phone: string;
  dob: string;
  location: string;
  status: string;
  registered: string;
  appointments: number;
};

// Read-only: patients edit their own details on the profile page.
export default function PatientsTable({ rows }: { rows: Patient[] }) {
  const [q, setQ] = useState("");
  const active = rows.filter((p) => p.status === "active").length;
  const query = q.toLowerCase();
  const shown = rows.filter((p) => [p.name, p.email, p.phone, p.location].join(" ").toLowerCase().includes(query));

  return (
    <>
      <div className="stats-grid" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
        <div className="stat-card">
          <div className="stat-icon total"><i className="fa-solid fa-users"></i></div>
          <div className="stat-info"><p>Total Patients</p><h2>{rows.length}</h2></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon confirmed"><i className="fa-solid fa-user-check"></i></div>
          <div className="stat-info"><p>Active</p><h2>{active}</h2></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon cancelled"><i className="fa-solid fa-user-xmark"></i></div>
          <div className="stat-info"><p>Inactive</p><h2>{rows.length - active}</h2></div>
        </div>
      </div>

      <div className="section-card">
        <div className="section-header">
          <h2>All Patients</h2>
          <div className="search-bar">
            <i className="fa-solid fa-magnifying-glass"></i>
            <input type="text" placeholder="Search patient..." aria-label="Search patient" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th><th>Name</th><th>Email</th><th>Phone</th><th>Date of Birth</th><th>Location</th><th>Appointments</th><th>Registered</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {shown.length === 0 && (
                <tr><td colSpan={9} className="empty-row">No patients found.</td></tr>
              )}
              {shown.map((p, i) => (
                <tr key={p.id}>
                  <td>{i + 1}</td>
                  <td>{p.name}</td>
                  <td>{p.email}</td>
                  <td>{p.phone || "—"}</td>
                  <td>{p.dob || "—"}</td>
                  <td>{p.location || "—"}</td>
                  <td>{p.appointments}</td>
                  <td>{p.registered}</td>
                  <td><span className={`badge ${p.status}`}>{p.status === "active" ? "Active" : "Inactive"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
