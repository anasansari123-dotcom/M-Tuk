-- SOS alerts to the MTUK desk + live trip tracking links for family.
-- Run once in the Supabase SQL editor, after rides.sql, ride-sharing.sql, admin.sql and traffic.sql.
-- Safe to run again.
--
-- 1. sos_alerts: a passenger or captain presses SOS in the app -> raise_sos() saves who, which
--    ride and where. Admins see it instantly (Realtime) and acknowledge / resolve it.
-- 2. ride_shares: "Share trip" creates a secret link (/track/<token>) that shows the ride and the
--    e-rickshaw's live position to anyone who has the link, until the ride ends (max 12 hours).
--    No phone numbers, OTP or account ids are ever returned by the link.

-- 1. SOS alerts -----------------------------------------------------------------------------

create table if not exists public.sos_alerts (
  id uuid primary key default gen_random_uuid(),
  ride_id uuid references public.rides (id) on delete set null,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('passenger', 'driver')),
  name text not null default '',
  phone text not null default '',
  lat double precision,
  lng double precision,
  accuracy real,
  status text not null default 'open' check (status in ('open', 'acknowledged', 'resolved')),
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  acknowledged_at timestamptz,
  acknowledged_by uuid references auth.users (id) on delete set null,
  resolved_at timestamptz,
  resolved_by uuid references auth.users (id) on delete set null
);

create index if not exists sos_alerts_status_created_idx on public.sos_alerts (status, created_at desc);
create index if not exists sos_alerts_created_idx on public.sos_alerts (created_at desc);
create index if not exists sos_alerts_user_idx on public.sos_alerts (user_id, created_at desc);

alter table public.sos_alerts enable row level security;

drop policy if exists "sos_alerts admins read" on public.sos_alerts;
create policy "sos_alerts admins read"
  on public.sos_alerts
  for select
  to authenticated
  using ((select public.is_admin()) or user_id = (select auth.uid()));

-- Rows are written only through the functions below.
revoke insert, update, delete on public.sos_alerts from anon, authenticated;

-- Called by the app. Pressing SOS again within 10 minutes updates the same open alert (new
-- location) instead of creating a new one. Returns the alert id.
create or replace function public.raise_sos(
  p_ride_id uuid default null,
  p_lat double precision default null,
  p_lng double precision default null,
  p_accuracy real default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_role text;
  v_name text := '';
  v_phone text := '';
  v_ride public.rides;
  v_ride_id uuid := null;
  v_lat double precision := p_lat;
  v_lng double precision := p_lng;
  v_id uuid;
begin
  if v_uid is null then
    raise exception 'Sign in required.' using errcode = '42501';
  end if;
  if v_lat is null or v_lng is null or v_lat not between -90 and 90 or v_lng not between -180 and 180 then
    v_lat := null;
    v_lng := null;
  end if;

  if p_ride_id is not null then
    select * into v_ride from public.rides where id = p_ride_id;
    if found and v_ride.passenger_id = v_uid then
      v_role := 'passenger';
      v_ride_id := v_ride.id;
      v_name := v_ride.passenger_name;
      v_phone := v_ride.passenger_phone;
    elsif found and v_ride.driver_id = v_uid then
      v_role := 'driver';
      v_ride_id := v_ride.id;
      v_name := coalesce(v_ride.driver_name, '');
      v_phone := coalesce(v_ride.driver_phone, '');
    end if;
  end if;

  if v_role is null then
    select 'driver', name, phone into v_role, v_name, v_phone from public.providers where id = v_uid;
    if not found then
      select 'passenger', name, phone into v_role, v_name, v_phone from public.passengers where id = v_uid;
    end if;
    if v_role is null then
      v_role := 'passenger';
    end if;
  end if;

  select id into v_id
  from public.sos_alerts
  where user_id = v_uid
    and status <> 'resolved'
    and created_at > now() - interval '10 minutes'
  order by created_at desc
  limit 1;

  if v_id is not null then
    update public.sos_alerts
    set lat = coalesce(v_lat, lat),
        lng = coalesce(v_lng, lng),
        accuracy = coalesce(p_accuracy, accuracy),
        ride_id = coalesce(v_ride_id, ride_id),
        updated_at = now()
    where id = v_id;
    return v_id;
  end if;

  insert into public.sos_alerts (ride_id, user_id, role, name, phone, lat, lng, accuracy)
  values (v_ride_id, v_uid, v_role, coalesce(v_name, ''), coalesce(v_phone, ''), v_lat, v_lng, p_accuracy)
  returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.raise_sos(uuid, double precision, double precision, real) from public, anon;
grant execute on function public.raise_sos(uuid, double precision, double precision, real) to authenticated;

-- Admin desk: acknowledge ("we are on it") or resolve, with a note. Recorded in the audit log.
create or replace function public.admin_update_sos(p_id uuid, p_status text, p_note text default '')
returns public.sos_alerts
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_before text;
  v_note text := left(btrim(coalesce(p_note, '')), 500);
  v_row public.sos_alerts;
begin
  if not public.is_admin() then
    raise exception 'You are not authorized.' using errcode = '42501';
  end if;
  if p_status not in ('acknowledged', 'resolved') then
    raise exception 'Unknown status.' using errcode = '22023';
  end if;

  select status into v_before from public.sos_alerts where id = p_id for update;
  if not found then
    raise exception 'SOS alert not found.' using errcode = 'P0002';
  end if;
  if v_before = 'resolved' then
    raise exception 'This SOS alert is already resolved.' using errcode = '55000';
  end if;

  update public.sos_alerts
  set status = p_status,
      note = case when v_note = '' then note else v_note end,
      updated_at = now(),
      acknowledged_at = coalesce(acknowledged_at, now()),
      acknowledged_by = coalesce(acknowledged_by, auth.uid()),
      resolved_at = case when p_status = 'resolved' then now() else resolved_at end,
      resolved_by = case when p_status = 'resolved' then auth.uid() else resolved_by end
  where id = p_id
  returning * into v_row;

  insert into public.admin_audit_log (admin_id, admin_email, action, target_type, target_id, details)
  values (
    auth.uid(),
    coalesce(auth.jwt() ->> 'email', ''),
    'sos.' || p_status,
    'sos',
    p_id::text,
    jsonb_build_object('from', v_before, 'note', v_note)
  );

  return v_row;
end;
$$;

revoke all on function public.admin_update_sos(uuid, text, text) from public, anon;
grant execute on function public.admin_update_sos(uuid, text, text) to authenticated;

do $$
begin
  alter publication supabase_realtime add table public.sos_alerts;
exception
  when duplicate_object then null;
end $$;

-- 2. Live trip links ------------------------------------------------------------------------

create table if not exists public.ride_shares (
  token text primary key,
  ride_id uuid not null references public.rides (id) on delete cascade,
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index if not exists ride_shares_ride_idx on public.ride_shares (ride_id, created_by);

alter table public.ride_shares enable row level security;
-- No policies: links are created and read only through the functions below.
revoke all on public.ride_shares from anon, authenticated;

-- Passenger or captain of an open ride gets a share token (the same one again while it is valid).
create or replace function public.create_ride_share(p_ride_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_token text;
begin
  if v_uid is null then
    raise exception 'Sign in required.' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.rides
    where id = p_ride_id
      and (passenger_id = v_uid or driver_id = v_uid)
      and status in ('requested', 'accepted', 'arriving', 'ongoing')
  ) then
    raise exception 'Only an open ride of your own can be shared.' using errcode = '42501';
  end if;

  select token into v_token
  from public.ride_shares
  where ride_id = p_ride_id and created_by = v_uid and expires_at > now() + interval '1 hour'
  order by created_at desc
  limit 1;
  if v_token is not null then
    return v_token;
  end if;

  -- 122 random bits; unguessable, and short enough for an SMS.
  v_token := replace(gen_random_uuid()::text, '-', '');
  insert into public.ride_shares (token, ride_id, created_by, expires_at)
  values (v_token, p_ride_id, v_uid, now() + interval '12 hours');
  return v_token;
end;
$$;

revoke all on function public.create_ride_share(uuid) from public, anon;
grant execute on function public.create_ride_share(uuid) to authenticated;

-- Public: what the /track/<token> page may show. First names only, no phones, no OTP.
-- The e-rickshaw position is included only while the ride is open and the fix is fresh.
create or replace function public.shared_ride(p_token text)
returns table (
  status text,
  ride_type text,
  pickup text,
  pickup_lat double precision,
  pickup_lng double precision,
  dropoff text,
  drop_lat double precision,
  drop_lng double precision,
  passenger_first_name text,
  driver_first_name text,
  vehicle_number text,
  vehicle_model text,
  created_at timestamptz,
  updated_at timestamptz,
  driver_lat double precision,
  driver_lng double precision,
  driver_heading real,
  driver_updated_at timestamptz,
  expires_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    r.status,
    r.ride_type,
    r.pickup,
    r.pickup_lat,
    r.pickup_lng,
    r.dropoff,
    r.drop_lat,
    r.drop_lng,
    split_part(btrim(r.passenger_name), ' ', 1),
    split_part(btrim(coalesce(r.driver_name, '')), ' ', 1),
    r.vehicle_number,
    r.vehicle_model,
    r.created_at,
    r.updated_at,
    l.lat,
    l.lng,
    l.heading,
    l.updated_at,
    s.expires_at
  from public.ride_shares s
  join public.rides r on r.id = s.ride_id
  left join public.driver_locations l
    on l.provider_id = r.driver_id
   and r.status in ('accepted', 'arriving', 'ongoing')
   and l.updated_at > now() - interval '2 minutes'
  where s.token = p_token
    and length(p_token) = 32
    and s.expires_at > now();
$$;

revoke all on function public.shared_ride(text) from public;
grant execute on function public.shared_ride(text) to anon, authenticated;
