-- MTUK Nagar Ride: partner KYC without date of birth, PAN (number + card) and vehicle RC.
--
-- Run AFTER supabase/partner-kyc.sql, in the Supabase SQL editor. Safe to re-run.
-- Function signatures stay the same, so existing grants keep working. The dob, pan_number,
-- pan_path and rc_path columns are kept (old applications still have them) but are no
-- longer required.

-- 1. Original document attach: RC is now optional ------------------------------------------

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
  v_rc text := btrim(coalesce(p_rc_path, ''));
begin
  if p_id is null
     or btrim(coalesce(p_license_path, '')) = ''
     or btrim(coalesce(p_photo_path, '')) = ''
     or btrim(coalesce(p_id_path, '')) = '' then
    raise exception 'Upload the driving licence, vehicle photo and ID.' using errcode = '22023';
  end if;
  if split_part(p_license_path, '/', 1) is distinct from p_id::text
     or (v_rc <> '' and split_part(v_rc, '/', 1) is distinct from p_id::text)
     or split_part(p_photo_path, '/', 1) is distinct from p_id::text
     or split_part(p_id_path, '/', 1) is distinct from p_id::text then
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
  set license_path = p_license_path,
      rc_path = v_rc,
      photo_path = p_photo_path,
      id_path = p_id_path
  where id = p_id;
end;
$$;

-- 2. KYC submit: no date of birth or PAN number ----------------------------------------------

create or replace function public.submit_partner_kyc(
  p_name text,
  p_phone text,
  p_email text,
  p_city text,
  p_address text,
  p_pincode text,
  p_dob date,
  p_aadhaar_last4 text,
  p_pan_number text,
  p_vehicle_number text,
  p_vehicle_model text,
  p_license_number text,
  p_license_expiry date,
  p_message text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_address text := left(btrim(coalesce(p_address, '')), 300);
  v_pincode text := regexp_replace(coalesce(p_pincode, ''), '\D', '', 'g');
  v_aadhaar text := regexp_replace(coalesce(p_aadhaar_last4, ''), '\D', '', 'g');
begin
  if length(v_address) < 10 then
    raise exception 'Enter your full address.' using errcode = '22023';
  end if;
  if v_pincode !~ '^[1-9][0-9]{5}$' then
    raise exception 'Enter a valid 6-digit pincode.' using errcode = '22023';
  end if;
  if v_aadhaar !~ '^[0-9]{4}$' then
    raise exception 'Enter a valid Aadhaar number.' using errcode = '22023';
  end if;
  if p_license_expiry is null or p_license_expiry < current_date then
    raise exception 'Your driving licence has expired. Renew it before applying.' using errcode = '22023';
  end if;

  v_id := public.submit_partner_application(
    p_name, p_phone, p_email, p_city, p_vehicle_number, p_vehicle_model, p_license_number, p_message
  );

  update public.partner_applications
  set address = v_address,
      pincode = v_pincode,
      aadhaar_last4 = v_aadhaar,
      license_expiry = p_license_expiry
  where id = v_id;

  return v_id;
end;
$$;

-- 3. KYC attach: no PAN card --------------------------------------------------------------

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
begin
  if btrim(coalesce(p_aadhaar_back_path, '')) = ''
     or btrim(coalesce(p_selfie_path, '')) = '' then
    raise exception 'Upload the Aadhaar back side and live photo.' using errcode = '22023';
  end if;
  if split_part(p_aadhaar_back_path, '/', 1) is distinct from p_id::text
     or split_part(p_selfie_path, '/', 1) is distinct from p_id::text then
    raise exception 'Document upload did not match this application.' using errcode = '22023';
  end if;

  -- Checks the original documents and that the application is still pending.
  perform public.attach_partner_documents(p_id, p_license_path, p_rc_path, p_photo_path, p_id_path);

  update public.partner_applications
  set aadhaar_back_path = p_aadhaar_back_path,
      selfie_path = p_selfie_path
  where id = p_id;
end;
$$;
