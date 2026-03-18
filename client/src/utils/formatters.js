export function formatDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(d) {
  if (!d) return '';
  return new Date(d).toLocaleString('en-IN');
}
