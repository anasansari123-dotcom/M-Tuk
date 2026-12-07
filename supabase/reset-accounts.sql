-- Removes every account (passengers, service providers, traffic officers, anyone else) from the
-- app and the website, keeping ONLY the admins listed in public.admin_users.
-- Cannot be undone. Run in the Supabase SQL editor of the MTUK project, one step at a time.


-- =====================================================================
-- STEP 1: PREVIEW ONLY (deletes nothing). Check the list before step 2.
-- =====================================================================
select
  u.email,
  u.raw_user_meta_data ->> 'name' as name,
  case when a.user_id is not null then 'KEEP (admin)' else 'DELETE' end as action,
  u.created_at
from auth.users u
left join public.admin_users a on a.user_id = u.id
order by action desc, u.created_at;


-- =====================================================================
-- STEP 2: DELETE. Stops by itself (deletes nothing) unless exactly 2 admins exist.
-- =====================================================================
begin;

do $$
declare
  admin_count integer;
  admin_accounts integer;
begin
  select count(*) into admin_count from public.admin_users;
  select count(*) into admin_accounts
    from auth.users u join public.admin_users a on a.user_id = u.id;
  if admin_count <> 2 or admin_accounts <> 2 then
    raise exception 'Stopped: expected 2 admin accounts, found % (with login: %). Nothing was deleted.',
      admin_count, admin_accounts;
  end if;
end $$;

-- Rides first: rides.driver_id has no ON DELETE, so it would block deleting drivers.
delete from public.rides;

-- Every non-admin login. passengers, providers, traffic_officers, driver_locations and the
-- users' sessions go with it (ON DELETE CASCADE).
delete from auth.users u
where not exists (select 1 from public.admin_users a where a.user_id = u.id);

-- Partner applications submitted by the deleted users (their user_id is now empty).
delete from public.partner_applications where user_id is null;

commit;


-- =====================================================================
-- STEP 3: CHECK. Should show only the 2 admins and 0 everywhere else.
-- =====================================================================
select
  (select count(*) from auth.users)                   as logins_left,
  (select count(*) from public.admin_users)           as admins,
  (select count(*) from public.passengers)            as passengers,
  (select count(*) from public.providers)             as providers,
  (select count(*) from public.rides)                 as rides,
  (select count(*) from public.partner_applications)  as partner_applications;
