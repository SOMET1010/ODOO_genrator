import { GeneratedFile } from '../types/odoo';
import { ValidationIssue } from './moduleValidator';

export interface FixResult {
  fixed: boolean;
  filesModified: string[];
  issuesFixed: number;
  message: string;
}

export function autoFixModule(files: GeneratedFile[], issues: ValidationIssue[]): FixResult {
  const fixableIssues = issues.filter(i => i.autoFixable);
  const filesModified: Set<string> = new Set();
  let issuesFixed = 0;

  fixableIssues.forEach(issue => {
    const file = files.find(f => f.path === issue.file);
    if (!file) return;

    let modified = false;

    switch (issue.category) {
      case 'manifest':
        modified = fixManifestIssue(file, issue);
        break;
      case 'python':
        modified = fixPythonIssue(file, issue);
        break;
      case 'xml':
        modified = fixXMLIssue(file, issue);
        break;
      case 'security':
        modified = fixSecurityIssue(files, issue);
        break;
      case 'structure':
        modified = fixStructureIssue(files, issue);
        break;
    }

    if (modified) {
      filesModified.add(issue.file);
      issuesFixed++;
    }
  });

  return {
    fixed: issuesFixed > 0,
    filesModified: Array.from(filesModified),
    issuesFixed,
    message: `Fixed ${issuesFixed} issue(s) across ${filesModified.size} file(s)`
  };
}

function fixManifestIssue(file: GeneratedFile, issue: ValidationIssue): boolean {
  let content = file.content;
  let modified = false;

  if (issue.message.includes("Missing required key: 'license'")) {
    content = content.replace(/}(\s*)$/, ",\n    'license': 'LGPL-3',\n}$1");
    modified = true;
  }

  if (issue.message.includes("Missing required key: 'author'")) {
    content = content.replace(/}(\s*)$/, ",\n    'author': 'Your Company',\n}$1");
    modified = true;
  }

  if (issue.message.includes("Missing required key: 'category'")) {
    content = content.replace(/}(\s*)$/, ",\n    'category': 'Uncategorized',\n}$1");
    modified = true;
  }

  if (issue.message.includes("doesn't match Odoo 19 format")) {
    content = content.replace(
      /(['"'])version['"']\s*:\s*['"']([^'"']+)['"']/,
      "$1version$1: '19.0.1.0.0'"
    );
    modified = true;
  }

  if (modified) {
    file.content = content;
  }

  return modified;
}

function fixPythonIssue(file: GeneratedFile, issue: ValidationIssue): boolean {
  let content = file.content;
  let modified = false;

  if (issue.message.includes('@api.one') || issue.message.includes('@api.multi')) {
    content = content.replace(/@api\.one\s*\n/g, '');
    content = content.replace(/@api\.multi\s*\n/g, '');
    modified = true;
  }

  if (issue.message.includes('osv.osv') || issue.message.includes('osv.Model')) {
    content = content.replace(/from\s+osv\s+import\s+osv/g, 'from odoo import models');
    content = content.replace(/osv\.osv/g, 'models.Model');
    content = content.replace(/osv\.Model/g, 'models.Model');
    modified = true;
  }

  if (issue.message.includes('osv.except_osv')) {
    if (!content.includes('from odoo.exceptions import')) {
      content = 'from odoo.exceptions import UserError, ValidationError\n' + content;
    }
    content = content.replace(/raise\s+osv\.except_osv\(/g, 'raise UserError(');
    modified = true;
  }

  if (issue.message.includes('Field without string= label')) {
    const lines = content.split('\n');
    if (issue.line && issue.line > 0 && issue.line <= lines.length) {
      const lineIdx = issue.line - 1;
      const line = lines[lineIdx];

      const fieldMatch = line.match(/(\w+)\s*=\s*fields\.(Char|Integer|Float|Boolean|Date|Datetime|Many2one|One2many|Many2many)\(/);
      if (fieldMatch) {
        const fieldName = fieldMatch[1];
        const fieldLabel = fieldName.charAt(0).toUpperCase() + fieldName.slice(1).replace(/_/g, ' ');

        lines[lineIdx] = line.replace(
          /fields\.(Char|Integer|Float|Boolean|Date|Datetime|Many2one|One2many|Many2many)\(/,
          `fields.$1(string='${fieldLabel}', `
        );

        content = lines.join('\n');
        modified = true;
      }
    }
  }

  if (modified) {
    file.content = content;
  }

  return modified;
}

function fixXMLIssue(file: GeneratedFile, issue: ValidationIssue): boolean {
  let content = file.content;
  let modified = false;

  if (issue.message.includes('Root tag should be')) {
    if (!content.includes('<odoo>') && !content.includes('<openerp>')) {
      content = content.replace(/^/, '<?xml version="1.0" encoding="utf-8"?>\n<odoo>\n    <data>\n');
      content = content.replace(/$/, '\n    </data>\n</odoo>');
      modified = true;
    }
  }

  if (issue.message.includes("'states' is deprecated")) {
    content = content.replace(/states="([^"]+)"/g, (match, states) => {
      const stateList = states.split(',').map((s: string) => s.trim());
      return `invisible="state not in [${stateList.map((s: string) => `'${s}'`).join(', ')}]"`;
    });
    modified = true;
  }

  if (modified) {
    file.content = content;
  }

  return modified;
}

function fixSecurityIssue(files: GeneratedFile[], issue: ValidationIssue): boolean {
  if (issue.message.includes('Security file missing')) {
    const models = extractModelsFromFiles(files);

    if (models.length === 0) return false;

    const csvContent = generateSecurityCSV(models);

    files.push({
      path: 'security/ir.model.access.csv',
      content: csvContent,
      type: 'csv'
    });

    const manifest = files.find(f => f.path === '__manifest__.py');
    if (manifest) {
      if (!manifest.content.includes('security/ir.model.access.csv')) {
        manifest.content = manifest.content.replace(
          /(['"'])data['"']\s*:\s*\[/,
          "$1data$1: [\n        'security/ir.model.access.csv',"
        );
      }
    }

    return true;
  }

  if (issue.message.includes('Security file is empty')) {
    const securityFile = files.find(f => f.path === 'security/ir.model.access.csv');
    if (securityFile) {
      const models = extractModelsFromFiles(files);
      securityFile.content = generateSecurityCSV(models);
      return true;
    }
  }

  return false;
}

function fixStructureIssue(files: GeneratedFile[], issue: ValidationIssue): boolean {
  if (issue.message.includes('models/ directory exists but __init__.py is missing')) {
    const modelFiles = files
      .filter(f => f.path.startsWith('models/') && f.path.endsWith('.py') && !f.path.includes('__init__'))
      .map(f => f.path.replace('models/', '').replace('.py', ''));

    const initContent = modelFiles.map(name => `from . import ${name}`).join('\n') + '\n';

    files.push({
      path: 'models/__init__.py',
      content: initContent,
      type: 'python'
    });

    return true;
  }

  if (issue.message.includes('Required file missing: __init__.py')) {
    files.push({
      path: '__init__.py',
      content: 'from . import models\n',
      type: 'python'
    });

    return true;
  }

  return false;
}

function extractModelsFromFiles(files: GeneratedFile[]): string[] {
  const models: string[] = [];

  files.forEach(file => {
    if (file.path.endsWith('.py') && file.content.includes('_name =')) {
      const match = file.content.match(/_name\s*=\s*['"']([^'"']+)['"']/);
      if (match) {
        models.push(match[1]);
      }
    }
  });

  return models;
}

function generateSecurityCSV(models: string[]): string {
  let csv = 'id,name,model_id:id,group_id:id,perm_read,perm_write,perm_create,perm_unlink\n';

  models.forEach(model => {
    const modelName = model.replace(/\./g, '_');
    const modelId = `model_${modelName}`;

    csv += `access_${modelName}_user,access_${modelName}_user,${modelId},base.group_user,1,1,1,1\n`;
  });

  return csv;
}

export function getFixSuggestions(issues: ValidationIssue[]): string[] {
  const suggestions: string[] = [];
  const categories = new Set(issues.map(i => i.category));

  if (categories.has('security')) {
    suggestions.push('Run auto-fix to generate security rules automatically');
  }

  if (categories.has('python')) {
    suggestions.push('Update deprecated decorators and API calls');
  }

  if (categories.has('manifest')) {
    suggestions.push('Add missing manifest keys (license, author, category)');
  }

  if (categories.has('xml')) {
    suggestions.push('Fix XML structure and deprecated attributes');
  }

  return suggestions;
}
