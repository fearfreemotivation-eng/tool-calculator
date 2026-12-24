export const dayMs = 86400000;
const zone = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});
export function london(now: number) {
  const parts = Object.fromEntries(
    zone.formatToParts(now).map((p) => [p.type, p.value]),
  );
  return (
    parts.year.padStart(4, '0') +
    '-' +
    parts.month +
    '-' +
    parts.day +
    'T' +
    parts.hour +
    ':' +
    parts.minute +
    ':' +
    parts.second
  );
}
export const today = (now: number) => london(now).slice(0, 10);
export const ukDate = (iso: string) => iso.split('-').reverse().join('/');
export const isoDate = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export function stamp(date: string) {
  const value = Date.parse(date + 'T00:00:00Z');
  if (
    !/^\d{4}-\d\d-\d\d$/.test(date) ||
    date.startsWith('0000') ||
    !Number.isFinite(value) ||
    isoDate(value) !== date
  )
    throw Error('Enter a valid calendar date.');
  return value;
}
export const days = (start: string, end: string) =>
  (stamp(end) - stamp(start)) / dayMs;
