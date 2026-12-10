import "@/styles/admin.css";
import { createClient } from "@/lib/supabase/server";
import AdminLayout from "@/components/admin-layout";
import RecentAppointments, { type Row } from "./recent-appointments";

export const metadata = { title: "Admin — Happy Care Clinic" };

const STATS = [
  { key: "total", label: "Total Appointments", icon: "fa-calendar-days", className: "total" },
  { key: "pending", label: "Pending", icon: "fa-clock", className: "pending" },
  { key: "confirmed", label: "Confirmed", icon: "fa-circle-check", className: "confirmed" },
  { key: "cancelled", label: "Cancelled", icon: "fa-circle-xmark", className: "cancelled" },
] as const;

// proxy.ts only lets admins reach /admin, and RLS returns every row only to admins.
export default async function DashboardPage() {
  const supabase = await createClient();
  const count = (table: string, status?: string) => {
    const q = supabase.from(table).select("*", { count: "exact", head: true });
    return status ? q.eq("status", status) : q;
  };

  const [total, pending, confirmed, cancelled, patients, doctors, recent] = await Promise.all([
    count("appointments"),
    count("appointments", "pending"),
    count("appointments", "confirmed"),
    count("appointments", "cancelled"),
    count("profiles"),
    count("doctors"),
    supabase
      .from("appointments")
      .select(
        "id, appointment_no, status, patient:patients(first_name, last_name, email), doctor:doctors(name), service:services(name), slot:time_slots(slot_date, start_time, end_time)",
      )
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  // Legacy showed "—" when a count query failed.
  const n = (r: { count: number | null; error: unknown }) => (r.error ? "—" : (r.count ?? 0));
  const stats = { total: n(total), pending: n(pending), confirmed: n(confirmed), cancelled: n(cancelled) };

  const rows: Row[] = (recent.data ?? []).map((a) => {
    const p = a.patient as unknown as { first_name: string; last_name: string; email: string } | null;
    const slot = a.slot as unknown as { slot_date: string; start_time: string; end_time: string } | null;
    const start = slot?.start_time.slice(0, 5) ?? "—";
    return {
      id: a.id,
      no: a.appointment_no,
      patient: p ? `${p.first_name} ${p.last_name}`.trim() || p.email : "Unknown",
      service: (a.service as unknown as { name: string } | null)?.name ?? "—",
      doctor: (a.doctor as unknown as { name: string } | null)?.name ?? "—",
      date: slot?.slot_date ?? "—",
      time: slot ? `${start} – ${slot.end_time.slice(0, 5)}` : start,
      status: a.status,
    };
  });

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "Asia/Manila",
  });

  return (
    <AdminLayout active="dashboard" title="Dashboard" subtitle={today}>
      <div className="stats-grid">
        {STATS.map((s) => (
          <div className="stat-card" key={s.key}>
            <div className={`stat-icon ${s.className}`}>
              <i className={`fa-solid ${s.icon}`}></i>
            </div>
            <div className="stat-info">
              <p>{s.label}</p>
              <h2>{stats[s.key]}</h2>
            </div>
          </div>
        ))}
        <div className="stat-card">
          <div className="stat-icon blue" style={{ background: "#dbeafe", color: "#1e40af" }}>
            <i className="fa-solid fa-users"></i>
          </div>
          <div className="stat-info">
            <p>Patients</p>
            <h2>{n(patients)}</h2>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: "#ede9fe", color: "#6d28d9" }}>
            <i className="fa-solid fa-user-doctor"></i>
          </div>
          <div className="stat-info">
            <p>Doctors</p>
            <h2>{n(doctors)}</h2>
          </div>
        </div>
      </div>

      <RecentAppointments rows={rows} />
    </AdminLayout>
  );
}
