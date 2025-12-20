import type { OdooVersion, ModuleAnalysis } from '../types/simulator';
import type { OdooModuleSpec } from '../types/odoo';

interface VersionIndicator {
  version: OdooVersion;
  confidence: number;
  reason: string;
}

export function detectOdooVersion(spec: OdooModuleSpec): ModuleAnalysis {
  const indicators: VersionIndicator[] = [];

  const manifestVersion = spec.odooVersion || '';
  if (manifestVersion === '19.0') {
    indicators.push({ version: '19.0', confidence: 0.9, reason: 'Odoo version 19.0' });
  } else if (manifestVersion === '18.0') {
    indicators.push({ version: '18.0', confidence: 0.9, reason: 'Odoo version 18.0' });
  } else if (manifestVersion === '17.0') {
    indicators.push({ version: '17.0', confidence: 0.9, reason: 'Odoo version 17.0' });
  } else if (manifestVersion === '16.0') {
    indicators.push({ version: '16.0', confidence: 0.9, reason: 'Odoo version 16.0' });
  } else if (manifestVersion === '15.0') {
    indicators.push({ version: '15.0', confidence: 0.9, reason: 'Odoo version 15.0' });
  }

  analyzeModels(spec.models || [], indicators);
  const viewsArray = Object.values(spec.views || {}).flat();
  analyzeViews(viewsArray, indicators);
  analyzeManifestData(spec, indicators);

  const detectedVersion = determineVersion(indicators);
  const confidence = calculateConfidence(indicators, detectedVersion);

  return {
    detectedVersion,
    confidence,
    manifest: {
      name: spec.name || 'Unknown',
      version: spec.version || '',
      depends: spec.depends || [],
      author: spec.author,
      category: spec.category,
    },
    files: countFiles(spec),
    complexity: calculateComplexity(spec),
  };
}

function analyzeModels(models: any[], indicators: VersionIndicator[]): void {
  models.forEach(model => {
    const code = JSON.stringify(model);

    if (code.includes('_sql_constraints') && code.includes('Command.')) {
      indicators.push({ version: '19.0', confidence: 0.7, reason: 'Command API usage' });
    }

    if (code.includes('precommit=True') || code.includes('precommit=False')) {
      indicators.push({ version: '19.0', confidence: 0.8, reason: 'precommit parameter' });
    }

    if (code.includes('compute_sudo')) {
      indicators.push({ version: '18.0', confidence: 0.7, reason: 'compute_sudo field' });
    }

    if (code.includes('readonly=False') && code.includes('store=True')) {
      indicators.push({ version: '17.0', confidence: 0.6, reason: 'Readonly/store pattern' });
    }

    if (code.includes('selection_add')) {
      indicators.push({ version: '16.0', confidence: 0.5, reason: 'selection_add usage' });
    }
  });
}

function analyzeViews(views: any[], indicators: VersionIndicator[]): void {
  views.forEach(view => {
    const viewStr = JSON.stringify(view);

    if (viewStr.includes('kanban')) {
      indicators.push({ version: '17.0', confidence: 0.3, reason: 'Kanban view' });
    }

    if (viewStr.includes('calendar')) {
      indicators.push({ version: '17.0', confidence: 0.3, reason: 'Calendar view' });
    }
  });
}

function analyzeManifestData(spec: OdooModuleSpec, indicators: VersionIndicator[]): void {
  const depends = spec.depends || [];

  if (depends.includes('web_grid')) {
    indicators.push({ version: '19.0', confidence: 0.6, reason: 'Depends on web_grid' });
  }

  if (depends.includes('web_cohort')) {
    indicators.push({ version: '18.0', confidence: 0.5, reason: 'Depends on web_cohort' });
  }

  if (spec.license === 'LGPL-3') {
    indicators.push({ version: '19.0', confidence: 0.3, reason: 'LGPL-3 license' });
  } else if (spec.license === 'LGPL-2.1') {
    indicators.push({ version: '15.0', confidence: 0.4, reason: 'LGPL-2.1 license' });
  }
}

function determineVersion(indicators: VersionIndicator[]): OdooVersion {
  const versionScores: Record<OdooVersion, number> = {
    '15.0': 0,
    '16.0': 0,
    '17.0': 0,
    '18.0': 0,
    '19.0': 0,
  };

  indicators.forEach(indicator => {
    versionScores[indicator.version] += indicator.confidence;
  });

  let maxScore = 0;
  let detectedVersion: OdooVersion = '19.0';

  Object.entries(versionScores).forEach(([version, score]) => {
    if (score > maxScore) {
      maxScore = score;
      detectedVersion = version as OdooVersion;
    }
  });

  return detectedVersion;
}

function calculateConfidence(indicators: VersionIndicator[], detectedVersion: OdooVersion): number {
  if (indicators.length === 0) return 0.3;

  const relevantIndicators = indicators.filter(i => i.version === detectedVersion);
  const totalConfidence = relevantIndicators.reduce((sum, i) => sum + i.confidence, 0);

  const confidence = Math.min(totalConfidence / 2, 1);

  return Math.max(confidence, 0.3);
}

function countFiles(spec: OdooModuleSpec): { python: number; xml: number; js: number; css: number; other: number } {
  const viewsArray = Object.values(spec.views || {}).flat();
  return {
    python: spec.models?.length || 0,
    xml: viewsArray.length + (spec.security?.groups?.length || 0) + (spec.security?.rules?.length || 0),
    js: 0,
    css: 0,
    other: 0,
  };
}

function calculateComplexity(spec: OdooModuleSpec): {
  models: number;
  views: number;
  controllers: number;
  security: number;
  workflows: number;
} {
  const viewsArray = Object.values(spec.views || {}).flat();
  return {
    models: spec.models?.length || 0,
    views: viewsArray.length,
    controllers: 0,
    security: (spec.security?.groups?.length || 0) + (spec.security?.rules?.length || 0),
    workflows: 0,
  };
}
