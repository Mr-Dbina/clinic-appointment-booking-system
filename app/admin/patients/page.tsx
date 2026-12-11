import "@/styles/admin.css";
import { createClient } from "@/lib/supabase/server";
import AdminLayout from "@/components/admin-layout";
import PatientsTable, { type Patient } from "./patients-table";

export const metadata = { title: "Patients — Happy Care Clinic Admin" };

export default async function PatientsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("patients")
    .select("id, first_name, last_name, email, phone, date_of_birth, city, province, status, created_at, appointments(count)")
    .order("last_name")
    .order("first_name");

  const rows: Patient[] = (data ?? []).map((p) => ({
    id: p.id,
    name: `${p.first_name} ${p.last_name}`.trim() || "N/A",
    email: p.email,
    phone: p.phone ?? "",
    dob: p.date_of_birth ?? "",
    location: [p.city, p.province].filter(Boolean).join(", "),
    status: p.status,
    registered: p.created_at.slice(0, 10),
    appointments: (p.appointments as unknown as { count: number }[])[0]?.count ?? 0,
  }));

  return (
    <AdminLayout active="patients" title="Patients" subtitle={`${rows.length} registered patients`}>
      {error && <div className="alert alert-error">Could not load patients: {error.message}</div>}
      <PatientsTable rows={rows} />
    </AdminLayout>
  );
}
