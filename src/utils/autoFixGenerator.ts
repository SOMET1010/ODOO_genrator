import type { OdooModuleSpec } from '../types/odoo';
import type { TestIssue, AutoFixSuggestion } from '../types/simulator';

export function generateAutoFixes(issues: TestIssue[]): AutoFixSuggestion[] {
  return issues
    .filter(issue => issue.autoFixAvailable && issue.autoFix)
    .map(issue => ({
      issueId: issue.id,
      description: issue.autoFix!.description,
      confidence: calculateFixConfidence(issue),
      changes: [
        {
          file: issue.file,
          oldCode: issue.autoFix!.oldCode,
          newCode: issue.autoFix!.newCode,
          line: issue.line || 0,
        },
      ],
    }));
}

function calculateFixConfidence(issue: TestIssue): number {
  if (issue.severity === 'error' && issue.category === 'deprecated') {
    return 0.95;
  }

  if (issue.severity === 'warning' && issue.category === 'compatibility') {
    return 0.85;
  }

  if (issue.category === 'best_practices') {
    return 0.75;
  }

  return 0.5;
}

export function applyAutoFixes(spec: OdooModuleSpec, fixes: AutoFixSuggestion[]): OdooModuleSpec {
  const updatedSpec = JSON.parse(JSON.stringify(spec));

  fixes.forEach(fix => {
    fix.changes.forEach(change => {
      applyChange(updatedSpec, change);
    });
  });

  return updatedSpec;
}

function applyChange(spec: OdooModuleSpec, change: { file: string; oldCode: string; newCode: string }): void {
  if (change.file === '__manifest__.py') {
    applyManifestChange(spec, change);
  } else if (change.file.startsWith('models/')) {
    applyModelChange(spec.models || [], change);
  } else if (change.file.startsWith('views/')) {
    const viewsArray = Object.values(spec.views || {}).flat();
    applyViewChange(viewsArray, change);
  }
}

function applyManifestChange(spec: OdooModuleSpec, change: { oldCode: string; newCode: string }): void {
  if (!spec) return;

  if (change.oldCode.includes('version')) {
    const versionMatch = change.newCode.match(/"version": "([^"]+)"/);
    if (versionMatch) {
      spec.version = versionMatch[1];
    }
  }

  if (change.oldCode.includes('license')) {
    const licenseMatch = change.newCode.match(/"license": "([^"]+)"/);
    if (licenseMatch) {
      spec.license = licenseMatch[1];
    }
  }

  if (change.oldCode.includes('depends')) {
    spec.depends = ['base'];
  }
}

function applyModelChange(models: any[], change: { file: string; oldCode: string; newCode: string }): void {
  models.forEach(model => {
    if (model.fields) {
      model.fields.forEach((field: any) => {
        if (field.track_visibility && change.oldCode.includes('track_visibility')) {
          delete field.track_visibility;
          field.tracking = true;
        }
      });
    }

    if (model.inherits && change.oldCode.includes('_inherits')) {
      model.inherit = model.inherits;
      delete model.inherits;
    }
  });
}

function applyViewChange(views: any[], change: { file: string; oldCode: string; newCode: string }): void {
  views.forEach(view => {
    const viewStr = JSON.stringify(view);
    if (viewStr.includes(change.oldCode)) {
      Object.assign(view, JSON.parse(viewStr.replace(change.oldCode, change.newCode)));
    }
  });
}

export function previewAutoFix(issue: TestIssue): string {
  if (!issue.autoFix) return 'No auto-fix available';

  return `
File: ${issue.file}
${issue.line ? `Line: ${issue.line}` : ''}

Issue: ${issue.message}

Current Code:
${issue.autoFix.oldCode}

Suggested Fix:
${issue.autoFix.newCode}

Confidence: ${calculateFixConfidence(issue) * 100}%
  `.trim();
}

export function batchApplyFixes(spec: OdooModuleSpec, issueIds: string[], allIssues: TestIssue[]): OdooModuleSpec {
  const selectedIssues = allIssues.filter(issue => issueIds.includes(issue.id));
  const fixes = generateAutoFixes(selectedIssues);
  return applyAutoFixes(spec, fixes);
}

export function canAutoFix(issue: TestIssue): boolean {
  return issue.autoFixAvailable && issue.autoFix !== undefined;
}

export function getAutoFixSummary(issues: TestIssue[]): {
  total: number;
  byCategory: Record<string, number>;
  bySeverity: Record<string, number>;
} {
  const autoFixableIssues = issues.filter(canAutoFix);

  const byCategory: Record<string, number> = {};
  const bySeverity: Record<string, number> = {};

  autoFixableIssues.forEach(issue => {
    byCategory[issue.category] = (byCategory[issue.category] || 0) + 1;
    bySeverity[issue.severity] = (bySeverity[issue.severity] || 0) + 1;
  });

  return {
    total: autoFixableIssues.length,
    byCategory,
    bySeverity,
  };
}
