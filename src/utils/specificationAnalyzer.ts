import { OdooModuleSpec, OdooModel, OdooField } from '../types/odoo';

export function analyzeSpecification(text: string): OdooModuleSpec {
  const cleanedText = cleanText(text);
  const lines = cleanedText.split('\n').filter(line => line.trim());

  const spec: OdooModuleSpec = {
    name: extractModuleName(cleanedText) || 'Module Personnalisé',
    technicalName: extractTechnicalName(cleanedText) || 'mon_module',
    version: '19.0.1.0.0',
    category: extractCategory(cleanedText) || 'Custom',
    summary: extractSummary(cleanedText) || 'Module personnalisé',
    description: extractDescription(cleanedText) || cleanedText.substring(0, 500),
    author: extractAuthor(cleanedText) || 'Votre Entreprise',
    website: 'https://www.example.com',
    license: 'LGPL-3',
    depends: extractDependencies(cleanedText),
    models: extractModels(cleanedText),
    views: {},
    menus: extractMenus(cleanedText),
    security: {
      groups: [
        {
          id: 'group_user',
          name: 'Utilisateur',
          category: 'base.module_category_hidden'
        },
        {
          id: 'group_manager',
          name: 'Manager',
          category: 'base.module_category_hidden'
        }
      ],
      rules: []
    }
  };

  spec.security.rules = spec.models.map(model => ({
    model: model.tableName,
    groups: ['base.group_user'],
    permissions: ['read', 'write', 'create', 'unlink']
  }));

  return spec;
}

function cleanText(text: string): string {
  const noisePatterns = [
    /authorization:\s*bearer\s*\{[^}]+\}/gi,
    /content-type:\s*application\/json/gi,
    /http[s]?:\/\/[^\s]+api[^\s]*/gi,
    /\{[^}]*token[^}]*\}/gi,
    /curl\s+-[^\n]+/gi,
    /[✅🔄🔴⚡🎯📊💡🚀⭐]/g,
    /Phase\s+\d+/gi,
    /Priorité\s*[:：]\s*(Critique|Haute|Moyenne|Basse)/gi,
  ];

  let cleaned = text;
  noisePatterns.forEach(pattern => {
    cleaned = cleaned.replace(pattern, '');
  });

  cleaned = cleaned.replace(/\s+/g, ' ').replace(/\n\s*\n\s*\n/g, '\n\n');

  return cleaned;
}

function extractModuleName(text: string): string | null {
  const excludedNames = [
    'contexte', 'objectifs', 'phase', 'architecture', 'sécurité',
    'tests', 'documentation', 'planning', 'ressources', 'dépendances'
  ];

  const patterns = [
    /(?:nom\s+du\s+module|module\s+name|titre\s+du\s+module)\s*:?\s*([^\n]+?)(?:\n|$)/i,
    /(?:module|projet|project|application)\s*:?\s*([^\n:]+?)(?:\n|$)/i,
    /^#\s*([A-Z][^\n]+)/m,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      const name = match[1].trim();
      const lowerName = name.toLowerCase();

      if (excludedNames.some(ex => lowerName.includes(ex))) {
        continue;
      }

      if (/[✅🔄🔴⚡&]/.test(name)) {
        continue;
      }

      if (name.length > 3 && name.length < 100 &&
          !name.includes('__') && !name.includes('http')) {
        return name;
      }
    }
  }

  return null;
}

function extractTechnicalName(text: string): string | null {
  const technicalNamePattern = /\b([a-z]+_[a-z]+(?:_[a-z]+)*)\b/g;
  const matches = Array.from(text.matchAll(technicalNamePattern));

  for (const match of matches) {
    const name = match[1];
    if (name.length > 5 && name.length < 50 &&
        !name.includes('http') && !name.includes('www') &&
        name.split('_').length >= 2) {
      return name;
    }
  }

  const patterns = [
    /(?:nom\s+technique|technical\s+name|module\s+technique)\s*:?\s*([a-z_][a-z0-9_]*)/i,
    /(?:identifiant|identifier|code|module)\s*:?\s*([a-z_][a-z0-9_]+)/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim().toLowerCase();
    }
  }

  const moduleName = extractModuleName(text);
  if (moduleName) {
    return moduleName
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

  return null;
}

function extractCategory(text: string): string | null {
  const patterns = [
    /(?:catégorie|category|domaine|domain)\s*:?\s*([^\n:]+?)(?:\n|$)/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      const cat = match[1].trim();
      if (cat.length < 50) {
        return cat;
      }
    }
  }

  const categoryMap: Record<string, string> = {
    'vente': 'Sales',
    'sales': 'Sales',
    'crm': 'CRM',
    'stock': 'Inventory',
    'inventaire': 'Inventory',
    'comptabilit': 'Accounting',
    'accounting': 'Accounting',
    'rh': 'HR',
    'hr': 'HR',
    'ressources humaines': 'HR',
    'paie': 'HR',
    'payroll': 'HR',
    'paiement': 'Accounting',
    'payment': 'Accounting',
    'achat': 'Purchase',
    'purchase': 'Purchase',
    'fabrication': 'Manufacturing',
    'manufacturing': 'Manufacturing',
  };

  const lowerText = text.toLowerCase();
  for (const [key, value] of Object.entries(categoryMap)) {
    if (lowerText.includes(key)) {
      return value;
    }
  }

  return null;
}

function extractSummary(text: string): string | null {
  const patterns = [
    /(?:résumé|summary|description\s+courte|short\s+description)\s*:?\s*([^\n]+?)(?:\n|$)/i,
    /(?:objectif|objective|but|goal)\s*:?\s*([^\n]+?)(?:\n|$)/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      const summary = match[1].trim();
      if (summary.length > 10 && summary.length < 200 && !summary.includes('http')) {
        return summary;
      }
    }
  }

  const firstLines = text.split('\n').slice(0, 5);
  for (const line of firstLines) {
    const trimmed = line.trim();
    if (trimmed.length > 20 && trimmed.length < 150 && !trimmed.includes(':') && !trimmed.startsWith('#')) {
      return trimmed;
    }
  }

  return null;
}

function extractDescription(text: string): string {
  const patterns = [
    /(?:description|contexte|context|présentation|overview)[\s:]+([^\n]+(?:\n(?!\n|#)[^\n]+)*)/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      let desc = match[1].trim();

      const stopKeywords = ['phase', 'objectif', 'modèle', 'planning', 'ressources', 'dépendances', 'tests'];
      const sentences = desc.split(/[.!?]\s+/);
      let cleanDesc = '';

      for (const sentence of sentences) {
        const lowerSentence = sentence.toLowerCase();
        if (stopKeywords.some(kw => lowerSentence.includes(kw))) {
          break;
        }
        if (!/[✅🔄🔴⚡🎯📊💡🚀⭐]/.test(sentence) && sentence.length > 10) {
          cleanDesc += sentence + '. ';
          if (cleanDesc.length > 400) break;
        }
      }

      if (cleanDesc.length > 20) {
        return cleanDesc.trim().substring(0, 500);
      }
    }
  }

  const lines = text.split('\n');
  let descLines: string[] = [];

  for (let i = 0; i < Math.min(lines.length, 10); i++) {
    const line = lines[i].trim();
    if (line.length > 30 &&
        !line.match(/^(#|nom|module|titre|category)/i) &&
        !/[✅🔄🔴⚡🎯📊💡🚀⭐]/.test(line) &&
        !line.toLowerCase().includes('phase') &&
        !line.toLowerCase().includes('priorité')) {
      descLines.push(line);
      if (descLines.join(' ').length > 300) break;
    }
  }

  const result = descLines.join(' ').substring(0, 500);
  return result || text.substring(0, 300);
}

function extractAuthor(text: string): string | null {
  const patterns = [
    /(?:auteur|author|entreprise|company|société)\s*:?\s*([^\n:]+?)(?:\n|$)/i,
    /(?:développé\s+par|developed\s+by|créé\s+par|created\s+by)\s*:?\s*([^\n:]+?)(?:\n|$)/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      const author = match[1].trim();
      if (author.length > 2 && author.length < 100 && !author.includes('http') && !author.includes('token')) {
        return author;
      }
    }
  }

  return null;
}

function extractDependencies(text: string): string[] {
  const deps = ['base'];

  const keywords = {
    'sale': ['vente', 'sales', 'commande', 'order'],
    'purchase': ['achat', 'purchase'],
    'stock': ['stock', 'inventaire', 'inventory', 'warehouse'],
    'account': ['comptabilité', 'accounting', 'facture', 'invoice', 'paiement', 'payment'],
    'hr': ['rh', 'ressources humaines', 'hr', 'employee', 'employé', 'paie', 'payroll'],
    'crm': ['crm', 'client', 'prospect', 'lead'],
    'project': ['projet', 'project', 'tâche', 'task'],
  };

  const lowerText = text.toLowerCase();
  for (const [dep, keywordsList] of Object.entries(keywords)) {
    if (keywordsList.some(kw => lowerText.includes(kw))) {
      deps.push(dep);
    }
  }

  return [...new Set(deps)];
}

function extractModels(text: string): OdooModel[] {
  const models: OdooModel[] = [];

  const invalidModelNames = [
    'colonnes', 'columns', 'champs', 'fields', 'attributs', 'attributes',
    'serveur', 'server', 'api', 'endpoint', 'url',
    'table', 'base', 'données', 'data', 'exemple', 'example',
    'architecture', 'sécurité', 'security', 'tests', 'documentation',
    'phase', 'planning', 'ressources', 'risques', 'cadrage',
    'objectifs', 'contexte', 'dépendances'
  ];

  const noiseSectionKeywords = [
    'api rest', 'endpoint', 'http', 'authorization', 'webhook',
    'architecture technique', 'planning', 'ressources', 'phase',
    'tests', 'documentation', 'cadrage', 'risques'
  ];

  const sections = text.split(/\n\s*\n+/);

  for (const section of sections) {
    if (section.length < 30) continue;

    const lowerSection = section.toLowerCase();
    if (noiseSectionKeywords.some(kw => lowerSection.includes(kw))) {
      continue;
    }

    if (/[✅🔄🔴⚡🎯📊💡🚀⭐]/.test(section)) {
      continue;
    }

    const modelMatch = section.match(/(?:modèle|model|entité|entity)\s*[:\-]?\s*([^\n]+)/i);

    if (modelMatch) {
      const modelName = modelMatch[1].trim();

      const lowerModelName = modelName.toLowerCase();
      if (invalidModelNames.some(invalid => lowerModelName.includes(invalid))) {
        continue;
      }

      const fields = extractFieldsFromSection(section);

      if (fields.length >= 2 && fields.length <= 50) {
        const tableName = 'x_' + modelName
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

        const validFields = fields.filter(f =>
          !invalidModelNames.some(invalid => f.name.toLowerCase() === invalid)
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
    const moduleName = extractModuleName(text) || 'principal';
    models.push({
      name: moduleName,
      description: moduleName,
      tableName: 'x_' + moduleName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .substring(0, 30),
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

function detectModelsByTitle(text: string): OdooModel[] {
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
          const tableName = 'x_' + title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '_')
            .replace(/^_+|_+$/g, '')
            .substring(0, 30);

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

function extractFieldsFromSection(section: string): OdooField[] {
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
          const fieldName = fieldLabel
            .toLowerCase()
            .replace(/[àáâãäå]/g, 'a')
            .replace(/[èéêë]/g, 'e')
            .replace(/[ìíîï]/g, 'i')
            .replace(/[òóôõö]/g, 'o')
            .replace(/[ùúûü]/g, 'u')
            .replace(/[ç]/g, 'c')
            .replace(/[^a-z0-9]+/g, '_')
            .replace(/^_+|_+$/g, '');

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

function inferFieldType(text: string): OdooField['type'] {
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

function extractMenus(text: string): any[] {
  const menus: any[] = [];

  const menuPatterns = [
    /(?:menu|navigation)\s*:?\s*([^\n]+)/gi,
    /^[-•*]\s*([A-Z][^:\n]+(?:\s*>\s*[A-Z][^:\n]+)*)/gm,
  ];

  for (const pattern of menuPatterns) {
    const matches = Array.from(text.matchAll(pattern));
    for (const match of matches) {
      const menuText = match[1].trim();
      if (menuText.length > 3 && menuText.length < 100) {
        menus.push({
          name: menuText,
          sequence: (menus.length + 1) * 10
        });
      }
    }
  }

  if (menus.length === 0) {
    const moduleName = extractModuleName(text) || 'Principal';
    menus.push({
      name: moduleName,
      sequence: 10
    });
  }

  return menus.slice(0, 10);
}
