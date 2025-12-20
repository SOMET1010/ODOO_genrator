import { OdooModuleSpec } from '../types/odoo';

export function normalizeSpec(spec: Partial<OdooModuleSpec> | null | undefined): OdooModuleSpec {
  if (!spec) {
    return getDefaultSpec();
  }

  const hasValidValue = (value: any) => value !== null && value !== undefined && value !== '';

  const normalized: OdooModuleSpec = {
    name: hasValidValue(spec.name) ? spec.name : 'Module sans nom',
    technicalName: hasValidValue(spec.technicalName) ? spec.technicalName : 'module_sans_nom',
    version: hasValidValue(spec.version) ? spec.version : '19.0.1.0.0',
    odooVersion: (hasValidValue(spec.odooVersion) ? spec.odooVersion : '19.0') as any,
    category: hasValidValue(spec.category) ? spec.category : 'Uncategorized',
    summary: hasValidValue(spec.summary) ? spec.summary : '',
    description: hasValidValue(spec.description) ? spec.description : '',
    author: hasValidValue(spec.author) ? spec.author : 'Your Company',
    website: hasValidValue(spec.website) ? spec.website : '',
    license: hasValidValue(spec.license) ? spec.license : 'LGPL-3',
    depends: Array.isArray(spec.depends) && spec.depends.length > 0 ? spec.depends : ['base'],
    models: Array.isArray(spec.models) ? spec.models.map(normalizeModel) : [],
    views: spec.views && typeof spec.views === 'object' ? spec.views : {},
    menus: Array.isArray(spec.menus) ? spec.menus.map(normalizeMenu) : [],
    security: spec.security ? {
      groups: Array.isArray(spec.security.groups) ? spec.security.groups : [],
      rules: Array.isArray(spec.security.rules) ? spec.security.rules : []
    } : {
      groups: [],
      rules: []
    }
  };

  return normalized;
}

function normalizeModel(model: any): any {
  return {
    name: model.name || 'unknown.model',
    description: model.description || 'Model',
    tableName: model.tableName || model.name?.replace(/\./g, '_') || 'unknown_model',
    inherits: model.inherits || undefined,
    fields: Array.isArray(model.fields) ? model.fields.map(normalizeField) : []
  };
}

function normalizeField(field: any): any {
  return {
    name: field.name || 'field',
    label: field.label || field.name || 'Field',
    type: field.type || 'char',
    required: Boolean(field.required),
    readonly: Boolean(field.readonly),
    relation: field.relation || undefined,
    selectionOptions: Array.isArray(field.selectionOptions) ? field.selectionOptions : undefined,
    help: field.help || undefined
  };
}

function normalizeMenu(menu: any): any {
  return {
    name: menu.name || 'Menu',
    parent: menu.parent || undefined,
    sequence: typeof menu.sequence === 'number' ? menu.sequence : 10,
    action: menu.action || undefined
  };
}

function getDefaultSpec(): OdooModuleSpec {
  return {
    name: 'Mon Module',
    technicalName: 'mon_module',
    version: '19.0.1.0.0',
    odooVersion: '19.0',
    category: 'Custom',
    summary: 'Module personnalisé',
    description: 'Description détaillée du module',
    author: 'Votre Entreprise',
    website: 'https://www.example.com',
    license: 'LGPL-3',
    depends: ['base'],
    models: [],
    views: {},
    menus: [],
    security: {
      groups: [],
      rules: []
    }
  };
}
