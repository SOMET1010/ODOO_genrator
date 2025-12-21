export type FieldType =
  | 'char' | 'text' | 'html'
  | 'integer' | 'float' | 'monetary'
  | 'boolean'
  | 'date' | 'datetime'
  | 'selection'
  | 'many2one' | 'one2many' | 'many2many'
  | 'binary' | 'image';

export type ViewType = 'form' | 'tree' | 'kanban' | 'search' | 'calendar' | 'pivot' | 'graph';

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
  default?: string | number | boolean;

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
  inherits?: string;
  fields: OdooField[];
  _rec_name?: string;
  _order?: string;
  _sql_constraints?: SqlConstraint[];
  /** @deprecated Auto-generated from model name. Will be removed in future versions. */
  tableName?: string;
}

export interface OdooView {
  model: string;
  type: ViewType;
  arch: string;
  priority?: number;
  groups?: string[];
  /** @deprecated Use arch XML instead. Provided for backwards compatibility. */
  fields?: string[];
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

export const ODOO_CATEGORIES = [
  'Accounting',
  'Sales',
  'Purchases',
  'Inventory',
  'Manufacturing',
  'Human Resources',
  'Marketing',
  'Services',
  'Website',
  'Productivity',
  'Administration',
  'Customizations',
  'Hidden',
] as const;

export type OdooCategory = typeof ODOO_CATEGORIES[number];

export const STANDARD_GROUPS = [
  { id: 'base.group_user', name: 'Utilisateur interne' },
  { id: 'base.group_system', name: 'Administrateur' },
  { id: 'base.group_portal', name: 'Portail' },
  { id: 'base.group_public', name: 'Public' },
] as const;

export const STANDARD_MODELS = [
  'res.partner',
  'res.users',
  'res.company',
  'res.currency',
  'res.country',
  'ir.attachment',
  'mail.message',
  'mail.followers',
  'mail.activity',
  'product.product',
  'product.template',
  'product.category',
  'sale.order',
  'sale.order.line',
  'purchase.order',
  'purchase.order.line',
  'account.move',
  'account.move.line',
  'stock.picking',
  'stock.move',
  'hr.employee',
  'hr.department',
] as const;

export type StandardModel = typeof STANDARD_MODELS[number];
