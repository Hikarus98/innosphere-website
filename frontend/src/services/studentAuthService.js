import { createClient } from '@supabase/supabase-js';
import { validateGnuIndiaEmail } from '../utils/validation';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isStudentAuthConfigured = Boolean(supabaseUrl && supabaseAnonKey);

const supabase = isStudentAuthConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export async function getStudentSession() {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error || !data?.session) return null;
  const emailCheck = validateGnuIndiaEmail(data.session.user?.email || '');
  if (!emailCheck.valid) {
    await supabase.auth.signOut();
    return null;
  }
  return {
    accessToken: data.session.access_token,
    user: {
      id: data.session.user.id,
      email: emailCheck.email,
      fullName: data.session.user.user_metadata?.full_name || '',
    },
  };
}

export function onStudentAuthChange(callback) {
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange(async (_event, session) => {
    if (!session?.user) {
      callback(null);
      return;
    }
    const emailCheck = validateGnuIndiaEmail(session.user.email || '');
    if (!emailCheck.valid) {
      await supabase.auth.signOut();
      callback(null);
      return;
    }
    callback({
      accessToken: session.access_token,
      user: {
        id: session.user.id,
        email: emailCheck.email,
        fullName: session.user.user_metadata?.full_name || '',
      },
    });
  });
  return () => data.subscription.unsubscribe();
}

export async function sendStudentOtp(rawEmail) {
  const check = validateGnuIndiaEmail(rawEmail);
  if (!check.valid) {
    throw new Error(check.error);
  }
  if (!supabase) {
    throw new Error('Student authentication is not configured (missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY).');
  }
  const { error } = await supabase.auth.signInWithOtp({
    email: check.email,
    options: {
      emailRedirectTo: window.location.origin,
      shouldCreateUser: true,
    },
  });
  if (error) {
    throw new Error(error.message || 'Failed to send verification code.');
  }
  return { email: check.email };
}

export async function verifyStudentOtp(rawEmail, otpCode) {
  const check = validateGnuIndiaEmail(rawEmail);
  if (!check.valid) {
    throw new Error(check.error);
  }
  if (!supabase) {
    throw new Error('Student authentication is not configured.');
  }
  const { data, error } = await supabase.auth.verifyOtp({
    email: check.email,
    token: String(otpCode || '').trim(),
    type: 'email',
  });
  if (error || !data?.session) {
    throw new Error(error?.message || 'Invalid or expired verification code.');
  }
  return {
    accessToken: data.session.access_token,
    user: {
      id: data.session.user.id,
      email: check.email,
      fullName: data.session.user.user_metadata?.full_name || '',
    },
  };
}

export async function signOutStudent() {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function syncStudentProfile(accessToken, profile = {}) {
  const res = await fetch('/api/research?action=student-sync', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(profile),
    credentials: 'same-origin',
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.error || 'Failed to sync student profile.');
  }
  return json;
}

export async function fetchStudentRecords(accessToken) {
  const res = await fetch('/api/research?action=student-me', {
    headers: { Authorization: `Bearer ${accessToken}` },
    credentials: 'same-origin',
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.error || 'Failed to load student records.');
  }
  return json;
}
