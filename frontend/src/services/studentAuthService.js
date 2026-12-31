import { createClient } from '@supabase/supabase-js';
import { validateGnuIndiaEmail, validateStudentPassword } from '../utils/validation';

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

function mapSession(session, email) {
  const user = session.user;
  const isUnverifiedSelfService =
    user?.app_metadata?.email_verified === false ||
    user?.app_metadata?.verification_method === 'self_service_unverified';
  return {
    accessToken: session.access_token,
    user: {
      id: user.id,
      email,
      fullName: user.user_metadata?.full_name || '',
      emailVerified: Boolean(user.email_confirmed_at) && !isUnverifiedSelfService,
    },
  };
}

export async function getStudentSession() {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error || !data?.session) return null;
  const emailCheck = validateGnuIndiaEmail(data.session.user?.email || '');
  if (!emailCheck.valid) {
    await supabase.auth.signOut();
    return null;
  }
  return mapSession(data.session, emailCheck.email);
}

export function onStudentAuthChange(callback) {
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange(async (event, session) => {
    if (!session?.user) {
      callback(null, event);
      return;
    }
    const emailCheck = validateGnuIndiaEmail(session.user.email || '');
    if (!emailCheck.valid) {
      await supabase.auth.signOut();
      callback(null, event);
      return;
    }
    callback(mapSession(session, emailCheck.email), event);
  });
  return () => data.subscription.unsubscribe();
}

export async function registerStudentAccount({
  email,
  password,
  confirmPassword,
  fullName = '',
  program = '',
}) {
  const check = validateGnuIndiaEmail(email);
  if (!check.valid) {
    throw new Error(check.error);
  }
  const pwCheck = validateStudentPassword(password, confirmPassword);
  if (!pwCheck.valid) {
    throw new Error(pwCheck.error);
  }
  if (!supabase) {
    throw new Error(
      'Student authentication is not configured (missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY).'
    );
  }

  const res = await fetch('/api/research?action=student-register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({
      email: check.email,
      password,
      confirmPassword,
      fullName: String(fullName || '').trim(),
      program: String(program || '').trim(),
    }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.error || 'Unable to register student account.');
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: check.email,
    password,
  });
  if (error || !data?.session) {
    throw new Error(
      error?.message || 'Account created, but automatic sign-in failed. Please sign in with your new password.'
    );
  }
  return mapSession(data.session, check.email);
}

export async function loginStudentWithPassword(rawEmail, password) {
  const check = validateGnuIndiaEmail(rawEmail);
  if (!check.valid) {
    throw new Error(check.error);
  }
  if (typeof password !== 'string' || !password) {
    throw new Error('Enter your InnoSphere password.');
  }
  if (!supabase) {
    throw new Error(
      'Student authentication is not configured (missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY).'
    );
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: check.email,
    password,
  });
  if (error || !data?.session) {
    const msg = String(error?.message || '').toLowerCase();
    if (msg.includes('invalid login credentials') || msg.includes('invalid_grant')) {
      throw new Error('Invalid university email or InnoSphere password.');
    }
    if (msg.includes('rate limit') || msg.includes('too many')) {
      throw new Error('Too many sign-in attempts. Please wait a few minutes and try again.');
    }
    throw new Error(error?.message || 'Unable to sign in. Please try again.');
  }
  return mapSession(data.session, check.email);
}

export async function requestStudentPasswordRecovery(rawEmail) {
  const check = validateGnuIndiaEmail(rawEmail);
  if (!check.valid) {
    throw new Error(check.error);
  }
  if (!supabase) {
    throw new Error(
      'Student authentication is not configured (missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY).'
    );
  }
  const { error } = await supabase.auth.resetPasswordForEmail(check.email, {
    redirectTo: window.location.origin,
  });
  if (error) {
    const msg = String(error.message || '').toLowerCase();
    if (msg.includes('rate limit') || msg.includes('too many')) {
      throw new Error('Too many recovery requests. Please wait a few minutes before trying again.');
    }
    throw new Error(error.message || 'Unable to send password recovery link.');
  }
  return { email: check.email };
}

export async function updateStudentPassword(newPassword, confirmPassword) {
  const pwCheck = validateStudentPassword(newPassword, confirmPassword);
  if (!pwCheck.valid) {
    throw new Error(pwCheck.error);
  }
  if (!supabase) {
    throw new Error('Student authentication is not configured.');
  }
  const { data, error } = await supabase.auth.updateUser({
    password: newPassword,
  });
  if (error) {
    throw new Error(error.message || 'Unable to update your InnoSphere password.');
  }
  return data;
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
