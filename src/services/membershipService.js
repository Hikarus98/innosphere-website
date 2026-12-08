/**
 * Membership submission service.
 * Currently validates and simulates an async submission locally.
 * Replace the body of `submitMembershipApplication` with a `fetch('/api/join', ...)`
 * or Supabase/Firebase client call when connecting a backend.
 */
export async function submitMembershipApplication(payload) {
  await new Promise((resolve) => setTimeout(resolve, 450));

  return {
    ok: true,
    referenceId: `INNO-${Date.now().toString().slice(-6)}`,
    submittedAt: new Date().toISOString(),
    data: payload,
  };
}
