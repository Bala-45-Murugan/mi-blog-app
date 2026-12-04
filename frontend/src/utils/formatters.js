export function formatDateTime(dateInput) {
  if (!dateInput) return 'Just now';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return 'Just now';

  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
}

export function calculateMetrics(text = '') {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  const chars = text.length;
  const readTimeMinutes = Math.max(1, Math.ceil(words / 200));
  return { words, chars, readTimeMinutes };
}

export const BLOG_CATEGORIES = [
  'Editorial',
  'Matchday',
  'Tech & Craft',
  'Lifestyle',
  'Opinion',
  'Story'
];
