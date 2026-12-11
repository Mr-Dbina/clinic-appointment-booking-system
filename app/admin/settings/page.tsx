import "@/styles/admin.css";
import { createClient } from "@/lib/supabase/server";
import AdminLayout from "@/components/admin-layout";
import SlotSettings, { type Slot } from "./slot-settings";

export const metadata = { title: "Settings — Happy Care Clinic Admin" };

const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Manila" }); // YYYY-MM-DD

export default async function SettingsPage({ searchParams }: PageProps<"/admin/settings">) {
  const sp = await searchParams;
  const date = typeof sp.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) ? sp.date : today();
  const doctor = typeof sp.doctor === "string" ? sp.doctor : "";

  const supabase = await createClient();
  let slotQuery = supabase
    .from("time_slots")
    .select("id, slot_date, start_time, end_time, max_patients, booked_count, is_available, doctor:doctors(name)")
    .eq("slot_date", date)
    .order("start_time");
  if (doctor) slotQuery = slotQuery.eq("doctor_id", doctor);

  const [slots, doctors] = await Promise.all([slotQuery, supabase.from("doctors").select("id, name").order("name")]);

  const rows: Slot[] = (slots.data ?? []).map((s) => ({
    id: s.id,
    doctor: (s.doctor as unknown as { name: string } | null)?.name ?? "—",
    time: `${s.start_time.slice(0, 5)} – ${s.end_time.slice(0, 5)}`,
    max: s.max_patients,
    booked: s.booked_count,
    available: s.is_available,
  }));

  return (
    <AdminLayout active="settings" title="Settings" subtitle="Schedule and time slots">
      {slots.error && <div className="alert alert-error">Could not load time slots: {slots.error.message}</div>}
      <SlotSettings slots={rows} doctors={doctors.data ?? []} date={date} doctor={doctor} today={today()} />
    </AdminLayout>
  );
}
