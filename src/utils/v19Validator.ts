import { GeneratedFile } from '../types/odoo';
import { ValidationIssue } from './moduleValidator';
import { odoo19DeprecatedFeatures } from '../data/odoo19Features';

export interface V19ValidationResult {
  issues: ValidationIssue[];
  score: number;
  modernizationSuggestions: ModernizationSuggestion[];
}

export interface ModernizationSuggestion {
  file: string;
  current: string;
  suggested: string;
  benefit: string;
  priority: 'high' | 'medium' | 'low';
}

export function validateForOdoo19(files: GeneratedFile[]): V19ValidationResult {
  const issues: ValidationIssue[] = [];
  const modernizationSuggestions: ModernizationSuggestion[] = [];

  files.forEach(file => {
    if (file.path.endsWith('.xml')) {
      validateXMLForV19(file, issues, modernizationSuggestions);
    } else if (file.path.endsWith('.py')) {
      validatePythonForV19(file, issues, modernizationSuggestions);
    }
  });

  const score = calculateV19Score(issues);

  return { issues, score, modernizationSuggestions };
}

function validateXMLForV19(
  file: GeneratedFile,
  issues: ValidationIssue[],
  suggestions: ModernizationSuggestion[]
): void {
  const lines = file.content.split('\n');

  lines.forEach((line, idx) => {
    if (line.includes('states=')) {
      issues.push({
        severity: 'error',
        category: 'xml',
        file: file.path,
        message: 'CRITICAL: states attribute is removed in Odoo v19. Use invisible instead.',
        line: idx + 1,
        autoFixable: true,
      });

      const statesMatch = line.match(/states="([^"]+)"/);
      if (statesMatch) {
        const states = statesMatch[1].split(',');
        const invisibleExpr = `state not in ['${states.join("', '")}']`;
        suggestions.push({
          file: file.path,
          current: `states="${statesMatch[1]}"`,
          suggested: `invisible="${invisibleExpr}"`,
          benefit: 'Required for v19 compatibility',
          priority: 'high',
        });
      }
    }

    if (line.includes('statusbar_colors')) {
      issues.push({
        severity: 'warning',
        category: 'xml',
        file: file.path,
        message: 'statusbar_colors is deprecated. Remove and use decoration-* attributes.',
        line: idx + 1,
        autoFixable: true,
      });

      suggestions.push({
        file: file.path,
        current: 'statusbar_colors attribute',
        suggested: 'Remove statusbar_colors, use decoration-* on related fields',
        benefit: 'Better visual consistency',
        priority: 'medium',
      });
    }

    if (line.includes('<field') && !line.includes('invisible=') && !line.includes('required=')) {
      if (line.includes('attrs=')) {
        issues.push({
          severity: 'warning',
          category: 'xml',
          file: file.path,
          message: 'Consider using invisible/required/readonly directly instead of attrs',
          line: idx + 1,
          autoFixable: false,
        });
      }
    }

    if (line.includes('colors=') && line.includes('<tree')) {
      issues.push({
        severity: 'error',
        category: 'xml',
        file: file.path,
        message: 'colors attribute in tree view is removed. Use decoration-* attributes.',
        line: idx + 1,
        autoFixable: true,
      });

      suggestions.push({
        file: file.path,
        current: 'colors attribute',
        suggested: 'decoration-danger, decoration-warning, decoration-info',
        benefit: 'v19 compliance and better styling',
        priority: 'high',
      });
    }

    if (line.includes('<button') && line.includes('states=')) {
      issues.push({
        severity: 'error',
        category: 'xml',
        file: file.path,
        message: 'Button states attribute deprecated. Use invisible instead.',
        line: idx + 1,
        autoFixable: true,
      });
    }

    if (line.includes('widget="one2many"') || line.includes('widget="many2many"')) {
      if (!line.includes('context=')) {
        suggestions.push({
          file: file.path,
          current: line.trim(),
          suggested: 'Add context="{\'create\': True, \'delete\': True}" for explicit control',
          benefit: 'Better UX control',
          priority: 'low',
        });
      }
    }

    if (line.includes('<kanban') && !line.includes('sample=')) {
      suggestions.push({
        file: file.path,
        current: '<kanban>',
        suggested: '<kanban sample="1">',
        benefit: 'Shows sample data in demo mode',
        priority: 'low',
      });
    }

    if (line.includes('statusbar_visible') && !line.includes('clickable=')) {
      suggestions.push({
        file: file.path,
        current: line.trim(),
        suggested: 'Add clickable="1" to statusbar for better UX',
        benefit: 'Users can click to change state',
        priority: 'medium',
      });
    }
  });

  if (!file.content.includes('decoration-')) {
    const hasTreeView = file.content.includes('<tree');
    const hasFields = file.content.match(/<field/g)?.length || 0;

    if (hasTreeView && hasFields > 3) {
      suggestions.push({
        file: file.path,
        current: 'Plain tree view',
        suggested: 'Add decoration-* attributes for visual feedback',
        benefit: 'Better visual distinction of records',
        priority: 'medium',
      });
    }
  }
}

function validatePythonForV19(
  file: GeneratedFile,
  issues: ValidationIssue[],
  suggestions: ModernizationSuggestion[]
): void {
  const content = file.content;
  const lines = content.split('\n');

  lines.forEach((line, idx) => {
    if (line.match(/\[\(0,\s*0,\s*\{/)) {
      issues.push({
        severity: 'warning',
        category: 'python',
        file: file.path,
        message: 'Use Command.create() instead of (0, 0, vals) for better readability',
        line: idx + 1,
        autoFixable: true,
      });

      suggestions.push({
        file: file.path,
        current: '[(0, 0, {...})]',
        suggested: '[Command.create({...})]',
        benefit: 'Cleaner and more maintainable code',
        priority: 'high',
      });
    }

    if (line.match(/\[\(6,\s*0,\s*\[/)) {
      issues.push({
        severity: 'warning',
        category: 'python',
        file: file.path,
        message: 'Use Command.set() instead of (6, 0, ids)',
        line: idx + 1,
        autoFixable: true,
      });

      suggestions.push({
        file: file.path,
        current: '[(6, 0, [...])]',
        suggested: '[Command.set([...])]',
        benefit: 'Modern Odoo v19 pattern',
        priority: 'high',
      });
    }

    if (line.includes('.filtered(lambda')) {
      issues.push({
        severity: 'info',
        category: 'python',
        file: file.path,
        message: 'Consider using filtered_domain() for better performance',
        line: idx + 1,
        autoFixable: false,
      });

      suggestions.push({
        file: file.path,
        current: '.filtered(lambda r: ...)',
        suggested: '.filtered_domain([(...)])',
        benefit: '3-5x faster on large datasets',
        priority: 'medium',
      });
    }

    if (line.includes('for record in') && line.includes('self')) {
      const nextLines = lines.slice(idx + 1, idx + 5).join('\n');
      if (nextLines.includes('record.write(') || nextLines.includes('record.state =')) {
        suggestions.push({
          file: file.path,
          current: 'Loop with individual writes',
          suggested: 'Use batch write: records.write({...})',
          benefit: '10x performance improvement',
          priority: 'high',
        });
      }
    }

    if (line.includes('fields.related(')) {
      issues.push({
        severity: 'warning',
        category: 'python',
        file: file.path,
        message: 'fields.related() is deprecated. Use related= parameter instead.',
        line: idx + 1,
        autoFixable: true,
      });
    }

    if (line.match(/fields\.(Char|Text|Integer)/)) {
      if (!line.includes('tracking=') && file.path.includes('models/')) {
        const fieldMatch = line.match(/(\w+)\s*=/);
        if (fieldMatch) {
          const fieldName = fieldMatch[1];
          if (['name', 'state', 'stage_id', 'user_id'].includes(fieldName)) {
            suggestions.push({
              file: file.path,
              current: line.trim(),
              suggested: `${line.trim().replace(')', ', tracking=True)')}`,
              benefit: 'Enable audit trail for important fields',
              priority: 'low',
            });
          }
        }
      }
    }
  });

  if (!content.includes('from odoo import Command')) {
    if (content.includes('(0, 0,') || content.includes('(6, 0,')) {
      issues.push({
        severity: 'warning',
        category: 'python',
        file: file.path,
        message: 'Import Command from odoo for modern relation operations',
        autoFixable: true,
      });
    }
  }

  if (content.includes('class ') && content.includes('models.Model')) {
    if (!content.includes('@api.depends') && content.includes('def _compute_')) {
      issues.push({
        severity: 'error',
        category: 'python',
        file: file.path,
        message: 'Compute methods must have @api.depends decorator',
        autoFixable: false,
      });
    }
  }

  if (content.includes('_name =') && !content.includes('_description =')) {
    issues.push({
      severity: 'warning',
      category: 'python',
      file: file.path,
      message: 'Models should have _description for better accessibility',
      autoFixable: false,
    });
  }
}

function calculateV19Score(issues: ValidationIssue[]): number {
  let score = 100;

  const errors = issues.filter(i => i.severity === 'error');
  const warnings = issues.filter(i => i.severity === 'warning');
  const infos = issues.filter(i => i.severity === 'info');

  score -= errors.length * 15;
  score -= warnings.length * 5;
  score -= infos.length * 1;

  return Math.max(0, Math.min(100, score));
}

export function getModernizationPriority(suggestions: ModernizationSuggestion[]): {
  critical: ModernizationSuggestion[];
  important: ModernizationSuggestion[];
  nice: ModernizationSuggestion[];
} {
  return {
    critical: suggestions.filter(s => s.priority === 'high'),
    important: suggestions.filter(s => s.priority === 'medium'),
    nice: suggestions.filter(s => s.priority === 'low'),
  };
}

export function autoFixV19Issues(file: GeneratedFile): string {
  let content = file.content;

  if (file.path.endsWith('.xml')) {
    content = autoFixXMLV19(content);
  } else if (file.path.endsWith('.py')) {
    content = autoFixPythonV19(content);
  }

  return content;
}

function autoFixXMLV19(content: string): string {
  let fixed = content;

  const statesRegex = /states="([^"]+)"/g;
  fixed = fixed.replace(statesRegex, (match, states) => {
    const stateList = states.split(',').map((s: string) => s.trim());
    return `invisible="state not in ['${stateList.join("', '")}']"`;
  });

  fixed = fixed.replace(/statusbar_colors="[^"]*"/g, '');

  fixed = fixed.replace(/colors="[^"]*"/g, '');

  return fixed;
}

function autoFixPythonV19(content: string): string {
  let fixed = content;

  if (!fixed.includes('from odoo import Command')) {
    if (fixed.includes('from odoo import')) {
      fixed = fixed.replace(
        /from odoo import ([^\n]+)/,
        'from odoo import $1, Command'
      );
    }
  }

  fixed = fixed.replace(/\[\(0,\s*0,\s*(\{[^}]+\})\)\]/g, '[Command.create($1)]');

  fixed = fixed.replace(/\[\(6,\s*0,\s*(\[[^\]]+\])\)\]/g, '[Command.set($1)]');

  fixed = fixed.replace(/\[\(2,\s*([^)]+)\)\]/g, '[Command.delete($1)]');

  return fixed;
}
