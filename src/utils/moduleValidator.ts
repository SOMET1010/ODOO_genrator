import { GeneratedFile } from '../types/odoo';

export interface ValidationIssue {
  severity: 'error' | 'warning' | 'info';
  category: 'security' | 'python' | 'xml' | 'manifest' | 'structure';
  file: string;
  message: string;
  line?: number;
  autoFixable?: boolean;
}

export interface ValidationResult {
  passed: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  info: ValidationIssue[];
  score: number;
}

export function validateOdooModule(files: GeneratedFile[]): ValidationResult {
  const issues: ValidationIssue[] = [];

  validateManifest(files, issues);
  validateSecurity(files, issues);
  validatePython(files, issues);
  validateXML(files, issues);
  validateStructure(files, issues);

  const errors = issues.filter(i => i.severity === 'error');
  const warnings = issues.filter(i => i.severity === 'warning');
  const info = issues.filter(i => i.severity === 'info');

  const score = calculateScore(errors.length, warnings.length, info.length);

  return {
    passed: errors.length === 0,
    errors,
    warnings,
    info,
    score
  };
}

function validateManifest(files: GeneratedFile[], issues: ValidationIssue[]): void {
  const manifest = files.find(f => f.path === '__manifest__.py');

  if (!manifest) {
    issues.push({
      severity: 'error',
      category: 'manifest',
      file: '__manifest__.py',
      message: 'Manifest file is missing!',
      autoFixable: false
    });
    return;
  }

  const content = manifest.content;

  const requiredKeys = ['name', 'version', 'depends', 'author', 'category'];
  requiredKeys.forEach(key => {
    const regex = new RegExp(`['"]${key}['"]\\s*:`);
    if (!regex.test(content)) {
      issues.push({
        severity: key === 'name' || key === 'version' ? 'error' : 'warning',
        category: 'manifest',
        file: '__manifest__.py',
        message: `Missing required key: '${key}'`,
        autoFixable: true
      });
    }
  });

  if (!/['"']license['"']\s*:/.test(content)) {
    issues.push({
      severity: 'warning',
      category: 'manifest',
      file: '__manifest__.py',
      message: "License missing. Add 'license': 'LGPL-3' or 'OEEL-1'",
      autoFixable: true
    });
  }

  const versionMatch = content.match(/['"']version['"']\s*:\s*['"']([^'"']+)['"']/);
  if (versionMatch) {
    const version = versionMatch[1];
    if (!version.startsWith('17.0') && !version.startsWith('19.0')) {
      issues.push({
        severity: 'warning',
        category: 'manifest',
        file: '__manifest__.py',
        message: `Version ${version} doesn't match Odoo 19 format (expected 19.0.x.x.x)`,
        autoFixable: true
      });
    }
  }

  const dataMatch = content.match(/['"']data['"']\s*:\s*\[(.*?)\]/s);
  if (dataMatch) {
    const dataFiles = dataMatch[1].match(/['"']([^'"']+)['"']/g);
    if (dataFiles) {
      dataFiles.forEach(df => {
        const fileName = df.replace(/['"']/g, '');
        if (!files.some(f => f.path === fileName)) {
          issues.push({
            severity: 'error',
            category: 'manifest',
            file: '__manifest__.py',
            message: `Manifest lists '${fileName}' but file doesn't exist`,
            autoFixable: false
          });
        }
      });
    }
  }
}

function validateSecurity(files: GeneratedFile[], issues: ValidationIssue[]): void {
  const securityFile = files.find(f => f.path === 'security/ir.model.access.csv');

  if (!securityFile) {
    issues.push({
      severity: 'error',
      category: 'security',
      file: 'security/ir.model.access.csv',
      message: 'Security file missing! Models will be invisible to users.',
      autoFixable: true
    });
    return;
  }

  const lines = securityFile.content.split('\n').filter(l => l.trim());

  if (lines.length <= 1) {
    issues.push({
      severity: 'warning',
      category: 'security',
      file: 'security/ir.model.access.csv',
      message: 'Security file is empty (header only)',
      autoFixable: true
    });
    return;
  }

  lines.slice(1).forEach((line, idx) => {
    const parts = line.split(',');
    if (parts.length < 8) {
      issues.push({
        severity: 'error',
        category: 'security',
        file: 'security/ir.model.access.csv',
        message: `Line ${idx + 2}: Incomplete access rule (expected 8 columns, got ${parts.length})`,
        line: idx + 2,
        autoFixable: false
      });
    }

    if (parts.length >= 8) {
      const [id, name, modelId, groupId, permRead, permWrite, permCreate, permUnlink] = parts;

      if (!permRead || !permWrite || !permCreate || !permUnlink) {
        issues.push({
          severity: 'warning',
          category: 'security',
          file: 'security/ir.model.access.csv',
          message: `Line ${idx + 2}: Some permissions are empty`,
          line: idx + 2,
          autoFixable: false
        });
      }
    }
  });

  issues.push({
    severity: 'info',
    category: 'security',
    file: 'security/ir.model.access.csv',
    message: `Security file valid with ${lines.length - 1} access rules`,
    autoFixable: false
  });
}

function validatePython(files: GeneratedFile[], issues: ValidationIssue[]): void {
  const pyFiles = files.filter(f => f.path.endsWith('.py'));

  pyFiles.forEach(file => {
    const lines = file.content.split('\n');

    lines.forEach((line, idx) => {
      if (line.includes('@api.one') || line.includes('@api.multi')) {
        issues.push({
          severity: 'error',
          category: 'python',
          file: file.path,
          message: '@api.one and @api.multi removed in Odoo 11+ (use @api.model or remove)',
          line: idx + 1,
          autoFixable: true
        });
      }

      if (line.includes('osv.osv') || line.includes('osv.Model')) {
        issues.push({
          severity: 'error',
          category: 'python',
          file: file.path,
          message: 'Old osv API detected (removed in v11+, use models.Model)',
          line: idx + 1,
          autoFixable: true
        });
      }

      if (line.includes('.sudo().write(') || line.includes('.sudo().create(')) {
        issues.push({
          severity: 'warning',
          category: 'python',
          file: file.path,
          message: 'sudo() usage detected - ensure this is intentional for security',
          line: idx + 1,
          autoFixable: false
        });
      }

      const fieldMatch = line.match(/fields\.(Char|Integer|Float|Boolean|Date|Datetime|Many2one|One2many|Many2many)\(/);
      if (fieldMatch && !line.includes('string=') && !line.includes('compute=')) {
        issues.push({
          severity: 'warning',
          category: 'python',
          file: file.path,
          message: 'Field without string= label (bad practice)',
          line: idx + 1,
          autoFixable: true
        });
      }

      if (line.includes('raise osv.except_osv')) {
        issues.push({
          severity: 'error',
          category: 'python',
          file: file.path,
          message: 'osv.except_osv is obsolete (use UserError or ValidationError)',
          line: idx + 1,
          autoFixable: true
        });
      }
    });

    const hasModelClass = file.content.includes('models.Model');
    const hasName = /_name\s*=/.test(file.content);
    const hasInherit = /_inherit\s*=/.test(file.content);

    if (hasModelClass && hasName && !hasInherit && !file.path.includes('__init__')) {
      issues.push({
        severity: 'info',
        category: 'python',
        file: file.path,
        message: 'New model created without inheritance',
        autoFixable: false
      });
    }
  });
}

function validateXML(files: GeneratedFile[], issues: ValidationIssue[]): void {
  const xmlFiles = files.filter(f => f.path.endsWith('.xml'));

  xmlFiles.forEach(file => {
    const content = file.content;
    const lines = content.split('\n');

    if (!content.includes('<odoo>') && !content.includes('<openerp>')) {
      issues.push({
        severity: 'warning',
        category: 'xml',
        file: file.path,
        message: 'Root tag should be <odoo> or <openerp>',
        autoFixable: true
      });
    }

    lines.forEach((line, idx) => {
      if (line.includes('states=') && line.includes('<field')) {
        issues.push({
          severity: 'warning',
          category: 'xml',
          file: file.path,
          message: "Attribute 'states' is deprecated in v19, use 'invisible' instead",
          line: idx + 1,
          autoFixable: true
        });
      }

      if (line.includes('string=""') || line.includes("string=''")) {
        issues.push({
          severity: 'warning',
          category: 'xml',
          file: file.path,
          message: 'Empty string attribute found',
          line: idx + 1,
          autoFixable: false
        });
      }

      if (line.includes('<record') && !line.includes('id=')) {
        issues.push({
          severity: 'error',
          category: 'xml',
          file: file.path,
          message: '<record> tag without id attribute',
          line: idx + 1,
          autoFixable: false
        });
      }

      if (line.includes('<record') && !line.includes('model=')) {
        issues.push({
          severity: 'error',
          category: 'xml',
          file: file.path,
          message: '<record> tag without model attribute',
          line: idx + 1,
          autoFixable: false
        });
      }
    });

    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(content, 'text/xml');
      const parseError = xmlDoc.querySelector('parsererror');

      if (parseError) {
        issues.push({
          severity: 'error',
          category: 'xml',
          file: file.path,
          message: 'Invalid XML structure',
          autoFixable: false
        });
      }
    } catch (e) {
      issues.push({
        severity: 'error',
        category: 'xml',
        file: file.path,
        message: `XML parsing error: ${(e as Error).message}`,
        autoFixable: false
      });
    }
  });
}

function validateStructure(files: GeneratedFile[], issues: ValidationIssue[]): void {
  const requiredFiles = ['__init__.py', '__manifest__.py'];

  requiredFiles.forEach(fileName => {
    if (!files.some(f => f.path === fileName)) {
      issues.push({
        severity: 'error',
        category: 'structure',
        file: fileName,
        message: `Required file missing: ${fileName}`,
        autoFixable: true
      });
    }
  });

  const hasModelsDir = files.some(f => f.path.startsWith('models/'));
  const hasModelsInit = files.some(f => f.path === 'models/__init__.py');

  if (hasModelsDir && !hasModelsInit) {
    issues.push({
      severity: 'error',
      category: 'structure',
      file: 'models/__init__.py',
      message: 'models/ directory exists but __init__.py is missing',
      autoFixable: true
    });
  }

  const hasViewsDir = files.some(f => f.path.startsWith('views/'));
  if (!hasViewsDir) {
    issues.push({
      severity: 'info',
      category: 'structure',
      file: 'views/',
      message: 'No views directory found',
      autoFixable: false
    });
  }
}

function calculateScore(errors: number, warnings: number, info: number): number {
  let score = 100;

  score -= errors * 10;
  score -= warnings * 2;

  return Math.max(0, Math.min(100, score));
}

export function getScoreColor(score: number): string {
  if (score >= 90) return 'text-green-600';
  if (score >= 70) return 'text-yellow-600';
  if (score >= 50) return 'text-orange-600';
  return 'text-red-600';
}

export function getScoreLabel(score: number): string {
  if (score >= 90) return 'Excellent';
  if (score >= 70) return 'Good';
  if (score >= 50) return 'Fair';
  return 'Needs Work';
}
