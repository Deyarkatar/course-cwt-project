export function slugifyText(value: string): string {
  return value
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

export function ensureUniqueSlug(baseSlug: string, suffix: string | number): string {
  const normalizedBase = slugifyText(baseSlug);
  const normalizedSuffix = slugifyText(String(suffix));

  if (!normalizedBase) {
    return normalizedSuffix;
  }

  if (!normalizedSuffix) {
    return normalizedBase;
  }

  return `${normalizedBase}-${normalizedSuffix}`;
}
