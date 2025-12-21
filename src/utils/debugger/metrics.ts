import { OdooModuleSpec } from '../../types/odoo';
import { DebugIssue, ModuleMetrics, CodeQualityMetrics } from './types';

export function calculateMetrics(spec: OdooModuleSpec, files: Record<string, string>): ModuleMetrics {
  const totalFields = spec.models.reduce((sum, model) => sum + model.fields.length, 0);
  const linesOfCode = Object.values(files).reduce((sum, content) => sum + content.split('\n').length, 0);

  const modelComplexity: Record<string, number> = {};
  spec.models.forEach(model => {
    modelComplexity[model.name] = model.fields.length;
  });

  return {
    totalModels: spec.models.length,
    totalFields,
    totalFiles: Object.keys(files).length,
    linesOfCode,
    complexity: Math.round(totalFields / Math.max(spec.models.length, 1)),
    modelComplexity,
    dependencies: spec.depends,
    securityRules: spec.security.rules.length,
    menuItems: spec.menus.length,
    views: {
      form: spec.views.filter(v => v.type === 'form').length,
      list: spec.views.filter(v => v.type === 'tree').length,
      kanban: spec.views.filter(v => v.type === 'kanban').length,
      calendar: spec.views.filter(v => v.type === 'calendar').length,
      pivot: spec.views.filter(v => v.type === 'pivot').length,
      graph: spec.views.filter(v => v.type === 'graph').length
    }
  };
}

export function calculateCodeQuality(spec: OdooModuleSpec, files: Record<string, string>, issues: DebugIssue[]): CodeQualityMetrics {
  const criticalCount = issues.filter(i => i.severity === 'critical').length;
  const errorCount = issues.filter(i => i.severity === 'error').length;
  const warningCount = issues.filter(i => i.severity === 'warning').length;

  const score = Math.max(0, 100 - (criticalCount * 20) - (errorCount * 10) - (warningCount * 5));

  const maintainability = Math.max(0, 100 - (spec.models.length > 10 ? 20 : 0) - (errorCount * 5));

  const readability = Math.max(0, 100 - (warningCount * 3));

  const hasDescription = spec.description && spec.description.length > 50;
  const hasReadme = Object.keys(files).some(f => f.includes('README'));
  const documentation = (hasDescription ? 50 : 0) + (hasReadme ? 50 : 0);

  const testability = Math.max(0, 100 - (spec.models.length > 20 ? 30 : 0));

  const securityIssues = issues.filter(i => i.category === 'security').length;
  const security = Math.max(0, 100 - (securityIssues * 15));

  return {
    score,
    maintainability,
    readability,
    documentation,
    testability,
    security
  };
}

export function calculateOverallHealth(issues: DebugIssue[], codeQuality: CodeQualityMetrics): number {
  const criticalCount = issues.filter(i => i.severity === 'critical').length;
  const errorCount = issues.filter(i => i.severity === 'error').length;

  if (criticalCount > 0) {
    return Math.min(30, codeQuality.score / 3);
  }

  if (errorCount > 0) {
    return Math.min(60, codeQuality.score * 0.6);
  }

  return codeQuality.score;
}
