export function extractModuleName(text: string): string | null {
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

export function extractTechnicalName(text: string, moduleName?: string | null): string | null {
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

export function extractCategory(text: string): string | null {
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

export function extractSummary(text: string): string | null {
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

export function extractDescription(text: string): string {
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

export function extractAuthor(text: string): string | null {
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
