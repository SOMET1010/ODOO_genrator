export type OdooVersion = '15.0' | '16.0' | '17.0' | '18.0' | '19.0';

export type TestSeverity = 'error' | 'warning' | 'info';

export type TestCategory =
  | 'syntax'
  | 'compatibility'
  | 'deprecated'
  | 'security'
  | 'performance'
  | 'best_practices'
  | 'imports'
  | 'models'
  | 'views'
  | 'controllers'
  | 'api';

export interface TestIssue {
  id: string;
  category: TestCategory;
  severity: TestSeverity;
  message: string;
  file: string;
  line?: number;
  column?: number;
  code?: string;
  suggestion?: string;
  autoFixAvailable: boolean;
  autoFix?: {
    description: string;
    oldCode: string;
    newCode: string;
  };
}

export interface VersionCompatibility {
  version: OdooVersion;
  compatible: boolean;
  issues: TestIssue[];
  score: number;
}

export interface ModuleAnalysis {
  detectedVersion: OdooVersion;
  confidence: number;
  manifest: {
    name: string;
    version: string;
    depends: string[];
    author?: string;
    category?: string;
  };
  files: {
    python: number;
    xml: number;
    js: number;
    css: number;
    other: number;
  };
  complexity: {
    models: number;
    views: number;
    controllers: number;
    security: number;
    workflows: number;
  };
}

export interface TestResult {
  id: string;
  timestamp: Date;
  moduleId: string;
  moduleName: string;
  analysis: ModuleAnalysis;
  compatibility: VersionCompatibility[];
  totalIssues: number;
  criticalIssues: number;
  autoFixableIssues: number;
  duration: number;
}

export interface TestHistory {
  id: string;
  userId: string;
  projectId: string;
  testResult: TestResult;
  createdAt: Date;
}

export interface AutoFixSuggestion {
  issueId: string;
  description: string;
  confidence: number;
  changes: {
    file: string;
    oldCode: string;
    newCode: string;
    line: number;
  }[];
}
