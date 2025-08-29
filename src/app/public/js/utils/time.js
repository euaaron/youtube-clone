export function toRelativeTime(input) {
  if (!input) return '';
  const date = typeof input === 'string' ? new Date(input) : input;
  if (isNaN(date.getTime())) return '';
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
  const now = Date.now();
  const diffMs = date.getTime() - now;
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  const month = 30 * day;
  const year = 365 * day;
  if (Math.abs(diffMs) >= year) return rtf.format(Math.round(diffMs / year), 'year');
  if (Math.abs(diffMs) >= month) return rtf.format(Math.round(diffMs / month), 'month');
  if (Math.abs(diffMs) >= day) return rtf.format(Math.round(diffMs / day), 'day');
  if (Math.abs(diffMs) >= hour) return rtf.format(Math.round(diffMs / hour), 'hour');
  return rtf.format(Math.round(diffMs / minute), 'minute');
}
