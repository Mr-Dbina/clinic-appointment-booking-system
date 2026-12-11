import "@/styles/admin.css";
import { createClient } from "@/lib/supabase/server";
import AdminLayout from "@/components/admin-layout";
import AppointmentsTable, { type Appt } from "./appointments-table";

export const metadata = { title: "Appointments — Happy Care Clinic Admin" };

type Rel<T> = T | null;

// proxy.ts only lets admins reach /admin, and RLS returns every row only to admins.
export default async function AppointmentsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("appointments")
    .select(
      "id, appointment_no, status, patient:patients(first_name, last_name, email), doctor:doctors(name), service:services(name, price), slot:time_slots(slot_date, start_time, end_time), payments(id, payment_ref, amount, status, payment_method)",
    )
    .order("created_at", { ascending: false });

  const rows: Appt[] = (data ?? []).map((a) => {
    const p = a.patient as unknown as Rel<{ first_name: string; last_name: string; email: string }>;
    const slot = a.slot as unknown as Rel<{ slot_date: string; start_time: string; end_time: string }>;
    const service = a.service as unknown as Rel<{ name: string; price: number }>;
    const pay = (a.payments as unknown as { id: string; payment_ref: string; amount: number; status: string; payment_method: string }[])[0];
    const start = slot?.start_time.slice(0, 5) ?? "—";
    return {
      id: a.id,
      no: a.appointment_no,
      patient: p ? `${p.first_name} ${p.last_name}`.trim() || p.email : "Unknown",
      service: service?.name ?? "—",
      doctor: (a.doctor as unknown as Rel<{ name: string }>)?.name ?? "—",
      date: slot?.slot_date ?? "—",
      time: slot ? `${start} – ${slot.end_time.slice(0, 5)}` : start,
      fee: pay ? Number(pay.amount) : service ? Number(service.price) : null,
      status: a.status,
      payment: pay ? { id: pay.id, ref: pay.payment_ref, status: pay.status, method: pay.payment_method } : null,
    };
  });

  return (
    <AdminLayout active="appointments" title="Appointments" subtitle={`${rows.length} total records`}>
      {error && <div className="alert alert-error">Could not load appointments: {error.message}</div>}
      <AppointmentsTable rows={rows} />
    </AdminLayout>
  );
}
