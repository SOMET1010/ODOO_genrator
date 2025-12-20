import { ParsedOdooModule, MigrationReport, MigrationIssue, MigrationChange, OdooVersion } from '../types/migration';
import { GeneratedFile } from '../types/odoo';
import { applyV19MigrationRules, detectV19Issues } from './v19MigrationRules';

export function migrateModule(
  parsedModule: ParsedOdooModule,
  sourceVersion: OdooVersion,
  targetVersion: OdooVersion
): { report: MigrationReport; migratedFiles: GeneratedFile[] } {
  const issues: MigrationIssue[] = [];
  const changes: MigrationChange[] = [];
  const migratedFiles: GeneratedFile[] = [];

  const manifest = migrateManifest(parsedModule.manifest, sourceVersion, targetVersion, issues, changes);
  migratedFiles.push({
    path: '__manifest__.py',
    content: generateManifestContent(manifest),
    type: 'python'
  });

  parsedModule.pythonFiles.forEach(file => {
    const migrated = migratePythonFile(file, sourceVersion, targetVersion, issues, changes);
    migratedFiles.push({
      path: file.path,
      content: migrated,
      type: 'python'
    });
  });

  parsedModule.xmlFiles.forEach(file => {
    const migrated = migrateXmlFile(file, sourceVersion, targetVersion, issues, changes);
    migratedFiles.push({
      path: file.path,
      content: migrated,
      type: 'xml'
    });
  });

  parsedModule.csvFiles.forEach(file => {
    migratedFiles.push({
      path: file.path,
      content: file.content,
      type: 'csv'
    });
  });

  const report: MigrationReport = {
    sourceVersion,
    targetVersion,
    moduleName: parsedModule.manifest.name,
    timestamp: new Date().toISOString(),
    issues,
    changes,
    summary: {
      totalFiles: migratedFiles.length,
      modifiedFiles: changes.filter(c => c.type === 'modified').length,
      addedFiles: changes.filter(c => c.type === 'added').length,
      removedFiles: changes.filter(c => c.type === 'removed').length,
      criticalIssues: issues.filter(i => i.severity === 'critical').length,
      warnings: issues.filter(i => i.type === 'warning').length,
      autoFixed: issues.filter(i => i.autoFixable).length
    }
  };

  return { report, migratedFiles };
}

function migrateManifest(
  manifest: any,
  sourceVersion: OdooVersion,
  targetVersion: OdooVersion,
  issues: MigrationIssue[],
  changes: MigrationChange[]
): any {
  const migrated = { ...manifest };

  const sourceVersionNumber = parseFloat(sourceVersion);
  const targetVersionNumber = parseFloat(targetVersion);

  migrated.version = targetVersion;

  if (sourceVersionNumber < 11 && manifest.installable === undefined) {
    migrated.installable = true;
    changes.push({
      file: '__manifest__.py',
      type: 'modified',
      description: 'Added "installable: True" to manifest'
    });
  }

  if (sourceVersionNumber < 11 && manifest.application === undefined) {
    migrated.application = false;
    changes.push({
      file: '__manifest__.py',
      type: 'modified',
      description: 'Added "application: False" to manifest'
    });
  }

  const deprecatedDepends = ['web_kanban', 'web_calendar', 'report'];
  const removedDepends: string[] = [];

  if (manifest.depends) {
    migrated.depends = manifest.depends.filter((dep: string) => {
      if (deprecatedDepends.includes(dep)) {
        removedDepends.push(dep);
        return false;
      }
      return true;
    });

    if (removedDepends.length > 0) {
      changes.push({
        file: '__manifest__.py',
        type: 'modified',
        description: `Removed deprecated dependencies: ${removedDepends.join(', ')}`
      });
      issues.push({
        type: 'warning',
        severity: 'medium',
        file: '__manifest__.py',
        message: `Removed deprecated dependencies: ${removedDepends.join(', ')}. These are now part of core Odoo.`,
        autoFixable: true
      });
    }
  }

  return migrated;
}

function migratePythonFile(
  file: any,
  sourceVersion: OdooVersion,
  targetVersion: OdooVersion,
  issues: MigrationIssue[],
  changes: MigrationChange[]
): string {
  let content = file.content;
  let modified = false;

  const migrations = [
    { pattern: /from openerp import/g, replacement: 'from odoo import', description: 'Updated imports: openerp → odoo' },
    { pattern: /import openerp/g, replacement: 'import odoo', description: 'Updated imports: openerp → odoo' },
    { pattern: /@api\.one/g, replacement: '@api.model', description: 'Replaced deprecated @api.one with @api.model' },
    { pattern: /\.sudo\(user_id\)/g, replacement: '.sudo()', description: 'Updated sudo() calls (no longer accepts user_id)' },
    { pattern: /fields\.related\(/g, replacement: 'fields.Many2one(related=', description: 'Updated deprecated fields.related()' },
    { pattern: /\.search\(\[([^\]]+)\], limit=1\)/g, replacement: '.search([$1], limit=1)', description: 'Ensured search with limit' },
    { pattern: /_columns\s*=\s*\{/g, replacement: '# MIGRATION: Convert old-style _columns to new field definitions\n    # _columns = {', description: 'Marked old-style _columns for manual review' },
    { pattern: /_defaults\s*=\s*\{/g, replacement: '# MIGRATION: Convert _defaults to field default parameters\n    # _defaults = {', description: 'Marked _defaults for manual review' },
    { pattern: /osv\.osv/g, replacement: 'models.Model', description: 'Updated old OSV syntax to models.Model' },
    { pattern: /osv\.osv_memory/g, replacement: 'models.TransientModel', description: 'Updated OSV memory to TransientModel' },
    { pattern: /\.create\(cr, uid,/g, replacement: '.create(', description: 'Removed cr, uid from create()' },
    { pattern: /\.write\(cr, uid, ids,/g, replacement: '.write(', description: 'Removed cr, uid, ids from write()' },
    { pattern: /\.unlink\(cr, uid, ids/g, replacement: '.unlink(', description: 'Removed cr, uid, ids from unlink()' },
    { pattern: /\.search\(cr, uid,/g, replacement: '.search(', description: 'Removed cr, uid from search()' },
    { pattern: /\.browse\(cr, uid,/g, replacement: '.browse(', description: 'Removed cr, uid from browse()' },
  ];

  migrations.forEach(migration => {
    if (migration.pattern.test(content)) {
      content = content.replace(migration.pattern, migration.replacement);
      modified = true;

      changes.push({
        file: file.path,
        type: 'modified',
        description: migration.description
      });
    }
  });

  if (targetVersion === '19.0' || (parseFloat(targetVersion) >= 19.0)) {
    const v19Issues = detectV19Issues(content, 'python', file.path);
    issues.push(...v19Issues);

    content = applyV19MigrationRules(content, 'python', issues, changes, file.path);
  }

  if (content.includes('_columns') || content.includes('_defaults')) {
    issues.push({
      type: 'warning',
      severity: 'high',
      file: file.path,
      message: 'Old-style field definitions (_columns) or _defaults found. Manual conversion to new API required.',
      suggestion: 'Convert old-style fields to new field definitions with proper types and defaults.',
      autoFixable: false
    });
  }

  if (content.includes('cr, uid')) {
    issues.push({
      type: 'warning',
      severity: 'medium',
      file: file.path,
      message: 'Old API method signatures detected (cr, uid parameters). Review all method calls.',
      suggestion: 'Ensure all ORM methods use new API without cr, uid parameters.',
      autoFixable: false
    });
  }

  if (/@api\.one/.test(content)) {
    issues.push({
      type: 'warning',
      severity: 'medium',
      file: file.path,
      message: '@api.one decorator is deprecated and has been replaced.',
      suggestion: 'Use @api.model or remove the decorator if not needed.',
      autoFixable: true
    });
  }

  return content;
}

function migrateXmlFile(
  file: any,
  sourceVersion: OdooVersion,
  targetVersion: OdooVersion,
  issues: MigrationIssue[],
  changes: MigrationChange[]
): string {
  let content = file.content;
  let modified = false;

  const xmlMigrations = [
    { pattern: /<openerp>/g, replacement: '<odoo>', description: 'Updated root tag: openerp → odoo' },
    { pattern: /<\/openerp>/g, replacement: '</odoo>', description: 'Updated closing root tag' },
    { pattern: /type="object"/g, replacement: 'type="object"', description: 'Verified button types' },
    { pattern: /colors="[^"]*"/g, replacement: '', description: 'Removed deprecated colors attribute from tree views' },
    { pattern: /string="Group By\.\.\."/g, replacement: 'string="Group By"', description: 'Updated group by labels' },
  ];

  xmlMigrations.forEach(migration => {
    if (migration.pattern.test(content)) {
      content = content.replace(migration.pattern, migration.replacement);
      modified = true;

      changes.push({
        file: file.path,
        type: 'modified',
        description: migration.description
      });
    }
  });

  if (targetVersion === '19.0' || (parseFloat(targetVersion) >= 19.0)) {
    const v19Issues = detectV19Issues(content, 'xml', file.path);
    issues.push(...v19Issues);

    content = applyV19MigrationRules(content, 'xml', issues, changes, file.path);
  }

  if (content.includes('<openerp>')) {
    issues.push({
      type: 'info',
      severity: 'low',
      file: file.path,
      message: 'XML root tag updated from <openerp> to <odoo>',
      autoFixable: true
    });
  }

  if (content.includes('colors=')) {
    issues.push({
      type: 'warning',
      severity: 'low',
      file: file.path,
      message: 'Deprecated "colors" attribute found in tree view. Use decoration-* attributes instead.',
      suggestion: 'Replace colors="red:condition" with decoration-danger="condition"',
      autoFixable: false
    });
  }

  return content;
}

function generateManifestContent(manifest: any): string {
  const lines: string[] = [];

  lines.push('{');

  Object.entries(manifest).forEach(([key, value]) => {
    if (typeof value === 'string') {
      lines.push(`    '${key}': '${value}',`);
    } else if (typeof value === 'boolean') {
      lines.push(`    '${key}': ${value ? 'True' : 'False'},`);
    } else if (Array.isArray(value)) {
      lines.push(`    '${key}': [`);
      value.forEach((item, index) => {
        const comma = index < value.length - 1 ? ',' : '';
        lines.push(`        '${item}'${comma}`);
      });
      lines.push(`    ],`);
    } else if (typeof value === 'object' && value !== null) {
      lines.push(`    '${key}': {`);
      Object.entries(value).forEach(([subKey, subValue]) => {
        lines.push(`        '${subKey}': '${subValue}',`);
      });
      lines.push(`    },`);
    }
  });

  lines.push('}');

  return lines.join('\n');
}
