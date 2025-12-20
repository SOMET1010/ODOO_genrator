import { GeneratedFile } from '../types/odoo';
import { MigrationIssue } from '../types/migration';

export function validateGeneratedCode(files: GeneratedFile[]): MigrationIssue[] {
  const issues: MigrationIssue[] = [];

  files.forEach(file => {
    if (file.type === 'python') {
      issues.push(...validatePythonSyntax(file));
      issues.push(...validatePythonBestPractices(file));
    } else if (file.type === 'xml') {
      issues.push(...validateXmlSyntax(file));
      issues.push(...validateOdooXmlStructure(file));
    }
  });

  return issues;
}

function validatePythonSyntax(file: GeneratedFile): MigrationIssue[] {
  const issues: MigrationIssue[] = [];
  const lines = file.content.split('\n');

  const openBrackets = (file.content.match(/\{/g) || []).length;
  const closeBrackets = (file.content.match(/\}/g) || []).length;
  const openParens = (file.content.match(/\(/g) || []).length;
  const closeParens = (file.content.match(/\)/g) || []).length;
  const openSquare = (file.content.match(/\[/g) || []).length;
  const closeSquare = (file.content.match(/\]/g) || []).length;

  if (openBrackets !== closeBrackets) {
    issues.push({
      type: 'error',
      severity: 'critical',
      file: file.path,
      message: `Mismatched curly braces: ${openBrackets} opening, ${closeBrackets} closing`,
      autoFixable: false
    });
  }

  if (openParens !== closeParens) {
    issues.push({
      type: 'error',
      severity: 'critical',
      file: file.path,
      message: `Mismatched parentheses: ${openParens} opening, ${closeParens} closing`,
      autoFixable: false
    });
  }

  if (openSquare !== closeSquare) {
    issues.push({
      type: 'error',
      severity: 'critical',
      file: file.path,
      message: `Mismatched square brackets: ${openSquare} opening, ${closeSquare} closing`,
      autoFixable: false
    });
  }

  lines.forEach((line, index) => {
    if (line.includes('\t')) {
      issues.push({
        type: 'warning',
        severity: 'low',
        file: file.path,
        line: index + 1,
        message: 'Use spaces instead of tabs for indentation (PEP 8)',
        suggestion: 'Replace tabs with 4 spaces',
        autoFixable: true
      });
    }

    if (line.length > 120 && !line.trim().startsWith('#')) {
      issues.push({
        type: 'warning',
        severity: 'low',
        file: file.path,
        line: index + 1,
        message: `Line too long (${line.length} > 120 characters)`,
        suggestion: 'Break long lines for better readability',
        autoFixable: false
      });
    }

    if (/\s+$/.test(line)) {
      issues.push({
        type: 'warning',
        severity: 'low',
        file: file.path,
        line: index + 1,
        message: 'Trailing whitespace detected',
        autoFixable: true
      });
    }
  });

  return issues;
}

function validatePythonBestPractices(file: GeneratedFile): MigrationIssue[] {
  const issues: MigrationIssue[] = [];

  if (!file.content.includes('from odoo import')) {
    issues.push({
      type: 'warning',
      severity: 'medium',
      file: file.path,
      message: 'Missing Odoo imports',
      suggestion: 'Add: from odoo import models, fields, api',
      autoFixable: false
    });
  }

  if (file.content.includes('class ') && !file.content.includes('models.Model')) {
    issues.push({
      type: 'warning',
      severity: 'medium',
      file: file.path,
      message: 'Class does not inherit from models.Model',
      suggestion: 'Ensure all Odoo models inherit from models.Model or models.TransientModel',
      autoFixable: false
    });
  }

  if (file.content.includes('_name =') && !file.content.includes('_description =')) {
    issues.push({
      type: 'warning',
      severity: 'low',
      file: file.path,
      message: 'Model missing _description attribute',
      suggestion: 'Add _description for better model documentation',
      autoFixable: false
    });
  }

  const oldApiPatterns = [
    /cr,\s*uid/,
    /def\s+\w+\(self,\s*cr,/,
    /@api\.v7/,
    /@api\.v8/
  ];

  oldApiPatterns.forEach(pattern => {
    if (pattern.test(file.content)) {
      issues.push({
        type: 'error',
        severity: 'high',
        file: file.path,
        message: 'Old API detected - not compatible with Odoo 19',
        suggestion: 'Convert to new API (remove cr, uid parameters)',
        autoFixable: false
      });
    }
  });

  if (file.content.includes('SQL') || file.content.includes('cr.execute')) {
    issues.push({
      type: 'warning',
      severity: 'medium',
      file: file.path,
      message: 'Raw SQL detected - prefer ORM methods',
      suggestion: 'Use Odoo ORM instead of raw SQL when possible for better security',
      autoFixable: false
    });
  }

  return issues;
}

function validateXmlSyntax(file: GeneratedFile): MigrationIssue[] {
  const issues: MigrationIssue[] = [];

  const openTags = (file.content.match(/<(?!\/)(?!\?)[\w-]+/g) || []).length;
  const closeTags = (file.content.match(/<\/[\w-]+>/g) || []).length;
  const selfClosing = (file.content.match(/\/>/g) || []).length;

  if (openTags !== closeTags + selfClosing) {
    issues.push({
      type: 'error',
      severity: 'critical',
      file: file.path,
      message: 'Mismatched XML tags detected',
      autoFixable: false
    });
  }

  if (!file.content.includes('<?xml version="1.0"')) {
    issues.push({
      type: 'warning',
      severity: 'low',
      file: file.path,
      message: 'Missing XML declaration',
      suggestion: 'Add: <?xml version="1.0" encoding="utf-8"?>',
      autoFixable: true
    });
  }

  if (file.content.includes('<openerp>')) {
    issues.push({
      type: 'error',
      severity: 'high',
      file: file.path,
      message: 'Using deprecated <openerp> root tag',
      suggestion: 'Replace with <odoo>',
      autoFixable: true
    });
  }

  const lines = file.content.split('\n');
  lines.forEach((line, index) => {
    if (line.includes('&') && !line.includes('&amp;') && !line.includes('&lt;') && !line.includes('&gt;')) {
      const inAttribute = /=\s*"[^"]*&[^"]*"/.test(line);
      const inTag = /<[^>]*&[^>]*>/.test(line);

      if (inAttribute || inTag) {
        issues.push({
          type: 'error',
          severity: 'high',
          file: file.path,
          line: index + 1,
          message: 'Unescaped ampersand (&) - must use &amp;',
          autoFixable: true
        });
      }
    }
  });

  return issues;
}

function validateOdooXmlStructure(file: GeneratedFile): MigrationIssue[] {
  const issues: MigrationIssue[] = [];

  if (!file.content.includes('<odoo>')) {
    issues.push({
      type: 'error',
      severity: 'high',
      file: file.path,
      message: 'Missing <odoo> root element',
      autoFixable: false
    });
  }

  const recordIdPattern = /<record[^>]+id="([^"]+)"/g;
  const ids: string[] = [];
  let match;

  while ((match = recordIdPattern.exec(file.content)) !== null) {
    const id = match[1];
    if (ids.includes(id)) {
      issues.push({
        type: 'error',
        severity: 'critical',
        file: file.path,
        message: `Duplicate record ID: ${id}`,
        autoFixable: false
      });
    }
    ids.push(id);
  }

  const fieldPattern = /<field[^>]+name="([^"]+)"/g;
  while ((match = fieldPattern.exec(file.content)) !== null) {
    const fieldName = match[1];
    const lineContext = file.content.substring(Math.max(0, match.index - 100), match.index + 100);

    if (lineContext.includes('<record') && lineContext.includes('model="ir.ui.view"')) {
      if (!['name', 'model', 'arch', 'inherit_id', 'priority'].includes(fieldName)) {
        issues.push({
          type: 'warning',
          severity: 'low',
          file: file.path,
          message: `Unusual field "${fieldName}" in view definition`,
          suggestion: 'Common view fields: name, model, arch, inherit_id, priority',
          autoFixable: false
        });
      }
    }
  }

  if (file.content.includes('eval=') && !file.content.includes('noupdate="1"')) {
    issues.push({
      type: 'warning',
      severity: 'medium',
      file: file.path,
      message: 'Using eval without noupdate="1" may cause issues on module updates',
      suggestion: 'Consider adding noupdate="1" to <data> tag',
      autoFixable: false
    });
  }

  return issues;
}

export function generateQualityReport(issues: MigrationIssue[]): string {
  const critical = issues.filter(i => i.severity === 'critical');
  const high = issues.filter(i => i.severity === 'high');
  const medium = issues.filter(i => i.severity === 'medium');
  const low = issues.filter(i => i.severity === 'low');

  const autoFixable = issues.filter(i => i.autoFixable).length;

  let report = '# Rapport de Qualité du Code\n\n';
  report += `## Résumé\n\n`;
  report += `- **Total des problèmes**: ${issues.length}\n`;
  report += `- **Critiques**: ${critical.length} 🔴\n`;
  report += `- **Élevés**: ${high.length} 🟠\n`;
  report += `- **Moyens**: ${medium.length} 🟡\n`;
  report += `- **Faibles**: ${low.length} 🟢\n`;
  report += `- **Auto-corrigibles**: ${autoFixable}\n\n`;

  if (critical.length > 0) {
    report += `## ⚠️ Problèmes Critiques\n\n`;
    critical.forEach((issue, index) => {
      report += `${index + 1}. **${issue.file}**${issue.line ? ` (ligne ${issue.line})` : ''}\n`;
      report += `   - ${issue.message}\n`;
      if (issue.suggestion) {
        report += `   - 💡 Suggestion: ${issue.suggestion}\n`;
      }
      report += '\n';
    });
  }

  if (high.length > 0) {
    report += `## 🔴 Problèmes Élevés\n\n`;
    high.forEach((issue, index) => {
      report += `${index + 1}. **${issue.file}**${issue.line ? ` (ligne ${issue.line})` : ''}\n`;
      report += `   - ${issue.message}\n`;
      if (issue.suggestion) {
        report += `   - 💡 Suggestion: ${issue.suggestion}\n`;
      }
      report += '\n';
    });
  }

  report += `## ✅ Verdict\n\n`;

  if (critical.length === 0 && high.length === 0) {
    report += '✅ **Le module est prêt pour la production!**\n\n';
    report += 'Aucun problème critique ou élevé détecté. Le code respecte les standards Odoo v19.\n';
  } else {
    report += '❌ **Le module nécessite des corrections avant déploiement**\n\n';
    report += `Veuillez corriger les ${critical.length + high.length} problèmes critiques et élevés avant d'utiliser ce module en production.\n`;
  }

  return report;
}
