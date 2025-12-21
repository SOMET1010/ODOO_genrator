export interface DebugIssue {
  severity: 'critical' | 'error' | 'warning' | 'info' | 'suggestion';
  category: 'performance' | 'security' | 'best_practice' | 'compatibility' | 'structure' | 'naming';
  title: string;
  description: string;
  location?: string;
  suggestion?: string;
  autoFixable: boolean;
  fixDescription?: string;
}

export interface DebugReport {
  timestamp: string;
  moduleName: string;
  overallHealth: number;
  criticalIssues: DebugIssue[];
  errors: DebugIssue[];
  warnings: DebugIssue[];
  suggestions: DebugIssue[];
  metrics: ModuleMetrics;
  codeQuality: CodeQualityMetrics;
}

export interface ModuleMetrics {
  totalModels: number;
  totalFields: number;
  totalFiles: number;
  linesOfCode: number;
  complexity: number;
  modelComplexity: Record<string, number>;
  dependencies: string[];
  securityRules: number;
  menuItems: number;
  views: {
    form: number;
    list: number;
    kanban: number;
    calendar: number;
    pivot: number;
    graph: number;
  };
}

export interface CodeQualityMetrics {
  score: number;
  maintainability: number;
  readability: number;
  documentation: number;
  testability: number;
  security: number;
}
