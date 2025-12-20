import { MigrationIssue, MigrationChange, OdooVersion } from '../types/migration';

export interface MigrationRule {
  pattern: RegExp;
  replacement: string | ((match: string, ...groups: string[]) => string);
  description: string;
  fileType: 'python' | 'xml' | 'all';
  version: OdooVersion;
  severity: 'critical' | 'high' | 'medium' | 'low';
}

export const v19XmlMigrationRules: MigrationRule[] = [
  {
    pattern: /states="([^"]+)"/g,
    replacement: (match, states) => {
      const stateList = states.split(',').map((s: string) => s.trim());
      return `invisible="state not in ['${stateList.join("', '")}']"`;
    },
    description: 'Replace states attribute with invisible',
    fileType: 'xml',
    version: '19.0',
    severity: 'critical',
  },
  {
    pattern: /statusbar_colors="[^"]*"/g,
    replacement: '',
    description: 'Remove deprecated statusbar_colors attribute',
    fileType: 'xml',
    version: '19.0',
    severity: 'high',
  },
  {
    pattern: /colors="[^"]*"/g,
    replacement: '',
    description: 'Remove deprecated colors attribute from tree views',
    fileType: 'xml',
    version: '19.0',
    severity: 'high',
  },
  {
    pattern: /<kanban([^>]*)>/g,
    replacement: (match, attrs) => {
      if (!attrs.includes('sample=')) {
        return `<kanban${attrs} sample="1">`;
      }
      return match;
    },
    description: 'Add sample="1" to kanban views',
    fileType: 'xml',
    version: '19.0',
    severity: 'low',
  },
  {
    pattern: /<field name="state" widget="statusbar"([^>]*)>/g,
    replacement: (match, attrs) => {
      if (!attrs.includes('clickable=')) {
        return `<field name="state" widget="statusbar"${attrs} clickable="1">`;
      }
      return match;
    },
    description: 'Add clickable="1" to statusbar widgets',
    fileType: 'xml',
    version: '19.0',
    severity: 'low',
  },
  {
    pattern: /<form([^>]*)>\s*<sheet>/g,
    replacement: (match) => {
      if (!match.includes('<header>')) {
        return match.replace('<sheet>', '<header>\n                </header>\n                <sheet>');
      }
      return match;
    },
    description: 'Add header section to forms',
    fileType: 'xml',
    version: '19.0',
    severity: 'low',
  },
  {
    pattern: /<\/sheet>\s*<\/form>/g,
    replacement: '</sheet>\n                <chatter/>\n            </form>',
    description: 'Add chatter to forms',
    fileType: 'xml',
    version: '19.0',
    severity: 'low',
  },
];

export const v19PythonMigrationRules: MigrationRule[] = [
  {
    pattern: /\[\(0,\s*0,\s*(\{[^}]+\})\)\]/g,
    replacement: '[Command.create($1)]',
    description: 'Replace (0, 0, vals) with Command.create()',
    fileType: 'python',
    version: '19.0',
    severity: 'high',
  },
  {
    pattern: /\[\(6,\s*0,\s*(\[[^\]]+\])\)\]/g,
    replacement: '[Command.set($1)]',
    description: 'Replace (6, 0, ids) with Command.set()',
    fileType: 'python',
    version: '19.0',
    severity: 'high',
  },
  {
    pattern: /\[\(2,\s*([^)]+)\)\]/g,
    replacement: '[Command.delete($1)]',
    description: 'Replace (2, id) with Command.delete()',
    fileType: 'python',
    version: '19.0',
    severity: 'high',
  },
  {
    pattern: /\[\(1,\s*([^,]+),\s*(\{[^}]+\})\)\]/g,
    replacement: '[Command.update($1, $2)]',
    description: 'Replace (1, id, vals) with Command.update()',
    fileType: 'python',
    version: '19.0',
    severity: 'high',
  },
  {
    pattern: /\[\(3,\s*([^)]+)\)\]/g,
    replacement: '[Command.unlink($1)]',
    description: 'Replace (3, id) with Command.unlink()',
    fileType: 'python',
    version: '19.0',
    severity: 'high',
  },
  {
    pattern: /\[\(4,\s*([^)]+)\)\]/g,
    replacement: '[Command.link($1)]',
    description: 'Replace (4, id) with Command.link()',
    fileType: 'python',
    version: '19.0',
    severity: 'high',
  },
  {
    pattern: /\[\(5,?\s*0?\s*,?\s*0?\)\]/g,
    replacement: '[Command.clear()]',
    description: 'Replace (5, 0, 0) with Command.clear()',
    fileType: 'python',
    version: '19.0',
    severity: 'high',
  },
  {
    pattern: /fields\.related\(/g,
    replacement: 'fields.Char(related=',
    description: 'Replace fields.related() with related parameter',
    fileType: 'python',
    version: '19.0',
    severity: 'medium',
  },
];

export function applyV19MigrationRules(
  content: string,
  fileType: 'python' | 'xml',
  issues: MigrationIssue[],
  changes: MigrationChange[],
  filePath: string
): string {
  let migratedContent = content;
  const rules = fileType === 'xml' ? v19XmlMigrationRules : v19PythonMigrationRules;

  rules.forEach(rule => {
    if (rule.pattern.test(migratedContent)) {
      const beforeContent = migratedContent;
      migratedContent = migratedContent.replace(rule.pattern, rule.replacement as string);

      if (beforeContent !== migratedContent) {
        changes.push({
          file: filePath,
          type: 'modified',
          description: rule.description,
        });

        issues.push({
          type: rule.severity === 'critical' ? 'error' : 'warning',
          severity: rule.severity === 'critical' ? 'critical' : rule.severity,
          file: filePath,
          message: `Applied: ${rule.description}`,
          autoFixable: true,
        });
      }
    }
  });

  if (fileType === 'python' && migratedContent.includes('Command.')) {
    if (!migratedContent.includes('from odoo import Command')) {
      if (migratedContent.includes('from odoo import')) {
        migratedContent = migratedContent.replace(
          /from odoo import ([^\n]+)/,
          'from odoo import $1, Command'
        );

        changes.push({
          file: filePath,
          type: 'modified',
          description: 'Added Command import',
        });
      }
    }
  }

  return migratedContent;
}

export function detectV19Issues(
  content: string,
  fileType: 'python' | 'xml',
  filePath: string
): MigrationIssue[] {
  const issues: MigrationIssue[] = [];
  const lines = content.split('\n');

  if (fileType === 'xml') {
    lines.forEach((line, idx) => {
      if (line.includes('states=')) {
        issues.push({
          type: 'error',
          severity: 'critical',
          file: filePath,
          line: idx + 1,
          message: 'BREAKING: states attribute must be replaced with invisible',
          suggestion: 'Use invisible="state not in [...]" instead',
          autoFixable: true,
        });
      }

      if (line.includes('colors=') && line.includes('<tree')) {
        issues.push({
          type: 'error',
          severity: 'high',
          file: filePath,
          line: idx + 1,
          message: 'colors attribute removed in v19',
          suggestion: 'Use decoration-danger, decoration-warning, etc.',
          autoFixable: true,
        });
      }
    });
  }

  if (fileType === 'python') {
    lines.forEach((line, idx) => {
      if (line.match(/\[\(0, 0,|\(6, 0,|\(2,|\(1,/)) {
        issues.push({
          type: 'warning',
          severity: 'high',
          file: filePath,
          line: idx + 1,
          message: 'Tuple-based relation operations deprecated',
          suggestion: 'Use Command pattern for better readability',
          autoFixable: true,
        });
      }

      if (line.includes('fields.related(')) {
        issues.push({
          type: 'warning',
          severity: 'medium',
          file: filePath,
          line: idx + 1,
          message: 'fields.related() is deprecated',
          suggestion: 'Use related= parameter in field definition',
          autoFixable: true,
        });
      }

      if (line.includes('.filtered(lambda')) {
        issues.push({
          type: 'info',
          severity: 'low',
          file: filePath,
          line: idx + 1,
          message: 'Consider using filtered_domain() for better performance',
          suggestion: 'Replace lambda with filtered_domain([...])',
          autoFixable: false,
        });
      }
    });
  }

  return issues;
}

export function generateV19MigrationReport(
  changes: MigrationChange[],
  issues: MigrationIssue[]
): string {
  const criticalIssues = issues.filter(i => i.severity === 'critical');
  const highIssues = issues.filter(i => i.severity === 'high');
  const autoFixed = issues.filter(i => i.autoFixable).length;

  return `# Odoo v19 Migration Report

## Summary
- Total Changes: ${changes.length}
- Critical Issues: ${criticalIssues.length}
- High Priority Issues: ${highIssues.length}
- Auto-Fixed: ${autoFixed}

## Key Changes for v19

### 1. States Attribute Removal (CRITICAL)
The \`states\` attribute has been completely removed in Odoo v19.
**Migration**: Use \`invisible\` attribute with domain expressions.

Example:
\`\`\`xml
<!-- Before -->
<field name="note" states="draft,confirmed"/>

<!-- After -->
<field name="note" invisible="state not in ['draft', 'confirmed']"/>
\`\`\`

### 2. Command Pattern for Relations (HIGH PRIORITY)
Tuple-based relation operations are deprecated.
**Migration**: Use the Command class for all relation operations.

Example:
\`\`\`python
from odoo import Command

# Before
record.line_ids = [(0, 0, {'name': 'New'})]

# After
record.line_ids = [Command.create({'name': 'New'})]
\`\`\`

### 3. Performance Optimizations (RECOMMENDED)
Use \`filtered_domain()\` instead of lambda filters for better performance.

Example:
\`\`\`python
# Before
done = records.filtered(lambda r: r.state == 'done')

# After
done = records.filtered_domain([('state', '=', 'done')])
\`\`\`

## Next Steps
1. Review all critical issues
2. Test thoroughly in a development environment
3. Update documentation
4. Train users on new features

## Additional Resources
- Odoo 19 Documentation: https://www.odoo.com/documentation/19.0/
- Migration Guide: https://www.odoo.com/documentation/19.0/developer/howtos/upgrade.html
`;
}
