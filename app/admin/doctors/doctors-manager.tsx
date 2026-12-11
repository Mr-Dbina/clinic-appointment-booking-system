"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Doctor = {
  id: string;
  name: string;
  specialty: string;
  email: string | null;
  phone: string | null;
  schedule: string | null;
  status: string;
  department_id: string | null;
};
type Department = { id: string; name: string };

const EMPTY = { name: "", specialty: "", email: "", phone: "", schedule: "", department_id: "" };

export default function DoctorsManager({ doctors, departments }: { doctors: Doctor[]; departments: Department[] }) {
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const deptName = (id: string | null) => departments.find((d) => d.id === id)?.name ?? "—";
  const active = doctors.filter((d) => d.status === "active").length;
  const query = q.toLowerCase();
  const shown = doctors.filter((d) =>
    [d.name, d.specialty, d.email, d.phone, deptName(d.department_id)].join(" ").toLowerCase().includes(query),
  );

  function edit(d: Doctor) {
    setEditing(d.id);
    setForm({
      name: d.name,
      specialty: d.specialty,
      email: d.email ?? "",
      phone: d.phone ?? "",
      schedule: d.schedule ?? "",
      department_id: d.department_id ?? "",
    });
    window.scrollTo({ top: 0 });
  }

  async function run(query: PromiseLike<{ error: { message: string } | null }>) {
    setBusy(true);
    setError("");
    const { error } = await query;
    if (error) {
      setError(error.message);
      setBusy(false);
    } else {
      window.location.replace(window.location.href);
    }
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    const name = form.name.trim();
    const specialty = form.specialty.trim();
    if (!name || !specialty) return setError("Name and specialty are required.");
    const row = {
      name,
      specialty,
      email: form.email.trim() || null,
      phone: form.phone.trim() || null,
      schedule: form.schedule.trim() || null,
      department_id: form.department_id || null,
    };
    const doctors = createClient().from("doctors");
    run(editing ? doctors.update(row).eq("id", editing) : doctors.insert(row));
  }

  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [k]: e.target.value });

  return (
    <>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats-grid" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
        <div className="stat-card">
          <div className="stat-icon blue"><i className="fa-solid fa-user-doctor"></i></div>
          <div className="stat-info"><p>Total Doctors</p><h2>{doctors.length}</h2></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon confirmed"><i className="fa-solid fa-circle-check"></i></div>
          <div className="stat-info"><p>Active</p><h2>{active}</h2></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon cancelled"><i className="fa-solid fa-circle-xmark"></i></div>
          <div className="stat-info"><p>Inactive</p><h2>{doctors.length - active}</h2></div>
        </div>
      </div>

      <div className="section-card" style={{ marginBottom: 24 }}>
        <div className="section-header"><h2>{editing ? "Edit Doctor" : "Add New Doctor"}</h2></div>
        <form className="card-body" onSubmit={save}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="d-name">Full Name *</label>
              <input id="d-name" type="text" placeholder="Dr. First Last" required value={form.name} onChange={set("name")} />
            </div>
            <div className="form-group">
              <label htmlFor="d-spec">Specialty *</label>
              <input id="d-spec" type="text" placeholder="e.g. Pediatrician" required value={form.specialty} onChange={set("specialty")} />
            </div>
            <div className="form-group">
              <label htmlFor="d-dept">Department</label>
              <select id="d-dept" value={form.department_id} onChange={set("department_id")}>
                <option value="">— None —</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="d-email">Email</label>
              <input id="d-email" type="email" placeholder="doctor@happycare.com" value={form.email} onChange={set("email")} />
            </div>
            <div className="form-group">
              <label htmlFor="d-phone">Phone</label>
              <input id="d-phone" type="text" placeholder="09XXXXXXXXX" value={form.phone} onChange={set("phone")} />
            </div>
            <div className="form-group">
              <label htmlFor="d-sched">Schedule</label>
              <input id="d-sched" type="text" placeholder="e.g. Mon, Wed, Fri" value={form.schedule} onChange={set("schedule")} />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={busy}>
              <i className={`fa-solid ${editing ? "fa-floppy-disk" : "fa-plus"}`}></i> {editing ? "Save Changes" : "Add Doctor"}
            </button>
            {editing && (
              <button type="button" className="btn-sm btn-view" onClick={() => { setEditing(null); setForm(EMPTY); }}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="section-card">
        <div className="section-header">
          <h2>All Doctors</h2>
          <div className="search-bar">
            <i className="fa-solid fa-magnifying-glass"></i>
            <input type="text" placeholder="Search doctor..." aria-label="Search doctor" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th><th>Name</th><th>Specialty</th><th>Department</th><th>Email</th><th>Phone</th><th>Schedule</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {shown.length === 0 && (
                <tr><td colSpan={9} className="empty-row">No doctors found.</td></tr>
              )}
              {shown.map((d, i) => (
                <tr key={d.id}>
                  <td>{i + 1}</td>
                  <td>{d.name}</td>
                  <td>{d.specialty}</td>
                  <td>{deptName(d.department_id)}</td>
                  <td>{d.email || "—"}</td>
                  <td>{d.phone || "—"}</td>
                  <td>{d.schedule || "—"}</td>
                  <td><span className={`badge ${d.status}`}>{d.status === "active" ? "Active" : "Inactive"}</span></td>
                  <td>
                    <div className="action-btns">
                      <button type="button" className="btn-sm btn-edit" disabled={busy} onClick={() => edit(d)}>Edit</button>
                      <button
                        type="button"
                        className={`btn-sm ${d.status === "active" ? "btn-cancel" : "btn-confirm"}`}
                        disabled={busy}
                        onClick={() =>
                          run(createClient().from("doctors").update({ status: d.status === "active" ? "inactive" : "active" }).eq("id", d.id))
                        }
                      >
                        {d.status === "active" ? "Deactivate" : "Activate"}
                      </button>
                    </div>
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
