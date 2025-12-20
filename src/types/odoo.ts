export interface OdooField {
  name: string;
  label: string;
  type: 'char' | 'text' | 'integer' | 'float' | 'boolean' | 'date' | 'datetime' | 'many2one' | 'one2many' | 'many2many' | 'selection' | 'binary' | 'html';
  required?: boolean;
  readonly?: boolean;
  relation?: string;
  selectionOptions?: Array<{ key: string; value: string }>;
  help?: string;
}

export interface OdooModel {
  name: string;
  description: string;
  tableName: string;
  inherits?: string;
  fields: OdooField[];
}

export interface OdooView {
  type: 'tree' | 'form' | 'kanban' | 'search' | 'calendar' | 'pivot' | 'graph';
  fields: string[];
}

export interface OdooMenu {
  name: string;
  parent?: string;
  sequence: number;
  action?: string;
}

export type OdooVersion = '17.0' | '18.0' | '19.0';

export interface OdooModuleSpec {
  name: string;
  technicalName: string;
  version: string;
  odooVersion: OdooVersion;
  category: string;
  summary: string;
  description: string;
  author: string;
  website: string;
  license: string;
  depends: string[];
  models: OdooModel[];
  views: Record<string, OdooView[]>;
  menus: OdooMenu[];
  security: {
    groups: Array<{ id: string; name: string; category: string }>;
    rules: Array<{ model: string; groups: string[]; permissions: string[] }>;
  };
}

export interface GeneratedFile {
  path: string;
  content: string;
  type: 'python' | 'xml' | 'csv' | 'other';
}
