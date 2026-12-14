import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export function formatDate(date: string | Date | number, pattern = 'MMM D, YYYY'): string {
  const parsed = dayjs(date);
  return parsed.isValid() ? parsed.format(pattern) : '—';
}

export function formatDateTime(
  date: string | Date | number,
  pattern = 'MMM D, YYYY HH:mm',
): string {
  const parsed = dayjs(date);
  return parsed.isValid() ? parsed.format(pattern) : '—';
}

export function formatRelativeTime(date: string | Date | number): string {
  const parsed = dayjs(date);
  return parsed.isValid() ? parsed.fromNow() : '—';
}
