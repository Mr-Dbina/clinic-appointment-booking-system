"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type Slot = { id: string; doctor: string; time: string; max: number; booked: number; available: boolean };

export default function SlotSettings({
  slots,
  doctors,
  date,
  doctor,
  today,
}: {
  slots: Slot[];
  doctors: { id: string; name: string }[];
  date: string;
  doctor: string;
  today: string;
}) {
  const [from, setFrom] = useState(today);
  const [days, setDays] = useState("30");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    const n = Number(days);
    if (!Number.isInteger(n) || n < 1 || n > 366) return setMsg({ type: "error", text: "Days must be between 1 and 366." });
    setBusy(true);
    setMsg(null);
    // Parameter names match public.generate_time_slots(p_from date, p_days int).
    const { data, error } = await createClient().rpc("generate_time_slots", { p_from: from, p_days: n });
    setBusy(false);
    setMsg(
      error
        ? { type: "error", text: `Could not generate slots: ${error.message}` }
        : { type: "success", text: `${data} new time slots created. Existing slots were kept.` },
    );
  }

  async function update(id: string, change: { is_available?: boolean; max_patients?: number }) {
    setBusy(true);
    const { error } = await createClient().from("time_slots").update(change).eq("id", id);
    if (error) {
      setMsg({ type: "error", text: `Update failed: ${error.message}` });
      setBusy(false);
    } else {
      window.location.replace(window.location.href);
    }
  }

  return (
    <>
      {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      <div className="section-card" style={{ marginBottom: 24 }}>
        <div className="section-header">
          <h2>Generate Time Slots</h2>
        </div>
        <form className="card-body" onSubmit={generate}>
          <p style={{ marginBottom: 16, color: "#666", fontSize: ".9rem" }}>
            Creates 30-minute slots from 08:00 to 17:00, Monday to Friday, 3 patients each, for every active doctor.
            Slots that already exist are not changed.
          </p>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="g-from">Start Date</label>
              <input id="g-from" type="date" required value={from} onChange={(e) => setFrom(e.target.value)} />
            </div>
            <div className="form-group">
              <label htmlFor="g-days">Number of Days</label>
              <input id="g-days" type="number" min="1" max="366" required value={days} onChange={(e) => setDays(e.target.value)} />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={busy}>
              <i className="fa-solid fa-calendar-plus"></i> {busy ? "Working…" : "Generate Slots"}
            </button>
          </div>
        </form>
      </div>

      <div className="section-card">
        <div className="section-header">
          <h2>Time Slots — {date}</h2>
          {/* Plain GET form: a full page load with ?date=&doctor= */}
          <form className="filter-bar" method="get">
            <input type="date" name="date" aria-label="Date" defaultValue={date} />
            <select name="doctor" aria-label="Doctor" defaultValue={doctor}>
              <option value="">All Doctors</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
            <button type="submit" className="btn-sm btn-view">Show</button>
          </form>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Doctor</th><th>Time</th><th>Booked</th><th>Max Patients</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {slots.length === 0 && (
                <tr><td colSpan={6} className="empty-row">No time slots on this date. Generate slots above.</td></tr>
              )}
              {slots.map((s) => (
                <tr key={s.id}>
                  <td>{s.doctor}</td>
                  <td>{s.time}</td>
                  <td>{s.booked}</td>
                  <td>
                    <select
                      aria-label={`Max patients for ${s.doctor} ${s.time}`}
                      value={s.max}
                      disabled={busy}
                      onChange={(e) => update(s.id, { max_patients: Number(e.target.value) })}
                    >
                      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <span className={`badge ${!s.available ? "inactive" : s.booked >= s.max ? "cancelled" : "active"}`}>
                      {!s.available ? "Closed" : s.booked >= s.max ? "Full" : "Open"}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`btn-sm ${s.available ? "btn-cancel" : "btn-confirm"}`}
                      disabled={busy}
                      onClick={() => update(s.id, { is_available: !s.available })}
                    >
                      {s.available ? "Close" : "Open"}
                    </button>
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
