"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

// Port of legacy/public/js/profile.js. Patients may change only phone and address
// (grants in 003_rls.sql and 005_patient_address_update.sql); everything else is read-only.

export type Patient = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  date_of_birth: string | null;
  sex: string | null;
  region: string | null;
  province: string | null;
  city: string | null;
  barangay: string | null;
  address: string | null;
};
export type Appointment = {
  id: string;
  appointment_no: string;
  status: "pending" | "confirmed" | "cancelled" | "completed" | "no_show";
  services: { name: string } | null;
  doctors: { name: string } | null;
  time_slots: { slot_date: string; start_time: string; end_time: string } | null;
  payments: { payment_ref: string; amount: number; status: string }[];
};

const EDITABLE = ["phone", "region", "province", "city", "barangay"] as const;
type Editable = (typeof EDITABLE)[number];
const LABELS: Record<Editable, string> = {
  phone: "Phone",
  region: "Region",
  province: "Province",
  city: "City / Municipality",
  barangay: "Barangay",
};
const PHONE = /^\+?[0-9][0-9\s-]{6,19}$/;
const MAX_LEN = 100;

const STATUS_CLASS: Record<Appointment["status"], string> = {
  pending: "appt-status-pending",
  confirmed: "appt-status-confirmed",
  completed: "appt-status-confirmed",
  cancelled: "appt-status-cancelled",
  no_show: "appt-status-cancelled",
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const longDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
};
const time = (t: string) =>
  new Date(`1970-01-01T${t}`).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

function addressOf(p: Pick<Patient, Editable | "address">) {
  return [p.barangay, p.city, p.province, p.region].filter(Boolean).join(", ") || p.address || "—";
}

export default function ProfileView({ patient, appointments }: { patient: Patient; appointments: Appointment[] }) {
  const [tab, setTab] = useState<"profile" | "appointments">("profile");
  const [saved, setSaved] = useState(patient);
  const [form, setForm] = useState(() => Object.fromEntries(EDITABLE.map((k) => [k, patient[k] ?? ""])) as Record<Editable, string>);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  function toggleEdit() {
    if (editing) setForm(Object.fromEntries(EDITABLE.map((k) => [k, saved[k] ?? ""])) as Record<Editable, string>);
    setEditing(!editing);
    setTab("profile");
  }

  async function save() {
    const values = Object.fromEntries(EDITABLE.map((k) => [k, form[k].trim()])) as Record<Editable, string>;
    if (!PHONE.test(values.phone)) return showToast("Please enter a valid phone number.");
    if (!values.region || !values.city || !values.barangay) return showToast("Please enter your complete address.");
    if (EDITABLE.some((k) => values[k].length > MAX_LEN)) return showToast(`Each field must be at most ${MAX_LEN} characters.`);

    setSaving(true);
    const { data, error } = await createClient()
      .from("patients")
      .update({ ...values, province: values.province || null })
      .eq("id", patient.id)
      .select("id");
    setSaving(false);

    // No row back means RLS or the session blocked the update.
    if (error || !data?.length) return showToast("Failed to save. Please try again.");
    setSaved({ ...saved, ...values });
    setEditing(false);
    showToast("Profile saved successfully");
  }

  return (
    <>
      <div className="profile-page">
        <aside className="sidebar">
          <div className="sidebar-banner">
            <div className="sidebar-avatar">
              <i className="fa-solid fa-user"></i>
            </div>
          </div>
          <div className="sidebar-body">
            <p className="sidebar-name">
              {saved.first_name} {saved.last_name}
            </p>
            <div className="sidebar-divider"></div>
            <div className="sidebar-contact">
              <div className="contact-row">
                <i className="fa-solid fa-envelope"></i>
                <span>{saved.email}</span>
              </div>
              <div className="contact-row">
                <i className="fa-solid fa-location-dot"></i>
                <span>{addressOf(saved)}</span>
              </div>
              <div className="contact-row">
                <i className="fa-solid fa-phone"></i>
                <span>{saved.phone || "—"}</span>
              </div>
            </div>
            <div className="sidebar-divider"></div>
            <div className="sidebar-actions">
              <button type="button" className="btn-primary" onClick={toggleEdit}>
                {editing ? (
                  <><i className="fa-solid fa-xmark"></i> Cancel</>
                ) : (
                  <><i className="fa-solid fa-pen-to-square"></i> Edit Profile</>
                )}
              </button>
            </div>
            <div className="secure-badge">
              <strong>
                <i className="fa-solid fa-shield-halved"></i> Your information is secure
              </strong>
              <p>We protect your personal data and keep it private.</p>
            </div>
          </div>
        </aside>

        <main className="profile-main">
          <ul className="tab-nav">
            <li className={`tab-link${tab === "profile" ? " active" : ""}`} onClick={() => setTab("profile")}>
              <i className="fa-solid fa-user"></i> Profile
            </li>
            <li className={`tab-link${tab === "appointments" ? " active" : ""}`} onClick={() => setTab("appointments")}>
              <i className="fa-solid fa-calendar-check"></i> Appointments
            </li>
          </ul>

          <div className={`tab-pane${tab === "profile" ? " active" : ""}`}>
            <h2 className="pane-heading">Profile Information</h2>
            <p className="pane-sub">Manage your personal information and account details.</p>
            <div className="form-grid">
              <ReadOnly label="First Name" value={saved.first_name} />
              <ReadOnly label="Last Name" value={saved.last_name} />
              <ReadOnly label="Email Address" value={saved.email} />
              <ReadOnly label="Date of Birth" value={saved.date_of_birth ? longDate(saved.date_of_birth) : ""} />
              <ReadOnly label="Sex" value={saved.sex ? cap(saved.sex) : ""} />
              {EDITABLE.map((k) => (
                <div className="form-field" key={k}>
                  <label htmlFor={`field-${k}`}>
                    {LABELS[k]} <span className="editable-tag">Editable</span>
                  </label>
                  <input
                    id={`field-${k}`}
                    type={k === "phone" ? "tel" : "text"}
                    maxLength={k === "phone" ? 20 : MAX_LEN}
                    readOnly={!editing}
                    className={editing ? "editing" : undefined}
                    value={form[k]}
                    onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  />
                </div>
              ))}
            </div>
            {editing && (
              <button type="button" className="save-btn" onClick={save} disabled={saving} style={{ display: "inline-flex" }}>
                {saving ? "Saving…" : "Save Changes"}
              </button>
            )}
          </div>

          <div className={`tab-pane${tab === "appointments" ? " active" : ""}`}>
            <h2 className="pane-heading">Appointment History</h2>
            <p className="pane-sub">Your past and upcoming bookings.</p>
            {appointments.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <i className="fa-solid fa-calendar-xmark"></i>
                </div>
                <h3>No appointments yet</h3>
                <p>You haven&apos;t booked any appointments yet. When you do, they&apos;ll appear here.</p>
                <a className="btn-primary" href="/users/appointment">
                  Book an Appointment
                </a>
              </div>
            ) : (
              appointments.map((a) => {
                const slot = a.time_slots;
                const pay = a.payments[0];
                return (
                  <div className="appt-card" key={a.id}>
                    <div className="appt-card-header">
                      <span className="appt-no">#{a.appointment_no}</span>
                      <span className={`appt-status ${STATUS_CLASS[a.status]}`}>{a.status === "no_show" ? "No-show" : cap(a.status)}</span>
                    </div>
                    <div className="appt-card-body">
                      <div className="appt-row">
                        <i className="fa-solid fa-briefcase-medical"></i> {a.services?.name ?? "—"}
                      </div>
                      <div className="appt-row">
                        <i className="fa-solid fa-user-doctor"></i> {a.doctors?.name ?? "—"}
                      </div>
                      <div className="appt-row">
                        <i className="fa-solid fa-calendar-days"></i>{" "}
                        {slot ? `${longDate(slot.slot_date)} · ${time(slot.start_time)} – ${time(slot.end_time)}` : "—"}
                      </div>
                      <div className="appt-row">
                        <i className="fa-solid fa-receipt"></i>{" "}
                        {pay ? (
                          <>
                            <span className="pay-ref">{pay.payment_ref}</span>
                            &nbsp;·&nbsp;
                            <span className="pay-amount">₱{Number(pay.amount).toFixed(2)}</span>
                            &nbsp;
                            <span className={`pay-status pay-status-${pay.status === "paid" || pay.status === "refunded" ? pay.status : "pending"}`}>
                              {cap(pay.status)}
                            </span>
                          </>
                        ) : (
                          "No payment"
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </main>
      </div>

      <div className={`toast${toast ? " show" : ""}`} role="status">
        <span>{toast}</span>
      </div>
    </>
  );
}

function ReadOnly({ label, value }: { label: string; value: string }) {
  return (
    <div className="form-field">
      <label>{label}</label>
      <input type="text" value={value} readOnly aria-label={label} />
    </div>
  );
}
