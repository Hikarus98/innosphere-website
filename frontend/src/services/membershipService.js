/**
 * Membership submission service.
 * Requires a verified @gnuindia.org student Bearer token and PDF upload.
 */
export async function submitMembershipApplication(payload, accessToken) {
  if (!accessToken) {
    throw new Error('Please sign in with your official @gnuindia.org email before submitting.');
  }
  const res = await fetch('/api/join', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
    credentials: 'same-origin',
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.error || 'Membership submission failed.');
  }
  return json;
}
