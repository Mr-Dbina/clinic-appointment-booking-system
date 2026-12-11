import "@/styles/admin.css";
import { createClient } from "@/lib/supabase/server";
import AdminLayout from "@/components/admin-layout";
import ServicesManager from "./services-manager";

export const metadata = { title: "Services — Happy Care Clinic Admin" };

export default async function ServicesPage() {
  const supabase = await createClient();
  const [services, departments] = await Promise.all([
    supabase.from("services").select("id, name, description, price, status, department_id").order("name"),
    supabase.from("departments").select("id, name").order("name"),
  ]);
  const rows = (services.data ?? []).map((s) => ({ ...s, price: Number(s.price) }));

  return (
    <AdminLayout active="services" title="Services" subtitle={`Manage clinic services — ${rows.length} total`}>
      {services.error && <div className="alert alert-error">Could not load services: {services.error.message}</div>}
      <ServicesManager services={rows} departments={departments.data ?? []} />
    </AdminLayout>
  );
}
