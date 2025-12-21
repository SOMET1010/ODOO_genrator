export function normalizeTechnicalName(name: string): string {
  if (!name || name.trim().length === 0) {
    return 'module';
  }

  const normalized = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/^[0-9_]+/, '')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');

  if (normalized.length === 0) {
    return 'module';
  }

  if (!/^[a-z]/.test(normalized)) {
    return 'm_' + normalized;
  }

  return normalized;
}
