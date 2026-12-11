-- MTUK Nagar Ride: traffic control v3 — compliance data and restricted zones.
--
-- Run AFTER traffic.sql, traffic-v2.sql and the app's backend/sql/ride-sharing.sql, in the
-- Supabase SQL editor. Safe to re-run. Additive only: the v2 functions keep working.
--
--   * traffic_all_drivers_v3(): v2 + licence expiry, passengers on board and Private/Sharing,
--     so the traffic panel can raise alerts (expired licence, over speed, ...) without opening
--     every driver.
--   * traffic_zones: no-entry and watch zones drawn by admins or traffic police (a circle with
--     optional daily hours). The panel shows which e-rickshaws are inside an active no-entry zone.
--     Zones are changed only through traffic_save_zone / traffic_delete_zone, which write the
--     audit log.

-- 1. Every provider with compliance data ---------------------------------------------------

create or replace function public.traffic_all_drivers_v3()
returns table (
  provider_id uuid,
  name text,
  phone text,
  vehicle_number text,
  vehicle_model text,
  verification_status text,
  lat double precision,
  lng double precision,
  heading real,
  speed real,
  updated_at timestamptz,
  is_live boolean,
  on_trip boolean,
  license_expiry date,
  ride_type text,
  passengers_on_board integer,
  open_trips integer
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.can_view_traffic() then
    raise exception 'You are not authorized.' using errcode = '42501';
  end if;

  return query
  select
    p.id,
    p.name,
    p.phone,
    p.vehicle_number,
    p.vehicle_model,
    p.verification_status::text,
    l.lat,
    l.lng,
    l.heading,
    l.speed,
    l.updated_at,
    coalesce(l.is_online and l.updated_at > now() - interval '10 minutes', false) as is_live,
    coalesce(t.open_trips, 0) > 0 as on_trip,
    a.license_expiry,
    t.ride_type,
    coalesce(t.on_board, 0)::integer as passengers_on_board,
    coalesce(t.open_trips, 0)::integer as open_trips
  from public.providers p
  left join public.driver_locations l on l.provider_id = p.id
  left join lateral (
    select pa.license_expiry
      from public.partner_applications pa
     where pa.user_id = p.id
        or (p.email <> '' and lower(pa.email) = lower(p.email))
     order by case pa.status when 'approved' then 0 when 'pending' then 1 else 2 end, pa.created_at desc
     limit 1
  ) a on true
  left join lateral (
    select count(*) as open_trips,
           -- Passengers in the vehicle right now (picked up, not yet dropped).
           sum(r.seats) filter (where r.status = 'ongoing') as on_board,
           case
             when count(*) = 0 then null
             when bool_or(r.ride_type = 'private') then 'private'
             else 'sharing'
           end as ride_type
      from public.rides r
     where r.driver_id = p.id
       and r.status in ('accepted', 'arriving', 'ongoing')
       and r.created_at > now() - interval '24 hours'
  ) t on true
  order by
    coalesce(l.is_online and l.updated_at > now() - interval '10 minutes', false) desc,
    l.updated_at desc nulls last,
    p.name
  limit 2000;
end;
$$;

revoke all on function public.traffic_all_drivers_v3() from public, anon;
grant execute on function public.traffic_all_drivers_v3() to authenticated;

-- 2. Restricted zones ------------------------------------------------------------------------

create table if not exists public.traffic_zones (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  -- no_entry: e-rickshaws must not be inside while active. watch: count e-rickshaws only.
  kind text not null default 'no_entry',
  lat double precision not null,
  lng double precision not null,
  radius_m integer not null,
  -- Daily hours in India time; both null = all day. from > to means overnight (22:00–06:00).
  active_from time,
  active_to time,
  note text not null default '',
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint traffic_zones_kind_check check (kind in ('no_entry', 'watch')),
  constraint traffic_zones_radius_check check (radius_m between 30 and 5000),
  constraint traffic_zones_hours_check check ((active_from is null) = (active_to is null))
);

alter table public.traffic_zones enable row level security;

drop policy if exists "traffic_zones read" on public.traffic_zones;
create policy "traffic_zones read"
  on public.traffic_zones
  for select
  to authenticated
  using ((select public.can_view_traffic()));

revoke insert, update, delete on public.traffic_zones from anon, authenticated;
grant select on public.traffic_zones to authenticated;

create or replace function public.traffic_save_zone(
  p_id uuid,
  p_name text,
  p_kind text,
  p_lat double precision,
  p_lng double precision,
  p_radius_m integer,
  p_active_from time,
  p_active_to time,
  p_note text
)
returns public.traffic_zones
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_zone public.traffic_zones;
  v_name text := left(btrim(coalesce(p_name, '')), 80);
begin
  if not public.can_view_traffic() then
    raise exception 'You are not authorized.' using errcode = '42501';
  end if;
  if length(v_name) < 2 then
    raise exception 'Give the zone a name.' using errcode = '22023';
  end if;
  if p_lat is null or p_lng is null or abs(p_lat) > 90 or abs(p_lng) > 180 then
    raise exception 'Choose the zone centre on the map.' using errcode = '22023';
  end if;

  if p_id is null then
    insert into public.traffic_zones (name, kind, lat, lng, radius_m, active_from, active_to, note, created_by)
    values (v_name, p_kind, p_lat, p_lng, p_radius_m, p_active_from, p_active_to,
            left(coalesce(p_note, ''), 300), auth.uid())
    returning * into v_zone;
  else
    update public.traffic_zones
       set name = v_name,
           kind = p_kind,
           lat = p_lat,
           lng = p_lng,
           radius_m = p_radius_m,
           active_from = p_active_from,
           active_to = p_active_to,
           note = left(coalesce(p_note, ''), 300),
           updated_at = now()
     where id = p_id
    returning * into v_zone;
    if not found then
      raise exception 'Zone not found.' using errcode = 'P0002';
    end if;
  end if;

  insert into public.admin_audit_log (admin_id, admin_email, action, target_type, target_id, details)
  values (
    auth.uid(),
    coalesce(auth.jwt() ->> 'email', ''),
    'traffic.zone_saved',
    'traffic_zone',
    v_zone.id::text,
    jsonb_build_object('name', v_zone.name, 'kind', v_zone.kind, 'radius_m', v_zone.radius_m, 'new', p_id is null)
  );
  return v_zone;
end;
$$;

create or replace function public.traffic_delete_zone(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text;
begin
  if not public.can_view_traffic() then
    raise exception 'You are not authorized.' using errcode = '42501';
  end if;
  delete from public.traffic_zones where id = p_id returning name into v_name;
  if v_name is null then
    raise exception 'Zone not found.' using errcode = 'P0002';
  end if;
  insert into public.admin_audit_log (admin_id, admin_email, action, target_type, target_id, details)
  values (
    auth.uid(),
    coalesce(auth.jwt() ->> 'email', ''),
    'traffic.zone_deleted',
    'traffic_zone',
    p_id::text,
    jsonb_build_object('name', v_name)
  );
end;
$$;

revoke all on function public.traffic_save_zone(uuid, text, text, double precision, double precision, integer, time, time, text) from public, anon;
revoke all on function public.traffic_delete_zone(uuid) from public, anon;
grant execute on function public.traffic_save_zone(uuid, text, text, double precision, double precision, integer, time, time, text) to authenticated;
grant execute on function public.traffic_delete_zone(uuid) to authenticated;
