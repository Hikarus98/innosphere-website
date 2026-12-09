export async function submitMembershipApplication(payload) {
  const res = await fetch('/api/join', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const result = await res.json().catch(() => ({}));
  if (!res.ok || result.ok !== true || !result.referenceId) {
    throw new Error(result.error || 'Your application was not saved. Please try again.');
  }
  return result;
}
