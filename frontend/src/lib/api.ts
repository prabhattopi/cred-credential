const ISSUANCE_BASE = import.meta.env.VITE_API_ISSUANCE || '';
const VERIFICATION_BASE = import.meta.env.VITE_API_VERIFICATION || '';

export async function issueCredential(payload: { subject: string; type: string }) {
  const res = await fetch(`${ISSUANCE_BASE}/api/issue`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}

export async function verifyCredential(payload: { subject: string; type: string }) {
  const res = await fetch(`${VERIFICATION_BASE}/api/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.json();
}