"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Service = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  status: string;
  department_id: string | null;
};
type Department = { id: string; name: string };

const EMPTY = { name: "", price: "", description: "", department_id: "" };
const peso = (n: number) => "₱" + n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function ServicesManager({ services, departments }: { services: Service[]; departments: Department[] }) {
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const deptName = (id: string | null) => departments.find((d) => d.id === id)?.name ?? "—";
  const query = q.toLowerCase();
  const shown = services.filter((s) =>
    [s.name, s.description, deptName(s.department_id)].join(" ").toLowerCase().includes(query),
  );

  function edit(s: Service) {
    setEditing(s.id);
    setForm({ name: s.name, price: String(s.price), description: s.description ?? "", department_id: s.department_id ?? "" });
    window.scrollTo({ top: 0 });
  }

  async function run(query: PromiseLike<{ error: { message: string; code?: string } | null }>) {
    setBusy(true);
    setError("");
    const { error } = await query;
    if (error) {
      setError(error.code === "23505" ? "A service with that name already exists." : error.message);
      setBusy(false);
    } else {
      window.location.replace(window.location.href);
    }
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    const name = form.name.trim();
    const price = form.price.trim() === "" ? 0 : Number(form.price);
    if (!name) return setError("Service name is required.");
    if (!Number.isFinite(price) || price < 0) return setError("Fee must be a number of 0 or more.");
    const row = {
      name,
      price,
      description: form.description.trim() || null,
      department_id: form.department_id || null,
    };
    const table = createClient().from("services");
    run(editing ? table.update(row).eq("id", editing) : table.insert(row));
  }

  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value });

  return (
    <>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="section-card" style={{ marginBottom: 24 }}>
        <div className="section-header"><h2>{editing ? "Edit Service" : "Add New Service"}</h2></div>
        <form className="card-body" onSubmit={save}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="s-name">Service Name *</label>
              <input id="s-name" type="text" placeholder="e.g. Cardiology" required value={form.name} onChange={set("name")} />
            </div>
            <div className="form-group">
              <label htmlFor="s-fee">Consultation Fee (₱)</label>
              <input id="s-fee" type="number" min="0" step="0.01" placeholder="e.g. 500" value={form.price} onChange={set("price")} />
            </div>
            <div className="form-group">
              <label htmlFor="s-dept">Department</label>
              <select id="s-dept" value={form.department_id} onChange={set("department_id")}>
                <option value="">— None —</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group full">
              <label htmlFor="s-desc">Description</label>
              <textarea id="s-desc" placeholder="Brief description of this service..." value={form.description} onChange={set("description")} />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={busy}>
              <i className={`fa-solid ${editing ? "fa-floppy-disk" : "fa-plus"}`}></i> {editing ? "Save Changes" : "Add Service"}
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
          <h2>All Services</h2>
          <div className="search-bar">
            <i className="fa-solid fa-magnifying-glass"></i>
            <input type="text" placeholder="Search service..." aria-label="Search service" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>#</th><th>Service</th><th>Description</th><th>Department</th><th>Fee</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {shown.length === 0 && (
                <tr><td colSpan={7} className="empty-row">No services found.</td></tr>
              )}
              {shown.map((s, i) => (
                <tr key={s.id}>
                  <td>{i + 1}</td>
                  <td>{s.name}</td>
                  <td style={{ whiteSpace: "normal", maxWidth: 240 }}>{s.description}</td>
                  <td>{deptName(s.department_id)}</td>
                  <td>{peso(s.price)}</td>
                  <td><span className={`badge ${s.status}`}>{s.status === "active" ? "Active" : "Inactive"}</span></td>
                  <td>
                    <div className="action-btns">
                      <button type="button" className="btn-sm btn-edit" disabled={busy} onClick={() => edit(s)}>Edit</button>
                      <button
                        type="button"
                        className={`btn-sm ${s.status === "active" ? "btn-cancel" : "btn-confirm"}`}
                        disabled={busy}
                        onClick={() =>
                          run(createClient().from("services").update({ status: s.status === "active" ? "inactive" : "active" }).eq("id", s.id))
                        }
                      >
                        {s.status === "active" ? "Deactivate" : "Activate"}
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
