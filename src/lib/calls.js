// Open-call state, shared by the Worker and the build (the static fallback snapshot).

export const DAY = 86400_000;

// A real calendar date written YYYY-MM-DD (the only deadline format the research schema allows).
export function isIsoDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const t = Date.parse(`${s}T00:00:00Z`);
  return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === s;
}

// When a call opens: the first moment of its event_date (YYYY, YYYY-MM or YYYY-MM-DD), or null.
const opensAt = (ev) => {
  const m = typeof ev.event_date === 'string' && ev.event_date.match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/);
  return m ? Date.UTC(Number(m[1]), Number(m[2] || 1) - 1, Number(m[3] || 1)) : null;
};

// open | closed | forthcoming | rolling-or-unstated, or null for records that are not open calls.
// Dates win over a reviewed override, because the override was written on some earlier day: a deadline more than a
// day in the past closes the call, an opening date still ahead makes it forthcoming, and a dated call marked
// forthcoming opens once its opening day comes. Otherwise a reviewed override wins, and without one the deadline
// decides. A deadline that is not a real YYYY-MM-DD date says nothing reliable, so the call is shown as having no
// stated deadline. public/app.js repeats this rule (currentCallState), for a snapshot that was made earlier than now.
export function callState(ev, now = Date.now()) {
  if (ev.type !== 'open_call') return null;
  const deadline = isIsoDate(ev.deadline) ? Date.parse(`${ev.deadline}T00:00:00Z`) : null;
  if ((deadline !== null && deadline + DAY < now) || ev.call_state === 'closed') return 'closed';
  const opens = opensAt(ev);
  if (opens !== null && opens > now) return 'forthcoming';
  if (ev.call_state === 'forthcoming' && deadline !== null && isIsoDate(ev.event_date)) return 'open';
  if (ev.call_state) return ev.call_state;
  return deadline === null ? 'rolling-or-unstated' : 'open';
}
