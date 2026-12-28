-- Account deletion desk + data retention (what the website privacy policy promises).
--
-- Run in the Supabase SQL editor after e-ride/backend/sql/account-deletion.sql. Safe to re-run.
-- Running this file deletes nobody. It only:
--   * lets a passenger or captain with past rides be deleted (their rides stay, without the name),
--   * adds the functions used by the admin page /deletion-requests,
--   * removes finished rides older than 3 years, once a day.

-- 1. Rides survive account deletion, without the person ------------------------------------------
alter table public.rides alter column passenger_id drop not null;

do $$
declare
  c record;
begin
  -- Replace the old links (delete the rides / block the delete) whatever their names are.
  for c in
    select con.conname
      from pg_constraint con
     where con.conrelid = 'public.rides'::regclass
       and con.contype = 'f'
       and con.confrelid = 'auth.users'::regclass
  loop
    execute format('alter table public.rides drop constraint %I', c.conname);
  end loop;
end $$;

alter table public.rides
  add constraint rides_passenger_id_fkey foreign key (passenger_id) references auth.users (id) on delete set null,
  add constraint rides_driver_id_fkey foreign key (driver_id) references auth.users (id) on delete set null;

-- 2. Admins may remove partner documents ---------------------------------------------------------
drop policy if exists "partner documents admins delete" on storage.objects;
create policy "partner documents admins delete"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'partner-documents' and (select public.is_admin()));

-- 3. Requests waiting for the admin --------------------------------------------------------------
create or replace function public.admin_deletion_requests()
returns table (
  user_id uuid,
  email text,
  name text,
  role text,
  reason text,
  requested_at timestamptz,
  open_rides integer,
  is_staff boolean
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'You are not authorized.' using errcode = '42501';
  end if;
  return query
  select
    d.user_id,
    coalesce(u.email, d.email, '')::text,
    coalesce(u.raw_user_meta_data ->> 'name', '')::text,
    (case when u.raw_user_meta_data ->> 'role' = 'driver' then 'driver' else 'passenger' end)::text,
    coalesce(d.reason, '')::text,
    d.requested_at,
    (select count(*)::integer from public.rides r
      where (r.passenger_id = d.user_id or r.driver_id = d.user_id)
        and r.status in ('requested', 'accepted', 'arriving', 'ongoing')),
    exists (select 1 from public.admin_users a where a.user_id = d.user_id)
      or exists (select 1 from public.traffic_officers t where t.user_id = d.user_id)
  from public.account_deletion_requests d
  join auth.users u on u.id = d.user_id
  where d.status = 'pending'
  order by d.requested_at;
end;
$$;

-- A request that came by email, phone or WhatsApp: the admin adds it here after checking it is
-- really the account owner.
create or replace function public.admin_add_deletion_request(p_email text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid;
begin
  if not public.is_admin() then
    raise exception 'You are not authorized.' using errcode = '42501';
  end if;
  select id into v_user from auth.users where lower(email) = lower(btrim(p_email));
  if v_user is null then
    raise exception 'No account uses this email.' using errcode = 'P0002';
  end if;
  insert into public.account_deletion_requests (user_id, email, reason)
  values (v_user, lower(btrim(p_email)), 'Added by the MTUK team')
  on conflict (user_id) do update
    set status = 'pending', requested_at = now(), handled_at = null
    where public.account_deletion_requests.status <> 'pending';
  insert into public.admin_audit_log (admin_id, admin_email, action, target_type, target_id)
  values (auth.uid(), coalesce(auth.jwt() ->> 'email', ''), 'account.deletion_requested', 'account', v_user::text);
end;
$$;

-- Checks shared by the two steps below. Not callable from outside.
create or replace function public.assert_account_deletable(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'You are not authorized.' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.account_deletion_requests where user_id = p_user_id and status = 'pending'
  ) then
    raise exception 'This account has no waiting deletion request.' using errcode = 'P0002';
  end if;
  if exists (select 1 from public.admin_users where user_id = p_user_id)
     or exists (select 1 from public.traffic_officers where user_id = p_user_id) then
    raise exception 'This is an admin or traffic police account. Remove that access first.' using errcode = '55000';
  end if;
  if exists (
    select 1 from public.rides
     where (passenger_id = p_user_id or driver_id = p_user_id)
       and status in ('requested', 'accepted', 'arriving', 'ongoing')
  ) then
    raise exception 'This account has an open ride. Finish or cancel it first.' using errcode = '55000';
  end if;
end;
$$;

-- Step 1: folders in the partner-documents bucket to empty (files go through the Storage API).
create or replace function public.admin_deletion_folders(p_user_id uuid)
returns setof uuid
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.assert_account_deletable(p_user_id);
  return query
  select a.id
    from public.partner_applications a
    join auth.users u on u.id = p_user_id
   where a.user_id = p_user_id or (u.email <> '' and lower(a.email) = lower(u.email));
end;
$$;

-- Step 2: delete the account and its personal data. Ride and fare records stay without the person.
create or replace function public.admin_delete_account(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text;
begin
  perform public.assert_account_deletable(p_user_id);
  select lower(coalesce(email, '')) into v_email from auth.users where id = p_user_id;

  update public.rides
     set passenger_name = 'Deleted user', passenger_phone = '', otp = '', cancel_reason = null
   where passenger_id = p_user_id;
  update public.rides
     set driver_name = 'Deleted driver', driver_phone = null, vehicle_number = null, vehicle_model = null
   where driver_id = p_user_id;

  update public.admin_audit_log
     set details = '{}'::jsonb
   where target_id = p_user_id::text
      or target_id in (
        select a.id::text from public.partner_applications a
         where a.user_id = p_user_id or (v_email <> '' and lower(a.email) = v_email)
      );
  delete from public.partner_applications
   where user_id = p_user_id or (v_email <> '' and lower(email) = v_email);
  delete from public.contact_messages where v_email <> '' and lower(email) = v_email;
  delete from public.app_feedback where user_id = p_user_id;

  -- Profile, sessions, push tokens, saved location, ratings, SOS alerts, trip links and the
  -- request itself go with the login (ON DELETE CASCADE).
  delete from auth.users where id = p_user_id;

  insert into public.admin_audit_log (admin_id, admin_email, action, target_type, target_id)
  values (auth.uid(), coalesce(auth.jwt() ->> 'email', ''), 'account.deleted', 'account', p_user_id::text);
end;
$$;

-- 4. Rejected applications: the policy says "deleted within 6 months", so they are due after 5 ----
create or replace function public.admin_expired_applications()
returns setof uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'You are not authorized.' using errcode = '42501';
  end if;
  return query
  select id from public.partner_applications
   where status = 'rejected' and coalesce(reviewed_at, created_at) < now() - interval '5 months'
   order by created_at
   limit 100;
end;
$$;

create or replace function public.admin_delete_expired_application(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'You are not authorized.' using errcode = '42501';
  end if;
  delete from public.partner_applications
   where id = p_id and status = 'rejected' and coalesce(reviewed_at, created_at) < now() - interval '5 months';
  if not found then
    raise exception 'This application is not due for deletion.' using errcode = 'P0002';
  end if;
  update public.admin_audit_log set details = '{}'::jsonb where target_id = p_id::text;
end;
$$;

-- 5. Finished rides older than 3 years -------------------------------------------------------------
create or replace function public.delete_expired_rides()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  delete from public.rides
   where created_at < now() - interval '3 years'
     and status in ('completed', 'cancelled');
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

-- 6. Who may call what -----------------------------------------------------------------------------
revoke all on function public.admin_deletion_requests() from public, anon;
revoke all on function public.admin_add_deletion_request(text) from public, anon;
revoke all on function public.assert_account_deletable(uuid) from public, anon, authenticated;
revoke all on function public.admin_deletion_folders(uuid) from public, anon;
revoke all on function public.admin_delete_account(uuid) from public, anon;
revoke all on function public.admin_expired_applications() from public, anon;
revoke all on function public.admin_delete_expired_application(uuid) from public, anon;
revoke all on function public.delete_expired_rides() from public, anon, authenticated;
grant execute on function public.admin_deletion_requests() to authenticated;
grant execute on function public.admin_add_deletion_request(text) to authenticated;
grant execute on function public.admin_deletion_folders(uuid) to authenticated;
grant execute on function public.admin_delete_account(uuid) to authenticated;
grant execute on function public.admin_expired_applications() to authenticated;
grant execute on function public.admin_delete_expired_application(uuid) to authenticated;

do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('delete-expired-rides', '40 21 * * *', 'select public.delete_expired_rides();');
  else
    raise notice 'pg_cron is off: old rides will not be removed automatically.';
  end if;
end $$;

notify pgrst, 'reload schema';
