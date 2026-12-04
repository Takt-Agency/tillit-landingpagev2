/**
 * Sign-ups go to the API of the waiting list (Tillit-waitinglist/server), served under /api/ on
 * the same domain. VITE_WAITLIST_ENDPOINT points somewhere else if needed.
 */
const ENDPOINT = (import.meta.env.VITE_WAITLIST_ENDPOINT as string | undefined) ?? '/api/waitlist';

type Entry = {
  prenom: string;
  email: string;
  /** honeypot field: empty for a human */
  website: string;
};

export async function joinWaitlist(entry: Entry) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ ...entry, consent: true, source: 'bientot' }),
  });
  if (!res.ok) throw new Error(String(res.status));
}
