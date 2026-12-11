-- Happy Care Clinic: let patients edit their Philippine address on the profile page.
-- 003 granted update on (phone, address) only; the profile page edits the structured
-- address columns the sign-up form fills. RLS ("Patients update own row") still limits it to their own row.

grant update (region, province, city, barangay) on public.patients to authenticated;
