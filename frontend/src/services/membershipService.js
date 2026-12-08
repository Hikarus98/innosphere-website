/**
 * Membership submission service.
 * Calls `POST /api/join` on the ResearchVerse backend and falls back to local
 * validation preview only when the backend server is unreachable.
 */
export async function submitMembershipApplication(payload) {
  try {
    const res = await fetch('/api/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      return await res.json();
    }
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.error || 'Membership submission failed.');
  } catch (err) {
    // Graceful local preview fallback when running frontend-only without backend
    if (err instanceof TypeError) {
      await new Promise((resolve) => setTimeout(resolve, 350));
      return {
        ok: true,
        referenceId: `INNO-${Date.now().toString().slice(-6)}`,
        submittedAt: new Date().toISOString(),
        data: payload,
        offlineFallback: true,
      };
    }
    throw err;
  }
}
