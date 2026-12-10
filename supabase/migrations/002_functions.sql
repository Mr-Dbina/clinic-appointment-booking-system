-- Happy Care Clinic: helper functions and triggers.

-- True when the logged-in user is an admin.
-- Make someone admin (run once in the SQL editor):
--   update auth.users set raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}' where email = '<email>';
create function public.is_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

-- Create the patients row when someone signs up.
-- Users without sign-up details (for example an admin made in the dashboard) get no patients row.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.raw_user_meta_data ? 'first_name' then
    insert into public.patients
      (id, email, first_name, last_name, phone, date_of_birth, sex, region, province, city, barangay)
    values (
      new.id,
      new.email,
      new.raw_user_meta_data ->> 'first_name',
      coalesce(new.raw_user_meta_data ->> 'last_name', ''),
      new.raw_user_meta_data ->> 'phone',
      nullif(new.raw_user_meta_data ->> 'date_of_birth', '')::date,
      nullif(new.raw_user_meta_data ->> 'sex', ''),
      new.raw_user_meta_data ->> 'region',
      new.raw_user_meta_data ->> 'province',
      new.raw_user_meta_data ->> 'city',
      new.raw_user_meta_data ->> 'barangay'
    );
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Book a slot for the logged-in patient in one transaction.
-- Same checks and error messages as the original process_appointment.php,
-- but the slot row is locked so two people cannot take the last seat at once.
create function public.book_appointment(p_service_id uuid, p_time_slot_id uuid)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_patient_id  uuid := auth.uid();
  v_patient     public.patients;
  v_slot        public.time_slots;
  v_service     public.services;
  v_doctor_name text;
  v_appointment public.appointments;
  v_payment_ref text;
begin
  if v_patient_id is null then
    raise exception 'Unauthorized. Please log in.';
  end if;

  select * into v_patient from public.patients where id = v_patient_id;

  select * into v_slot
  from public.time_slots
  where id = p_time_slot_id and is_available
  for update;
  if not found then
    raise exception 'Time slot is not available';
  end if;

  if v_slot.booked_count >= v_slot.max_patients then
    raise exception 'This time slot is fully booked';
  end if;

  if exists (
    select 1 from public.appointments
    where patient_id = v_patient_id and time_slot_id = p_time_slot_id and status <> 'cancelled'
  ) then
    raise exception 'You already have an appointment in this time slot';
  end if;

  select * into v_service from public.services where id = p_service_id;
  if not found then
    raise exception 'Service not found';
  end if;

  select name into v_doctor_name from public.doctors where id = v_slot.doctor_id;
  if not found then
    raise exception 'Doctor not found';
  end if;

  insert into public.appointments (patient_id, doctor_id, service_id, time_slot_id, status)
  values (v_patient_id, v_slot.doctor_id, p_service_id, p_time_slot_id, 'pending')
  returning * into v_appointment;

  insert into public.payments (appointment_id, amount, status)
  values (v_appointment.id, v_service.price, 'paid')
  returning payment_ref into v_payment_ref;

  update public.time_slots set booked_count = booked_count + 1 where id = p_time_slot_id;

  return json_build_object(
    'appointment_no', v_appointment.appointment_no,
    'payment_ref',    v_payment_ref,
    'amount',         v_service.price,
    'doctor_name',    v_doctor_name,
    'service_name',   v_service.name,
    'slot_date',      v_slot.slot_date,
    'start_time',     v_slot.start_time,
    'end_time',       v_slot.end_time,
    'patient_name',   coalesce(nullif(trim(v_patient.first_name || ' ' || v_patient.last_name), ''), '—'),
    'patient_email',  coalesce(v_patient.email, '—')
  );
end;
$$;

-- Give the seat back when an appointment is cancelled (and take it again if un-cancelled).
create function public.sync_slot_booked_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.status <> 'cancelled' and new.status = 'cancelled' then
    update public.time_slots set booked_count = greatest(booked_count - 1, 0) where id = new.time_slot_id;
  elsif old.status = 'cancelled' and new.status <> 'cancelled' then
    update public.time_slots set booked_count = booked_count + 1 where id = new.time_slot_id;
  end if;
  return new;
end;
$$;

create trigger on_appointment_status_change
  after update of status on public.appointments
  for each row execute function public.sync_slot_booked_count();

-- Create bookable slots: every active doctor, Monday to Friday, 08:00 to 17:00, 30 minutes each, 3 patients per slot.
-- Safe to run again; existing slots are kept. Run it monthly to keep the calendar filled:
--   select public.generate_time_slots(current_date, 60);
create function public.generate_time_slots(p_from date, p_days int)
returns int
language sql
security definer
set search_path = ''
as $$
  with inserted as (
    insert into public.time_slots (doctor_id, slot_date, start_time, end_time, max_patients)
    select d.id, day::date, t::time, (t + interval '30 minutes')::time, 3
    from public.doctors d
    cross join generate_series(p_from, p_from + p_days - 1, interval '1 day') as day
    cross join generate_series(timestamp '2000-01-01 08:00', timestamp '2000-01-01 16:30', interval '30 minutes') as t
    where d.status = 'active'
      and extract(isodow from day) between 1 and 5
    on conflict (doctor_id, slot_date, start_time) do nothing
    returning 1
  )
  select count(*)::int from inserted;
$$;

revoke execute on function public.book_appointment(uuid, uuid) from public, anon;
grant execute on function public.book_appointment(uuid, uuid) to authenticated;
revoke execute on function public.generate_time_slots(date, int) from public, anon, authenticated;
