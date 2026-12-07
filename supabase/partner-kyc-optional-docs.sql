-- MTUK Nagar Ride: only the live photo (selfie) is required on the partner application.
-- Aadhaar front/back, driving licence and vehicle photo become optional uploads.
--
-- Run AFTER supabase/partner-kyc-lite.sql, in the Supabase SQL editor. Safe to re-run.
-- Function signatures stay the same, so the existing grants keep working.

-- 1. Original document attach: every file optional, but any path given must belong to this
--    application's folder.
create or replace function public.attach_partner_documents(
  p_id uuid,
  p_license_path text,
  p_rc_path text,
  p_photo_path text,
  p_id_path text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text;
  v_license text := btrim(coalesce(p_license_path, ''));
  v_rc text := btrim(coalesce(p_rc_path, ''));
  v_photo text := btrim(coalesce(p_photo_path, ''));
  v_id_doc text := btrim(coalesce(p_id_path, ''));
begin
  if p_id is null then
    raise exception 'Application not found.' using errcode = '22023';
  end if;
  if (v_license <> '' and split_part(v_license, '/', 1) is distinct from p_id::text)
     or (v_rc <> '' and split_part(v_rc, '/', 1) is distinct from p_id::text)
     or (v_photo <> '' and split_part(v_photo, '/', 1) is distinct from p_id::text)
     or (v_id_doc <> '' and split_part(v_id_doc, '/', 1) is distinct from p_id::text) then
    raise exception 'Document upload did not match this application.' using errcode = '22023';
  end if;

  select status into v_status
  from public.partner_applications
  where id = p_id
  for update;
  if not found then
    raise exception 'Application not found.' using errcode = 'P0002';
  end if;
  if v_status is distinct from 'pending' then
    raise exception 'This application can no longer be updated.' using errcode = '55000';
  end if;

  update public.partner_applications
  set license_path = v_license,
      rc_path = v_rc,
      photo_path = v_photo,
      id_path = v_id_doc
  where id = p_id;
end;
$$;

-- 2. KYC attach: only the live photo is required.
create or replace function public.attach_partner_kyc_documents(
  p_id uuid,
  p_license_path text,
  p_rc_path text,
  p_photo_path text,
  p_id_path text,
  p_aadhaar_back_path text,
  p_pan_path text,
  p_selfie_path text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_back text := btrim(coalesce(p_aadhaar_back_path, ''));
  v_selfie text := btrim(coalesce(p_selfie_path, ''));
begin
  if v_selfie = '' then
    raise exception 'Take a live photo with your camera.' using errcode = '22023';
  end if;
  if split_part(v_selfie, '/', 1) is distinct from p_id::text
     or (v_back <> '' and split_part(v_back, '/', 1) is distinct from p_id::text) then
    raise exception 'Document upload did not match this application.' using errcode = '22023';
  end if;

  -- Checks the optional documents and that the application is still pending.
  perform public.attach_partner_documents(p_id, p_license_path, p_rc_path, p_photo_path, p_id_path);

  update public.partner_applications
  set aadhaar_back_path = v_back,
      selfie_path = v_selfie
  where id = p_id;
end;
$$;
