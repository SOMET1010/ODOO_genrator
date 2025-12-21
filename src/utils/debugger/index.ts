import { OdooModuleSpec } from '../../types/odoo';
import { DebugReport, DebugIssue } from './types';
import { analyzeStructure } from './structureAnalyzer';
import { analyzeModels } from './modelsAnalyzer';
import { analyzeSecurity } from './securityAnalyzer';
import { analyzePerformance } from './performanceAnalyzer';
import { analyzeBestPractices } from './bestPracticesAnalyzer';
import { analyzeCompatibility } from './compatibilityAnalyzer';
import { analyzeGeneratedCode } from './codeAnalyzer';
import { calculateMetrics, calculateCodeQuality, calculateOverallHealth } from './metrics';

export function debugModule(spec: OdooModuleSpec, files: Record<string, string>): DebugReport {
  const issues: DebugIssue[] = [];

  analyzeStructure(spec, issues);
  analyzeModels(spec.models, issues);
  analyzeSecurity(spec, issues);
  analyzePerformance(spec, issues);
  analyzeBestPractices(spec, files, issues);
  analyzeCompatibility(spec, issues);
  analyzeGeneratedCode(files, issues);

  const metrics = calculateMetrics(spec, files);
  const codeQuality = calculateCodeQuality(spec, files, issues);
  const overallHealth = calculateOverallHealth(issues, codeQuality);

  return {
    timestamp: new Date().toISOString(),
    moduleName: spec.name,
    overallHealth,
    criticalIssues: issues.filter(i => i.severity === 'critical'),
    errors: issues.filter(i => i.severity === 'error'),
    warnings: issues.filter(i => i.severity === 'warning'),
    suggestions: issues.filter(i => i.severity === 'suggestion' || i.severity === 'info'),
    metrics,
    codeQuality
  };
}

export type { DebugIssue, DebugReport, ModuleMetrics, CodeQualityMetrics } from './types';
