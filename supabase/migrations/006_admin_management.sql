-- Happy Care Clinic: what the admin management pages need.

-- Appointments page: admins can mark a patient as a no-show. The seat stays taken (only 'cancelled' frees it).
alter table public.appointments drop constraint appointments_status_check;
alter table public.appointments add constraint appointments_status_check
  check (status in ('pending', 'confirmed', 'cancelled', 'completed', 'no_show'));

-- Appointments page: admins change payment status. Every existing row is 'paid' (book_appointment).
alter table public.payments add constraint payments_status_check
  check (status in ('pending', 'paid', 'refunded'));
create policy "Admins update payments" on public.payments
  for update using (public.is_admin()) with check (public.is_admin());
grant update (status) on public.payments to authenticated;

-- Settings page: admins generate slots from the browser. Same body as 002, plus an admin check,
-- because the function is security definer and would otherwise let any user insert slots.
create or replace function public.generate_time_slots(p_from date, p_days int)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count int;
begin
  if not public.is_admin() then
    raise exception 'Only admins can generate time slots';
  end if;
  if p_days is null or p_days < 1 or p_days > 366 then
    raise exception 'Days must be between 1 and 366';
  end if;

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
  select count(*)::int into v_count from inserted;
  return v_count;
end;
$$;

revoke execute on function public.generate_time_slots(date, int) from public, anon;
grant execute on function public.generate_time_slots(date, int) to authenticated;
