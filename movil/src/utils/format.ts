export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function formatScore(score?: number): string {
  if (!score || Number.isNaN(score)) return '—';
  const rounded = Math.round(score * 10) / 10;
  return rounded.toFixed(1).replace('.', ',');
}

export function episodesLabel(total: number): string {
  return total === 1 ? '1 episodio' : `${total} episodios`;
}

export function chapterLabel(chapter: number): string {
  return `Capítulo ${chapter}`;
}

export function initials(title: string): string {
  return title
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

export function plural(count: number, singular: string, pluralForm: string): string {
  return count === 1 ? singular : pluralForm;
}
