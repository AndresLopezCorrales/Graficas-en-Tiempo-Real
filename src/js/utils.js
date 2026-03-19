/** Format a number: 1500 → "1.5k" */
export function fmt(n) {
  return n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(n);
}

/** Date → "HH:MM" */
export function hhmm(d) {
  const h = d.getHours().toString().padStart(2, '0');
  const m = d.getMinutes().toString().padStart(2, '0');
  return `${h}:${m}`;
}

/** Date → "HH:MM:SS" */
export function hhmmss(d) {
  return `${hhmm(d)}:${d.getSeconds().toString().padStart(2, '0')}`;
}

/** Truncate a string and append ellipsis if needed */
export function truncate(s, n) {
  return s && s.length > n ? s.slice(0, n) + '…' : (s || '—');
}

/** Trigger a CSS flash animation on an element */
export function flashEl(el) {
  el.classList.remove('flash');
  void el.offsetWidth;          // force reflow
  el.classList.add('flash');
  setTimeout(() => el.classList.remove('flash'), 500);
}

export const PRES_COLORS = [
  '#00e5a0', '#00b8ff', '#a259ff', '#ff6b35',
  '#ffcc00', '#ff3d5c', '#39d0d8', '#ff85c8',
];
