import { OdooVersion } from '../types/odoo';

export interface VersionChange {
  version: OdooVersion;
  breaking: BreakingChange[];
  newFeatures: Feature[];
  deprecated: DeprecatedFeature[];
  improvements: Improvement[];
}

export interface BreakingChange {
  component: string;
  description: string;
  migration: string;
  impact: 'critical' | 'high' | 'medium';
}

export interface Feature {
  name: string;
  category: string;
  description: string;
  example?: string;
}

export interface DeprecatedFeature {
  name: string;
  alternative: string;
  removalVersion?: OdooVersion;
  severity: 'critical' | 'high' | 'medium' | 'low';
}

export interface Improvement {
  area: string;
  description: string;
  benefit: string;
}

export const versionChanges: Record<OdooVersion, VersionChange> = {
  '17.0': {
    version: '17.0',
    breaking: [
      {
        component: 'Python API',
        description: 'Removed support for old-style API decorators',
        migration: 'Replace @api.one, @api.multi with new API',
        impact: 'high',
      },
    ],
    newFeatures: [
      {
        name: 'Improved UI Framework',
        category: 'Frontend',
        description: 'New Owl-based components',
      },
    ],
    deprecated: [
      {
        name: 'Old API decorators',
        alternative: 'New API with @api.model',
        severity: 'high',
      },
    ],
    improvements: [
      {
        area: 'Performance',
        description: 'Better caching mechanisms',
        benefit: '20% faster page loads',
      },
    ],
  },
  '18.0': {
    version: '18.0',
    breaking: [
      {
        component: 'Views',
        description: 'colors attribute removed from tree views',
        migration: 'Use decoration-* attributes',
        impact: 'medium',
      },
    ],
    newFeatures: [
      {
        name: 'JSON Field Type',
        category: 'ORM',
        description: 'Native JSON field support',
        example: 'metadata = fields.Json()',
      },
      {
        name: 'Enhanced Kanban',
        category: 'Views',
        description: 'Improved kanban templates',
      },
      {
        name: 'Badge Widget',
        category: 'Views',
        description: 'New badge widget for tags',
      },
    ],
    deprecated: [
      {
        name: 'statusbar_colors',
        alternative: 'decoration-* attributes',
        severity: 'medium',
      },
      {
        name: 'colors in tree',
        alternative: 'decoration-danger, decoration-warning',
        removalVersion: '19.0',
        severity: 'high',
      },
    ],
    improvements: [
      {
        area: 'Search',
        description: 'Better search filters',
        benefit: 'Faster and more intuitive',
      },
      {
        area: 'Computed Fields',
        description: 'Improved caching',
        benefit: 'Better performance',
      },
    ],
  },
  '19.0': {
    version: '19.0',
    breaking: [
      {
        component: 'XML Views',
        description: 'states attribute completely removed',
        migration: 'Use invisible attribute with domain expressions',
        impact: 'critical',
      },
      {
        component: 'Relation Operations',
        description: 'Tuple-based relation manipulation discouraged',
        migration: 'Use Command pattern from odoo import Command',
        impact: 'high',
      },
    ],
    newFeatures: [
      {
        name: 'Command Pattern',
        category: 'ORM',
        description: 'Clean API for relation operations',
        example: 'Command.create(vals), Command.update(id, vals)',
      },
      {
        name: 'filtered_domain Method',
        category: 'ORM',
        description: 'Efficient domain filtering',
        example: 'records.filtered_domain([(\'state\', \'=\', \'done\')])',
      },
      {
        name: 'Enhanced Assets System',
        category: 'Frontend',
        description: 'New assets management in manifest',
        example: '\'assets\': {\'web.assets_backend\': [...]}',
      },
      {
        name: 'Improved Owl Integration',
        category: 'Frontend',
        description: 'Better Owl component support',
      },
      {
        name: 'Modern Widget System',
        category: 'Views',
        description: 'Refactored widget architecture',
      },
    ],
    deprecated: [
      {
        name: 'states attribute',
        alternative: 'invisible attribute',
        removalVersion: '19.0',
        severity: 'critical',
      },
      {
        name: 'Tuple relation operations',
        alternative: 'Command pattern',
        severity: 'high',
      },
      {
        name: 'Lambda filters on large recordsets',
        alternative: 'filtered_domain()',
        severity: 'medium',
      },
    ],
    improvements: [
      {
        area: 'Performance',
        description: 'Optimized ORM operations',
        benefit: '30% faster queries',
      },
      {
        area: 'UX',
        description: 'Better form interactions',
        benefit: 'Smoother user experience',
      },
      {
        area: 'Security',
        description: 'Enhanced record rules',
        benefit: 'Better access control',
      },
    ],
  },
};

export function getChangesForMigration(from: OdooVersion, to: OdooVersion): {
  breaking: BreakingChange[];
  newFeatures: Feature[];
  deprecated: DeprecatedFeature[];
} {
  const fromVersion = parseFloat(from);
  const toVersion = parseFloat(to);

  const breaking: BreakingChange[] = [];
  const newFeatures: Feature[] = [];
  const deprecated: DeprecatedFeature[] = [];

  Object.entries(versionChanges).forEach(([version, changes]) => {
    const versionNumber = parseFloat(version);
    if (versionNumber > fromVersion && versionNumber <= toVersion) {
      breaking.push(...changes.breaking);
      newFeatures.push(...changes.newFeatures);
      deprecated.push(...changes.deprecated);
    }
  });

  return { breaking, newFeatures, deprecated };
}

export function isFeatureAvailable(feature: string, version: OdooVersion): boolean {
  const versionNumber = parseFloat(version);

  const featureVersions: Record<string, number> = {
    'json_field': 18.0,
    'command_pattern': 19.0,
    'filtered_domain': 19.0,
    'invisible_attribute': 19.0,
    'assets_in_manifest': 19.0,
    'owl_components': 17.0,
    'badge_widget': 18.0,
  };

  return versionNumber >= (featureVersions[feature] || 0);
}
