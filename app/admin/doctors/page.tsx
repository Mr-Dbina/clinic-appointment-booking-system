import "@/styles/admin.css";
import { createClient } from "@/lib/supabase/server";
import AdminLayout from "@/components/admin-layout";
import DoctorsManager from "./doctors-manager";

export const metadata = { title: "Doctors — Happy Care Clinic Admin" };

export default async function DoctorsPage() {
  const supabase = await createClient();
  const [doctors, departments] = await Promise.all([
    supabase.from("doctors").select("id, name, specialty, email, phone, schedule, status, department_id").order("name"),
    supabase.from("departments").select("id, name").order("name"),
  ]);
  const rows = doctors.data ?? [];

  return (
    <AdminLayout active="doctors" title="Doctors" subtitle={`${rows.length} doctors on record`}>
      {doctors.error && <div className="alert alert-error">Could not load doctors: {doctors.error.message}</div>}
      <DoctorsManager doctors={rows} departments={departments.data ?? []} />
    </AdminLayout>
  );
}
