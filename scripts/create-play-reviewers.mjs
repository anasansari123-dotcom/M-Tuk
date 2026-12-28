// Creates (or resets) the two demo accounts Google Play reviewers sign in with:
//   passenger -> MTUK Nagar Ride, captain (already approved) -> MTUK Captain.
// Only these two emails are ever touched. Run again to get new passwords.
//
// Needs SUPABASE_SERVICE_ROLE_KEY, NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.
import { randomInt } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL)?.trim();
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
if (!url || !publishableKey || !serviceRoleKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(1);
}

// MTUK's own support number, so nobody else gets a call from a test ride.
const PHONE = '8979869805';
const accounts = [
  { app: 'MTUK Nagar Ride', email: 'playreview.passenger@mtuk.in', metadata: { name: 'Play Review Passenger', phone: PHONE, role: 'passenger' } },
  {
    app: 'MTUK Captain',
    email: 'playreview.captain@mtuk.in',
    metadata: { name: 'Play Review Captain', phone: PHONE, role: 'driver', vehicle_number: 'UP12DEMO01', vehicle_model: 'E-Rickshaw' },
  },
];

// Easy to type on a phone: no 0/O, 1/l/I.
function newPassword() {
  const letters = 'abcdefghjkmnpqrstuvwxyz23456789';
  const part = () => Array.from({ length: 5 }, () => letters[randomInt(letters.length)]).join('');
  return `Mtuk-${part()}-${part()}`;
}

const options = { auth: { autoRefreshToken: false, persistSession: false } };
const service = createClient(url, serviceRoleKey, options);

async function findUser(email) {
  for (let page = 1; page <= 50; page += 1) {
    const { data, error } = await service.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw error;
    const match = data.users.find((user) => user.email?.toLowerCase() === email);
    if (match) return match;
    if (data.users.length < 1000) return null;
  }
  throw new Error('Could not search all accounts.');
}

async function prepare({ app, email, metadata }) {
  const password = newPassword();
  const existing = await findUser(email);
  const login = { password, email_confirm: true, user_metadata: { ...metadata, signup_incomplete: false } };
  const { data, error } = existing
    ? await service.auth.admin.updateUserById(existing.id, login)
    : await service.auth.admin.createUser({ email, ...login });
  if (error || !data.user) throw error ?? new Error(`Could not create ${email}.`);

  const profile = { id: data.user.id, name: metadata.name, phone: metadata.phone, email };
  const saved =
    metadata.role === 'driver'
      ? await service.from('providers').upsert(
          {
            ...profile,
            vehicle_number: metadata.vehicle_number,
            vehicle_model: metadata.vehicle_model,
            verification_status: 'approved',
            verification_note: 'Google Play review account',
          },
          { onConflict: 'id' },
        )
      : await service.from('passengers').upsert(profile, { onConflict: 'id' });
  if (saved.error) throw saved.error;

  // Sign in exactly like the app does, so a printed password is known to work.
  const client = createClient(url, publishableKey, options);
  const signedIn = await client.auth.signInWithPassword({ email, password });
  if (signedIn.error) throw signedIn.error;
  if (metadata.role === 'driver') {
    const { data: row, error: readError } = await client.from('providers').select('verification_status').eq('id', data.user.id).single();
    if (readError) throw readError;
    if (row.verification_status !== 'approved') throw new Error('The captain account is not approved.');
  }
  return { app, email, password };
}

try {
  for (const account of accounts) {
    const ready = await prepare(account);
    console.log(`\n${ready.app}\n  Username: ${ready.email}\n  Password: ${ready.password}\n  Sign-in checked: OK`);
  }
  console.log('\nSave these now. Running the script again makes new passwords.');
} catch (error) {
  console.error(error instanceof Error ? error.message : error?.message ?? 'Could not create the review accounts.');
  process.exit(1);
}
