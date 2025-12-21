import { OdooModel } from '../../types/odoo';
import { extractFieldsFromSection } from './fieldsExtractor';

const INVALID_MODEL_NAMES = [
  'colonnes', 'columns', 'champs', 'fields', 'attributs', 'attributes',
  'serveur', 'server', 'api', 'endpoint', 'url',
  'table', 'base', 'données', 'data', 'exemple', 'example',
  'architecture', 'sécurité', 'security', 'tests', 'documentation',
  'phase', 'planning', 'ressources', 'risques', 'cadrage',
  'objectifs', 'contexte', 'dépendances'
];

const NOISE_SECTION_KEYWORDS = [
  'api rest', 'endpoint', 'http', 'authorization', 'webhook',
  'architecture technique', 'planning', 'ressources', 'phase',
  'tests', 'documentation', 'cadrage', 'risques'
];

export function extractModels(text: string, moduleName?: string | null): OdooModel[] {
  const models: OdooModel[] = [];
  const sections = text.split(/\n\s*\n+/);

  for (const section of sections) {
    if (section.length < 30) continue;

    const lowerSection = section.toLowerCase();
    if (NOISE_SECTION_KEYWORDS.some(kw => lowerSection.includes(kw))) {
      continue;
    }

    if (/[✅🔄🔴⚡🎯📊💡🚀⭐]/.test(section)) {
      continue;
    }

    const modelMatch = section.match(/(?:modèle|model|entité|entity)\s*[:\-]?\s*([^\n]+)/i);

    if (modelMatch) {
      const modelName = modelMatch[1].trim();

      const lowerModelName = modelName.toLowerCase();
      if (INVALID_MODEL_NAMES.some(invalid => lowerModelName.includes(invalid))) {
        continue;
      }

      const fields = extractFieldsFromSection(section);

      if (fields.length >= 2 && fields.length <= 50) {
        const tableName = normalizeTableName(modelName);

        const validFields = fields.filter(f =>
          !INVALID_MODEL_NAMES.some(invalid => f.name.toLowerCase() === invalid)
        );

        if (validFields.length >= 2) {
          models.push({
            name: modelName,
            description: modelName,
            tableName: tableName,
            fields: [
              { name: 'name', label: 'Nom', type: 'char', required: true },
              ...validFields
            ]
          });
        }
      }
    }
  }

  const detectedModelsByTitle = detectModelsByTitle(text);
  for (const model of detectedModelsByTitle) {
    if (!models.some(m => m.tableName === model.tableName)) {
      models.push(model);
    }
  }

  if (models.length === 0) {
    const defaultModelName = moduleName || 'principal';
    models.push({
      name: defaultModelName,
      description: defaultModelName,
      tableName: normalizeTableName(defaultModelName),
      fields: [
        { name: 'name', label: 'Nom', type: 'char', required: true },
        { name: 'description', label: 'Description', type: 'text' },
        { name: 'date', label: 'Date', type: 'date' },
        { name: 'active', label: 'Actif', type: 'boolean' }
      ]
    });
  }

  return models.slice(0, 10);
}

export function detectModelsByTitle(text: string): OdooModel[] {
  const models: OdooModel[] = [];
  const lines = text.split('\n');

  const excludedTitles = [
    'contexte', 'context', 'objectifs', 'objectives', 'phase',
    'architecture', 'sécurité', 'security', 'tests', 'documentation',
    'planning', 'ressources', 'resources', 'dépendances', 'dependencies',
    'risques', 'risks', 'cadrage', 'api', 'rest'
  ];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (line.match(/^#+\s+[A-Z]/)) {
      const title = line.replace(/^#+\s*/, '').trim();
      const lowerTitle = title.toLowerCase();

      if (excludedTitles.some(ex => lowerTitle.includes(ex))) {
        continue;
      }

      if (title.length > 3 && title.length < 50) {
        let sectionText = '';
        for (let j = i + 1; j < Math.min(i + 30, lines.length); j++) {
          if (lines[j].match(/^#+\s+/)) break;
          sectionText += lines[j] + '\n';
        }

        if (/[✅🔄🔴⚡🎯📊💡🚀⭐]/.test(sectionText)) {
          continue;
        }

        const fields = extractFieldsFromSection(sectionText);
        if (fields.length >= 3) {
          const tableName = normalizeTableName(title);

          models.push({
            name: title,
            description: title,
            tableName: tableName,
            fields: [
              { name: 'name', label: 'Nom', type: 'char', required: true },
              ...fields
            ]
          });
        }
      }
    }
  }

  return models;
}

function normalizeTableName(name: string): string {
  return 'x_' + name
    .toLowerCase()
    .replace(/[àáâãäå]/g, 'a')
    .replace(/[èéêë]/g, 'e')
    .replace(/[ìíîï]/g, 'i')
    .replace(/[òóôõö]/g, 'o')
    .replace(/[ùúûü]/g, 'u')
    .replace(/[ç]/g, 'c')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .substring(0, 30);
}
