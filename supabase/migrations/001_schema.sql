-- Happy Care Clinic: core tables.
-- Rebuilt from the original PHP app (the old Supabase project was deleted).

create table public.departments (
  id   uuid primary key default gen_random_uuid(),
  name text not null unique
);

create table public.services (
  id            uuid primary key default gen_random_uuid(),
  name          text not null unique,          -- the booking page looks services up by name
  description   text,
  price         numeric(10, 2) not null default 0 check (price >= 0),
  status        text not null default 'active' check (status in ('active', 'inactive')),
  department_id uuid references public.departments (id),
  created_at    timestamptz not null default now()
);

create table public.doctors (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  specialty     text not null,
  email         text,
  phone         text,
  schedule      text,
  status        text not null default 'active' check (status in ('active', 'inactive')),
  department_id uuid references public.departments (id),
  created_at    timestamptz not null default now()
);
create index doctors_department_id_idx on public.doctors (department_id);

-- One row per patient account, created by the on_auth_user_created trigger (002).
create table public.patients (
  id            uuid primary key references auth.users (id) on delete cascade,
  email         text not null,
  first_name    text not null,
  last_name     text not null,
  phone         text,
  date_of_birth date,
  sex           text check (sex in ('male', 'female')),
  region        text,
  province      text,
  city          text,
  barangay      text,
  address       text,
  status        text not null default 'active' check (status in ('active', 'inactive')),
  created_at    timestamptz not null default now()
);

-- The admin pages read "profiles"; it is the same data as patients.
create view public.profiles with (security_invoker = true) as
select id,
       first_name || ' ' || last_name as full_name,
       email,
       phone,
       date_of_birth as birthday,
       status
from public.patients;

create table public.time_slots (
  id           uuid primary key default gen_random_uuid(),
  doctor_id    uuid not null references public.doctors (id) on delete cascade,
  slot_date    date not null,
  start_time   time not null,
  end_time     time not null,
  max_patients int not null default 3 check (max_patients > 0),
  booked_count int not null default 0 check (booked_count >= 0),
  is_available boolean not null default true,
  unique (doctor_id, slot_date, start_time),
  check (end_time > start_time)
);
create index time_slots_slot_date_idx on public.time_slots (slot_date, start_time);

-- What the booking calendar shows: available / limited / booked and seats left.
create view public.time_slots_status with (security_invoker = true) as
select id,
       doctor_id,
       slot_date,
       start_time,
       end_time,
       greatest(max_patients - booked_count, 0) as remaining,
       case
         when not is_available or booked_count >= max_patients then 'booked'
         when max_patients > 1 and max_patients - booked_count = 1 then 'limited'
         else 'available'
       end as status
from public.time_slots;

create sequence public.appointment_no_seq;

create table public.appointments (
  id             uuid primary key default gen_random_uuid(),
  appointment_no text not null unique
                 default 'APT-' || lpad(nextval('public.appointment_no_seq')::text, 6, '0'),
  patient_id     uuid not null references public.patients (id) on delete cascade,
  doctor_id      uuid not null references public.doctors (id),
  service_id     uuid not null references public.services (id),
  time_slot_id   uuid not null references public.time_slots (id),
  status         text not null default 'pending'
                 check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
  notes          text,
  created_at     timestamptz not null default now()
);
-- A patient can hold only one active booking per slot.
create unique index appointments_patient_slot_uq
  on public.appointments (patient_id, time_slot_id) where status <> 'cancelled';
create index appointments_patient_id_idx on public.appointments (patient_id, created_at desc);
create index appointments_created_at_idx on public.appointments (created_at desc);

create table public.payments (
  id             uuid primary key default gen_random_uuid(),
  payment_ref    text not null unique
                 default 'PAY-' || upper(substr(md5(gen_random_uuid()::text), 1, 10)),
  appointment_id uuid not null references public.appointments (id) on delete cascade,
  amount         numeric(10, 2) not null check (amount >= 0),
  status         text not null default 'paid',
  payment_method text not null default 'cash',
  created_at     timestamptz not null default now()
);
create index payments_appointment_id_idx on public.payments (appointment_id);
