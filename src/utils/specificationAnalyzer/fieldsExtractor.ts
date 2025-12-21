import { OdooField } from '../../types/odoo';

export function extractFieldsFromSection(section: string): OdooField[] {
  const fields: OdooField[] = [];
  const lines = section.split('\n');

  const fieldPatterns = [
    /^[-•*]\s*([^:({\n]+?)(?:\s*\(([^)]+)\))?\s*(?::\s*(.+?))?$/,
    /^\s*-\s*([A-Za-zÀ-ÿ\s]+?)\s*:\s*(.+)$/,
    /^\s*\*\s*([A-Za-zÀ-ÿ\s]+?)\s*:\s*(.+)$/,
  ];

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.length < 3 || trimmed.length > 100) continue;
    if (trimmed.toLowerCase().includes('champ') || trimmed.toLowerCase().includes('field')) continue;

    for (const pattern of fieldPatterns) {
      const match = trimmed.match(pattern);
      if (match) {
        const fieldLabel = match[1].trim();
        const fieldType = match[2]?.trim().toLowerCase() || '';
        const fieldDesc = match[3]?.trim() || match[2]?.trim() || '';

        if (fieldLabel && fieldLabel.length > 1 && fieldLabel.length < 50) {
          const fieldName = normalizeFieldName(fieldLabel);

          if (fieldName && fieldName !== 'name' && fieldName.length > 1) {
            const type = inferFieldType(fieldType + ' ' + fieldDesc + ' ' + fieldLabel);
            const required = (fieldDesc.toLowerCase().includes('obligatoire') ||
                            fieldDesc.toLowerCase().includes('requis') ||
                            fieldDesc.toLowerCase().includes('required'));

            fields.push({
              name: fieldName,
              label: fieldLabel,
              type: type,
              required: required
            });
          }
        }
        break;
      }
    }
  }

  return fields;
}

export function inferFieldType(text: string): OdooField['type'] {
  const lower = text.toLowerCase();

  if (lower.match(/\b(html|rich\s*text|éditeur|editor)\b/)) return 'html';
  if (lower.match(/\b(text|texte\s*long|textarea|commentaire|note)\b/)) return 'text';
  if (lower.match(/\b(montant|amount|prix|price|co[uû]t|cost)\b/)) return 'float';
  if (lower.match(/\b(quantit[ée]|quantity|qty|nombre|count)\b/)) return 'integer';
  if (lower.match(/\b(bool[ée]an|oui[\s\/]non|yes[\s\/]no|case|actif|active|valid[ée])\b/)) return 'boolean';
  if (lower.match(/\b(datetime|date\s*et\s*heure|timestamp|cr[ée][ée]\s*le|modifi[ée]\s*le)\b/)) return 'datetime';
  if (lower.match(/\b(date|jour|day)\b/) && !lower.includes('datetime')) return 'date';
  if (lower.match(/\b(fichier|file|image|photo|document|pi[èe]ce\s*jointe|attachment)\b/)) return 'binary';
  if (lower.match(/\b(many2many|plusieurs|multiple|tags?|[ée]tiquettes?)\b/)) return 'many2many';
  if (lower.match(/\b(one2many|lignes?|lines?|items?|d[ée]tails?)\b/)) return 'one2many';
  if (lower.match(/\b(many2one|r[ée]f[ée]rence|lien|relation|associ[ée])\b/)) return 'many2one';
  if (lower.match(/\b(selection|choix|liste|options?|statut|status|[ée]tat)\b/)) return 'selection';
  if (lower.match(/\b(d[ée]cimal|float|pourcentage|percentage|taux|rate)\b/)) return 'float';
  if (lower.match(/\b(entier|integer|number|num[ée]ro)\b/)) return 'integer';

  return 'char';
}

function normalizeFieldName(label: string): string {
  return label
    .toLowerCase()
    .replace(/[àáâãäå]/g, 'a')
    .replace(/[èéêë]/g, 'e')
    .replace(/[ìíîï]/g, 'i')
    .replace(/[òóôõö]/g, 'o')
    .replace(/[ùúûü]/g, 'u')
    .replace(/[ç]/g, 'c')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}
