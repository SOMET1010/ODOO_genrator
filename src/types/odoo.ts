export type FieldType =
  | 'char' | 'text' | 'html'
  | 'integer' | 'float' | 'monetary'
  | 'boolean'
  | 'date' | 'datetime'
  | 'selection'
  | 'many2one' | 'one2many' | 'many2many'
  | 'binary' | 'image';

export interface SelectionOption {
  key: string;
  value: string;
}

export interface OdooField {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  readonly?: boolean;
  help?: string;
  default?: any;

  relatedModel?: string;
  relationField?: string;
  domain?: string;

  selectionOptions?: SelectionOption[];

  compute?: string;
  store?: boolean;
  copy?: boolean;
  index?: boolean;
  translate?: boolean;
}

export interface SqlConstraint {
  name: string;
  sql: string;
  message: string;
}

export interface OdooModel {
  name: string;
  description: string;
  tableName: string;
  inherits?: string;
  fields: OdooField[];
  _rec_name?: string;
  _order?: string;
  _sql_constraints?: SqlConstraint[];
}

export interface OdooView {
  model?: string;
  type: 'tree' | 'form' | 'kanban' | 'search' | 'calendar' | 'pivot' | 'graph';
  fields: string[];
  arch?: string;
  priority?: number;
  groups?: string[];
}

export interface OdooMenu {
  id?: string;
  name: string;
  parent?: string;
  sequence: number;
  action?: string;
  groups?: string[];
}

export interface AccessRight {
  id: string;
  name: string;
  model: string;
  group: string;
  permRead: boolean;
  permWrite: boolean;
  permCreate: boolean;
  permUnlink: boolean;
}

export interface DataFile {
  filename: string;
  content: string;
}

export type OdooVersion = '17.0' | '18.0' | '19.0';
export type OdooLicense = 'LGPL-3' | 'AGPL-3' | 'OPL-1';

export interface SecurityGroup {
  id: string;
  name: string;
  category: string;
}

export interface SecurityRule {
  model: string;
  groups: string[];
  permissions: string[];
}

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
  license: OdooLicense;
  depends: string[];
  models: OdooModel[];
  views: Record<string, OdooView[]>;
  menus: OdooMenu[];
  security: {
    groups: SecurityGroup[];
    rules: SecurityRule[];
  };
  data?: DataFile[];
}

export interface GeneratedFile {
  path: string;
  content: string;
  type: 'python' | 'xml' | 'csv' | 'other';
}
