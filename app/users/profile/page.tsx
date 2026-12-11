import "@/styles/nav.css";
import "@/styles/profile.css";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import UserNav from "@/components/user-nav";
import UserFooter from "@/components/user-footer";
import ProfileView, { type Appointment, type Patient } from "./profile-view";

export const metadata = { title: "Profile | Happy Care Clinic" };

// Port of legacy/users/profile.php. proxy.ts sends logged-out visitors to /auth/login.
export default async function ProfilePage() {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const [{ data: patient }, { data: appointments }] = await Promise.all([
    supabase
      .from("patients")
      .select("id, email, first_name, last_name, phone, date_of_birth, sex, region, province, city, barangay, address")
      .eq("id", user?.sub ?? "")
      .maybeSingle(),
    supabase
      .from("appointments")
      .select(
        "id, appointment_no, status, services(name), doctors(name), time_slots(slot_date, start_time, end_time), payments(payment_ref, amount, status)",
      )
      .eq("patient_id", user?.sub ?? "")
      .order("created_at", { ascending: false }),
  ]);

  return (
    <>
      <UserNav loggedIn={user !== null} />
      {patient ? (
        <ProfileView
          patient={patient as Patient}
          appointments={(appointments ?? []) as unknown as Appointment[]}
        />
      ) : (
        <div className="profile-page" style={{ display: "block" }}>
          <div className="empty-state">
            <h3>No patient profile</h3>
            <p>This account has no patient record.</p>
          </div>
        </div>
      )}
      <UserFooter />
    </>
  );
}
