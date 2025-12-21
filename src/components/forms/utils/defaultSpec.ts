import { OdooModuleSpec } from '../../../types/odoo';

export const defaultSpec: OdooModuleSpec = {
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
  models: [
    {
      name: 'custom_model',
      description: 'Modèle Personnalisé',
      tableName: 'x_custom_model',
      fields: [
        { name: 'name', label: 'Nom', type: 'char', required: true },
        { name: 'description', label: 'Description', type: 'text' }
      ]
    }
  ],
  views: {},
  menus: [],
  security: {
    groups: [],
    rules: []
  }
};
