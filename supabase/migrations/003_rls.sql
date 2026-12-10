-- Happy Care Clinic: row level security.
-- Patients see only their own data. Admins (app_metadata.role = 'admin') see everything.
-- Clinic info (departments, services, doctors, slots) is public so the booking page works before login.

alter table public.departments  enable row level security;
alter table public.services     enable row level security;
alter table public.doctors      enable row level security;
alter table public.time_slots   enable row level security;
alter table public.patients     enable row level security;
alter table public.appointments enable row level security;
alter table public.payments     enable row level security;

-- Clinic info: everyone reads, admins write.
create policy "Anyone can read departments" on public.departments for select using (true);
create policy "Admins manage departments"   on public.departments for all using (public.is_admin()) with check (public.is_admin());

create policy "Anyone can read services" on public.services for select using (true);
create policy "Admins manage services"   on public.services for all using (public.is_admin()) with check (public.is_admin());

create policy "Anyone can read doctors" on public.doctors for select using (true);
create policy "Admins manage doctors"   on public.doctors for all using (public.is_admin()) with check (public.is_admin());

create policy "Anyone can read time slots" on public.time_slots for select using (true);
create policy "Admins manage time slots"   on public.time_slots for all using (public.is_admin()) with check (public.is_admin());

-- Patients: own row only. Rows are created by the sign-up trigger, never by the browser.
create policy "Patients read own row" on public.patients
  for select using (id = (select auth.uid()) or public.is_admin());
create policy "Patients update own row" on public.patients
  for update using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Appointments: patients read their own; booking goes through book_appointment(); admins change status.
create policy "Patients read own appointments" on public.appointments
  for select using (patient_id = (select auth.uid()) or public.is_admin());
create policy "Admins update appointments" on public.appointments
  for update using (public.is_admin()) with check (public.is_admin());

-- Payments: readable by the patient who owns the appointment, and by admins.
create policy "Patients read own payments" on public.payments
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.appointments a
      where a.id = payments.appointment_id and a.patient_id = (select auth.uid())
    )
  );

-- Table privileges (RLS above decides which rows).
-- Supabase grants ALL on new tables by default, so start from nothing and grant only what the app uses.
revoke all on public.departments, public.services, public.doctors, public.time_slots, public.time_slots_status,
  public.patients, public.profiles, public.appointments, public.payments
  from anon, authenticated;

grant select on public.departments, public.services, public.doctors, public.time_slots, public.time_slots_status
  to anon, authenticated;
grant insert, update, delete on public.departments, public.services, public.doctors, public.time_slots
  to authenticated;   -- admin pages; the "Admins manage" policies block everyone else
grant select on public.patients, public.profiles, public.appointments, public.payments to authenticated;
grant update (phone, address) on public.patients to authenticated;   -- the profile page edits only these
grant update (status) on public.appointments to authenticated;       -- admin status changes
