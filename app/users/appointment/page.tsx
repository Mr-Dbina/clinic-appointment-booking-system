import "@/styles/nav.css";
import "@/styles/appointment.css";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import UserNav from "@/components/user-nav";
import UserFooter from "@/components/user-footer";
import Booking, { type Service } from "./booking";

export const metadata = { title: "Book Appointment | Happy Care Clinic" };

// Port of legacy/users/appointment.php. Service pages link here with ?service=<service name>.
export default async function AppointmentPage({ searchParams }: PageProps<"/users/appointment">) {
  const { service } = await searchParams;
  const supabase = await createClient();
  const [{ data: services }, { data: doctors }, user] = await Promise.all([
    supabase
      .from("services")
      .select("id, name, price, department_id, departments(name)")
      .eq("status", "active")
      .order("name"),
    supabase.from("doctors").select("id, department_id").eq("status", "active"),
    getCurrentUser(),
  ]);

  const list: Service[] = (services ?? []).map((s) => ({
    id: s.id,
    name: s.name,
    price: Number(s.price),
    // Many-to-one embed: an object at runtime; untyped client types it as an array.
    department: (s.departments as unknown as { name: string } | null)?.name ?? "Other",
    doctorIds: (doctors ?? []).filter((d) => d.department_id === s.department_id).map((d) => d.id),
  }));
  const wanted = typeof service === "string" ? service.toLowerCase() : null;
  const initial = list.find((s) => s.name.toLowerCase() === wanted) ?? null;

  return (
    <>
      <UserNav loggedIn={user !== null} />
      <Booking services={list} initial={initial} loggedIn={user !== null} />
      <UserFooter />
    </>
  );
}
