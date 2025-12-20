import type { OdooModuleSpec } from '../types/odoo';
import type { TestIssue, OdooVersion, TestCategory, TestSeverity } from '../types/simulator';

let issueIdCounter = 0;

function generateIssueId(): string {
  return `issue_${Date.now()}_${++issueIdCounter}`;
}

export function auditModule(spec: OdooModuleSpec, targetVersion: OdooVersion): TestIssue[] {
  const issues: TestIssue[] = [];

  auditManifest(spec, issues, targetVersion);
  auditModels(spec.models || [], issues, targetVersion);
  const viewsArray = Object.values(spec.views || {}).flat();
  auditViews(viewsArray, issues, targetVersion);
  auditSecurity(spec.security, issues, targetVersion);

  return issues;
}

function auditManifest(spec: OdooModuleSpec, issues: TestIssue[], targetVersion: OdooVersion): void {
  if (!spec) {
    issues.push({
      id: generateIssueId(),
      category: 'syntax',
      severity: 'error',
      message: 'Missing module specification',
      file: '__manifest__.py',
      suggestion: 'Create a __manifest__.py file with required fields: name, version, depends',
      autoFixAvailable: false,
    });
    return;
  }

  if (!spec.name) {
    issues.push({
      id: generateIssueId(),
      category: 'syntax',
      severity: 'error',
      message: 'Missing required field: name',
      file: '__manifest__.py',
      suggestion: 'Add "name" field to manifest',
      autoFixAvailable: false,
    });
  }

  if (!spec.version) {
    issues.push({
      id: generateIssueId(),
      category: 'syntax',
      severity: 'warning',
      message: 'Missing version field in manifest',
      file: '__manifest__.py',
      suggestion: `Set version to "${targetVersion}.1.0.0"`,
      autoFixAvailable: true,
      autoFix: {
        description: 'Add version field',
        oldCode: '',
        newCode: `"version": "${targetVersion}.1.0.0"`,
      },
    });
  } else if (!spec.version.startsWith(targetVersion)) {
    issues.push({
      id: generateIssueId(),
      category: 'compatibility',
      severity: 'warning',
      message: `Module version ${spec.version} may not be compatible with Odoo ${targetVersion}`,
      file: '__manifest__.py',
      suggestion: `Update version to start with ${targetVersion}`,
      autoFixAvailable: true,
      autoFix: {
        description: 'Update version',
        oldCode: `"version": "${spec.version}"`,
        newCode: `"version": "${targetVersion}.${spec.version.split('.').slice(1).join('.')}"`,
      },
    });
  }

  if (!spec.depends || spec.depends.length === 0) {
    issues.push({
      id: generateIssueId(),
      category: 'best_practices',
      severity: 'warning',
      message: 'No dependencies specified',
      file: '__manifest__.py',
      suggestion: 'Add at least ["base"] as dependency',
      autoFixAvailable: true,
      autoFix: {
        description: 'Add base dependency',
        oldCode: '',
        newCode: '"depends": ["base"]',
      },
    });
  }

  if (targetVersion === '19.0' && spec.license !== 'LGPL-3') {
    issues.push({
      id: generateIssueId(),
      category: 'best_practices',
      severity: 'info',
      message: 'Odoo 19.0 recommends using LGPL-3 license',
      file: '__manifest__.py',
      suggestion: 'Update license to LGPL-3',
      autoFixAvailable: true,
      autoFix: {
        description: 'Update license',
        oldCode: `"license": "${spec.license || 'AGPL-3'}"`,
        newCode: '"license": "LGPL-3"',
      },
    });
  }
}

function auditModels(models: any[], issues: TestIssue[], targetVersion: OdooVersion): void {
  models.forEach((model, index) => {
    const modelFile = `models/${model.name || `model_${index}`}.py`;

    if (!model.name) {
      issues.push({
        id: generateIssueId(),
        category: 'syntax',
        severity: 'error',
        message: 'Model missing _name attribute',
        file: modelFile,
        suggestion: 'Add _name = "module.model" to model definition',
        autoFixAvailable: false,
      });
    }

    if (model.inherits && targetVersion >= '17.0') {
      issues.push({
        id: generateIssueId(),
        category: 'deprecated',
        severity: 'warning',
        message: '_inherits is deprecated, use _inherit instead',
        file: modelFile,
        suggestion: 'Replace _inherits with _inherit',
        autoFixAvailable: true,
        autoFix: {
          description: 'Update inheritance',
          oldCode: '_inherits = ',
          newCode: '_inherit = ',
        },
      });
    }

    if (model.fields) {
      model.fields.forEach((field: any) => {
        auditField(field, modelFile, issues, targetVersion);
      });
    }

    if (targetVersion === '19.0' && model.methods) {
      model.methods.forEach((method: any) => {
        if (method.decorators?.includes('api.multi')) {
          issues.push({
            id: generateIssueId(),
            category: 'deprecated',
            severity: 'error',
            message: '@api.multi is removed in Odoo 19.0',
            file: modelFile,
            code: method.code,
            suggestion: 'Remove @api.multi decorator',
            autoFixAvailable: true,
            autoFix: {
              description: 'Remove deprecated decorator',
              oldCode: '@api.multi',
              newCode: '',
            },
          });
        }

        if (method.decorators?.includes('api.one')) {
          issues.push({
            id: generateIssueId(),
            category: 'deprecated',
            severity: 'error',
            message: '@api.one is removed in Odoo 19.0',
            file: modelFile,
            code: method.code,
            suggestion: 'Remove @api.one decorator and update method logic',
            autoFixAvailable: true,
            autoFix: {
              description: 'Remove deprecated decorator',
              oldCode: '@api.one',
              newCode: '',
            },
          });
        }
      });
    }
  });
}

function auditField(field: any, modelFile: string, issues: TestIssue[], targetVersion: OdooVersion): void {
  if (!field.name) {
    issues.push({
      id: generateIssueId(),
      category: 'syntax',
      severity: 'error',
      message: 'Field missing name',
      file: modelFile,
      suggestion: 'Add name to field definition',
      autoFixAvailable: false,
    });
    return;
  }

  if (field.type === 'one2many' && !field.relation) {
    issues.push({
      id: generateIssueId(),
      category: 'syntax',
      severity: 'error',
      message: `One2many field "${field.name}" missing comodel_name`,
      file: modelFile,
      suggestion: 'Add comodel_name parameter',
      autoFixAvailable: false,
    });
  }

  if (field.type === 'many2many' && !field.relation) {
    issues.push({
      id: generateIssueId(),
      category: 'syntax',
      severity: 'error',
      message: `Many2many field "${field.name}" missing comodel_name`,
      file: modelFile,
      suggestion: 'Add comodel_name parameter',
      autoFixAvailable: false,
    });
  }

  if (targetVersion >= '18.0' && field.oldname) {
    issues.push({
      id: generateIssueId(),
      category: 'deprecated',
      severity: 'warning',
      message: `Field "${field.name}" uses deprecated oldname parameter`,
      file: modelFile,
      suggestion: 'Remove oldname parameter and use migration script',
      autoFixAvailable: false,
    });
  }

  if (targetVersion === '19.0' && field.track_visibility) {
    issues.push({
      id: generateIssueId(),
      category: 'deprecated',
      severity: 'error',
      message: `Field "${field.name}" uses removed track_visibility parameter`,
      file: modelFile,
      suggestion: 'Replace with tracking=True',
      autoFixAvailable: true,
      autoFix: {
        description: 'Update to new tracking API',
        oldCode: 'track_visibility="onchange"',
        newCode: 'tracking=True',
      },
    });
  }
}

function auditViews(views: any[], issues: TestIssue[], targetVersion: OdooVersion): void {
  views.forEach((view, index) => {
    const viewFile = `views/view_${index}.xml`;
    const viewStr = JSON.stringify(view);

    if (viewStr.length === 0) {
      issues.push({
        id: generateIssueId(),
        category: 'syntax',
        severity: 'warning',
        message: 'Empty view definition',
        file: viewFile,
        suggestion: 'Add fields to view',
        autoFixAvailable: false,
      });
    }
  });
}

function auditSecurity(security: any, issues: TestIssue[], targetVersion: OdooVersion): void {
  if (!security || (!security.groups && !security.rules)) {
    issues.push({
      id: generateIssueId(),
      category: 'security',
      severity: 'warning',
      message: 'No security rules defined',
      file: 'security/ir.model.access.csv',
      suggestion: 'Define access rights for your models',
      autoFixAvailable: false,
    });
    return;
  }

  if (!security.groups || security.groups.length === 0) {
    issues.push({
      id: generateIssueId(),
      category: 'security',
      severity: 'info',
      message: 'No security groups defined',
      file: 'security/security.xml',
      suggestion: 'Consider creating security groups for better access control',
      autoFixAvailable: false,
    });
  }

  if (!security.rules || security.rules.length === 0) {
    issues.push({
      id: generateIssueId(),
      category: 'security',
      severity: 'warning',
      message: 'No access rules defined',
      file: 'security/ir.model.access.csv',
      suggestion: 'Define access rules for your models',
      autoFixAvailable: false,
    });
  }
}
