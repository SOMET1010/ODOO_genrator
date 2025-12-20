import type { OdooModuleSpec } from '../types/odoo';
import type { OdooVersion, VersionCompatibility, TestResult, ModuleAnalysis } from '../types/simulator';
import { detectOdooVersion } from './odooVersionDetector';
import { auditModule } from './staticAuditor';

const SUPPORTED_VERSIONS: OdooVersion[] = ['15.0', '16.0', '17.0', '18.0', '19.0'];

export function generateCompatibilityReport(
  spec: OdooModuleSpec,
  moduleId: string,
  moduleName: string
): TestResult {
  const startTime = Date.now();

  const analysis = detectOdooVersion(spec);

  const compatibility: VersionCompatibility[] = SUPPORTED_VERSIONS.map(version => {
    const issues = auditModule(spec, version);
    const errorCount = issues.filter(i => i.severity === 'error').length;
    const warningCount = issues.filter(i => i.severity === 'warning').length;

    const score = calculateCompatibilityScore(issues);
    const compatible = errorCount === 0 && score >= 0.7;

    return {
      version,
      compatible,
      issues,
      score,
    };
  });

  const totalIssues = compatibility.reduce((sum, c) => sum + c.issues.length, 0);
  const criticalIssues = compatibility.reduce(
    (sum, c) => sum + c.issues.filter(i => i.severity === 'error').length,
    0
  );
  const autoFixableIssues = compatibility.reduce(
    (sum, c) => sum + c.issues.filter(i => i.autoFixAvailable).length,
    0
  );

  const duration = Date.now() - startTime;

  return {
    id: `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date(),
    moduleId,
    moduleName,
    analysis,
    compatibility,
    totalIssues,
    criticalIssues,
    autoFixableIssues,
    duration,
  };
}

function calculateCompatibilityScore(issues: any[]): number {
  if (issues.length === 0) return 1.0;

  let score = 1.0;

  issues.forEach(issue => {
    switch (issue.severity) {
      case 'error':
        score -= 0.15;
        break;
      case 'warning':
        score -= 0.05;
        break;
      case 'info':
        score -= 0.01;
        break;
    }
  });

  return Math.max(score, 0);
}

export function getCompatibilityLabel(score: number): string {
  if (score >= 0.9) return 'Excellent';
  if (score >= 0.7) return 'Good';
  if (score >= 0.5) return 'Fair';
  if (score >= 0.3) return 'Poor';
  return 'Critical';
}

export function getCompatibilityColor(score: number): string {
  if (score >= 0.9) return 'text-green-600';
  if (score >= 0.7) return 'text-blue-600';
  if (score >= 0.5) return 'text-yellow-600';
  if (score >= 0.3) return 'text-orange-600';
  return 'text-red-600';
}

export function groupIssuesByCategory(issues: any[]): Record<string, any[]> {
  const grouped: Record<string, any[]> = {};

  issues.forEach(issue => {
    if (!grouped[issue.category]) {
      grouped[issue.category] = [];
    }
    grouped[issue.category].push(issue);
  });

  return grouped;
}

export function prioritizeIssues(issues: any[]): any[] {
  return [...issues].sort((a, b) => {
    const severityOrder = { error: 0, warning: 1, info: 2 };
    const severityDiff = severityOrder[a.severity as keyof typeof severityOrder] -
                        severityOrder[b.severity as keyof typeof severityOrder];

    if (severityDiff !== 0) return severityDiff;

    if (a.autoFixAvailable && !b.autoFixAvailable) return -1;
    if (!a.autoFixAvailable && b.autoFixAvailable) return 1;

    return 0;
  });
}

export function getRecommendedVersion(compatibility: VersionCompatibility[]): OdooVersion {
  const sortedByScore = [...compatibility].sort((a, b) => b.score - a.score);
  return sortedByScore[0].version;
}

export function getMigrationPath(
  currentVersion: OdooVersion,
  targetVersion: OdooVersion
): OdooVersion[] {
  const versionOrder: OdooVersion[] = ['15.0', '16.0', '17.0', '18.0', '19.0'];

  const currentIndex = versionOrder.indexOf(currentVersion);
  const targetIndex = versionOrder.indexOf(targetVersion);

  if (currentIndex === -1 || targetIndex === -1) return [];

  if (currentIndex < targetIndex) {
    return versionOrder.slice(currentIndex, targetIndex + 1);
  } else {
    return versionOrder.slice(targetIndex, currentIndex + 1).reverse();
  }
}

export function generateMigrationSummary(
  currentVersion: OdooVersion,
  targetVersion: OdooVersion,
  compatibility: VersionCompatibility[]
): string {
  const path = getMigrationPath(currentVersion, targetVersion);
  const targetCompat = compatibility.find(c => c.version === targetVersion);

  if (!targetCompat) return 'Unable to generate migration summary';

  const errorCount = targetCompat.issues.filter(i => i.severity === 'error').length;
  const warningCount = targetCompat.issues.filter(i => i.severity === 'warning').length;

  let summary = `Migration from Odoo ${currentVersion} to ${targetVersion}:\n\n`;
  summary += `Path: ${path.join(' → ')}\n\n`;
  summary += `Compatibility Score: ${(targetCompat.score * 100).toFixed(0)}%\n`;
  summary += `Status: ${targetCompat.compatible ? '✓ Compatible' : '✗ Incompatible'}\n\n`;
  summary += `Issues Found:\n`;
  summary += `- ${errorCount} critical errors\n`;
  summary += `- ${warningCount} warnings\n`;
  summary += `- ${targetCompat.issues.filter(i => i.autoFixAvailable).length} auto-fixable\n\n`;

  if (errorCount > 0) {
    summary += `Action Required: Fix ${errorCount} critical error(s) before migration.\n`;
  } else if (warningCount > 0) {
    summary += `Recommended: Review ${warningCount} warning(s) before migration.\n`;
  } else {
    summary += `Status: Module is ready for migration!\n`;
  }

  return summary;
}
