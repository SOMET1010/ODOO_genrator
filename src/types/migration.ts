export type OdooVersion = '8.0' | '9.0' | '10.0' | '11.0' | '12.0' | '13.0' | '14.0' | '15.0' | '16.0' | '17.0' | '18.0' | '19.0';

export interface MigrationIssue {
  type: 'error' | 'warning' | 'info';
  severity: 'critical' | 'high' | 'medium' | 'low';
  file: string;
  line?: number;
  message: string;
  suggestion?: string;
  autoFixable: boolean;
}

export interface MigrationChange {
  file: string;
  type: 'modified' | 'added' | 'removed' | 'renamed';
  description: string;
  oldContent?: string;
  newContent?: string;
}

export interface MigrationReport {
  sourceVersion: OdooVersion;
  targetVersion: OdooVersion;
  moduleName: string;
  timestamp: string;
  issues: MigrationIssue[];
  changes: MigrationChange[];
  summary: {
    totalFiles: number;
    modifiedFiles: number;
    addedFiles: number;
    removedFiles: number;
    criticalIssues: number;
    warnings: number;
    autoFixed: number;
  };
}

export interface ParsedOdooModule {
  manifest: {
    name: string;
    version: string;
    category: string;
    depends: string[];
    data: string[];
    demo?: string[];
    [key: string]: any;
  };
  pythonFiles: Array<{
    path: string;
    content: string;
    imports: string[];
    classes: string[];
    functions: string[];
  }>;
  xmlFiles: Array<{
    path: string;
    content: string;
    recordIds: string[];
    models: string[];
  }>;
  csvFiles: Array<{
    path: string;
    content: string;
  }>;
}
