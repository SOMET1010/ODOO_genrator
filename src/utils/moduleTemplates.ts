import { OdooModuleSpec } from '../types/odoo';

export interface ModuleTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  spec: OdooModuleSpec;
}

export const moduleTemplates: ModuleTemplate[] = [
  {
    id: 'crm-leads',
    name: 'Gestion des Leads',
    description: 'Module CRM pour gérer les prospects et opportunités commerciales',
    category: 'CRM',
    icon: '📊',
    spec: {
      name: 'Gestion des Leads',
      technicalName: 'crm_leads',
      version: '19.0.1.0.0',
      odooVersion: '19.0',
      category: 'CRM',
      summary: 'Gestion des prospects et opportunités',
      description: 'Module pour suivre et gérer les leads commerciaux',
      author: 'Votre Entreprise',
      website: 'https://www.example.com',
      license: 'LGPL-3',
      depends: ['base', 'crm'],
      models: [
        {
          name: 'Lead',
          description: 'Lead Commercial',
          tableName: 'x_crm_lead',
          fields: [
            { name: 'name', label: 'Nom', type: 'char', required: true },
            { name: 'contact_name', label: 'Contact', type: 'char', required: true },
            { name: 'email', label: 'Email', type: 'char' },
            { name: 'phone', label: 'Téléphone', type: 'char' },
            { name: 'company', label: 'Entreprise', type: 'char' },
            { name: 'expected_revenue', label: 'Revenu Estimé', type: 'float' },
            { name: 'probability', label: 'Probabilité (%)', type: 'integer' },
            { name: 'state', label: 'État', type: 'selection', selectionOptions: [
              { key: 'new', value: 'Nouveau' },
              { key: 'qualified', value: 'Qualifié' },
              { key: 'proposition', value: 'Proposition' },
              { key: 'won', value: 'Gagné' },
              { key: 'lost', value: 'Perdu' }
            ]},
            { name: 'user_id', label: 'Responsable', type: 'many2one', relation: 'res.users' },
            { name: 'notes', label: 'Notes', type: 'text' },
            { name: 'date_deadline', label: 'Date Limite', type: 'date' }
          ]
        }
      ],
      views: {},
      menus: [
        { name: 'Leads', sequence: 10 },
        { name: 'Tous les Leads', parent: 'Leads', sequence: 20 }
      ],
      security: {
        groups: [
          { id: 'group_user', name: 'Utilisateur', category: 'base.module_category_hidden' },
          { id: 'group_manager', name: 'Manager', category: 'base.module_category_hidden' }
        ],
        rules: [
          {
            model: 'x_crm_lead',
            groups: ['base.group_user'],
            permissions: ['read', 'write', 'create', 'unlink']
          }
        ]
      }
    }
  },
  {
    id: 'project-tasks',
    name: 'Gestion de Projets',
    description: 'Module complet pour gérer projets et tâches',
    category: 'Project',
    icon: '📋',
    spec: {
      name: 'Gestion de Projets',
      technicalName: 'project_management',
      version: '19.0.1.0.0',
      odooVersion: '19.0',
      category: 'Project Management',
      summary: 'Gestion de projets et tâches',
      description: 'Module pour organiser et suivre les projets et leurs tâches',
      author: 'Votre Entreprise',
      website: 'https://www.example.com',
      license: 'LGPL-3',
      depends: ['base', 'project'],
      models: [
        {
          name: 'Projet',
          description: 'Projet',
          tableName: 'x_project',
          fields: [
            { name: 'name', label: 'Nom', type: 'char', required: true },
            { name: 'description', label: 'Description', type: 'text' },
            { name: 'date_start', label: 'Date de Début', type: 'date', required: true },
            { name: 'date_end', label: 'Date de Fin', type: 'date' },
            { name: 'budget', label: 'Budget', type: 'float' },
            { name: 'manager_id', label: 'Responsable', type: 'many2one', relation: 'res.users', required: true },
            { name: 'state', label: 'État', type: 'selection', selectionOptions: [
              { key: 'draft', value: 'Brouillon' },
              { key: 'in_progress', value: 'En cours' },
              { key: 'done', value: 'Terminé' },
              { key: 'cancelled', value: 'Annulé' }
            ]},
            { name: 'priority', label: 'Priorité', type: 'selection', selectionOptions: [
              { key: 'low', value: 'Basse' },
              { key: 'normal', value: 'Normale' },
              { key: 'high', value: 'Haute' },
              { key: 'urgent', value: 'Urgente' }
            ]},
            { name: 'color', label: 'Couleur', type: 'integer' }
          ]
        },
        {
          name: 'Tâche',
          description: 'Tâche',
          tableName: 'x_task',
          fields: [
            { name: 'name', label: 'Titre', type: 'char', required: true },
            { name: 'description', label: 'Description', type: 'html' },
            { name: 'project_id', label: 'Projet', type: 'many2one', relation: 'x_project', required: true },
            { name: 'assigned_to', label: 'Assigné à', type: 'many2one', relation: 'res.users' },
            { name: 'date_deadline', label: 'Date Limite', type: 'date' },
            { name: 'priority', label: 'Priorité', type: 'selection', selectionOptions: [
              { key: 'low', value: 'Basse' },
              { key: 'normal', value: 'Normale' },
              { key: 'high', value: 'Haute' }
            ]},
            { name: 'state', label: 'État', type: 'selection', selectionOptions: [
              { key: 'todo', value: 'À faire' },
              { key: 'in_progress', value: 'En cours' },
              { key: 'done', value: 'Terminé' }
            ]},
            { name: 'progress', label: 'Progression (%)', type: 'integer' }
          ]
        }
      ],
      views: {},
      menus: [
        { name: 'Projets', sequence: 10 },
        { name: 'Tous les Projets', parent: 'Projets', sequence: 20 },
        { name: 'Mes Tâches', parent: 'Projets', sequence: 30 }
      ],
      security: {
        groups: [
          { id: 'group_user', name: 'Utilisateur', category: 'base.module_category_hidden' },
          { id: 'group_manager', name: 'Manager', category: 'base.module_category_hidden' }
        ],
        rules: [
          {
            model: 'x_project',
            groups: ['base.group_user'],
            permissions: ['read', 'write', 'create', 'unlink']
          },
          {
            model: 'x_task',
            groups: ['base.group_user'],
            permissions: ['read', 'write', 'create', 'unlink']
          }
        ]
      }
    }
  },
  {
    id: 'inventory-simple',
    name: 'Inventaire Simple',
    description: 'Gestion basique d\'inventaire et de stock',
    category: 'Inventory',
    icon: '📦',
    spec: {
      name: 'Inventaire Simple',
      technicalName: 'simple_inventory',
      version: '19.0.1.0.0',
      odooVersion: '19.0',
      category: 'Inventory',
      summary: 'Gestion d\'inventaire simplifiée',
      description: 'Module pour gérer les produits et le stock',
      author: 'Votre Entreprise',
      website: 'https://www.example.com',
      license: 'LGPL-3',
      depends: ['base', 'stock'],
      models: [
        {
          name: 'Produit',
          description: 'Produit',
          tableName: 'x_product',
          fields: [
            { name: 'name', label: 'Nom', type: 'char', required: true },
            { name: 'reference', label: 'Référence', type: 'char' },
            { name: 'description', label: 'Description', type: 'text' },
            { name: 'category', label: 'Catégorie', type: 'char' },
            { name: 'quantity', label: 'Quantité', type: 'integer', required: true },
            { name: 'unit_price', label: 'Prix Unitaire', type: 'float', required: true },
            { name: 'min_stock', label: 'Stock Minimum', type: 'integer' },
            { name: 'location', label: 'Emplacement', type: 'char' },
            { name: 'active', label: 'Actif', type: 'boolean' },
            { name: 'image', label: 'Image', type: 'binary' }
          ]
        },
        {
          name: 'Mouvement de Stock',
          description: 'Mouvement',
          tableName: 'x_stock_move',
          fields: [
            { name: 'name', label: 'Référence', type: 'char', required: true },
            { name: 'product_id', label: 'Produit', type: 'many2one', relation: 'x_product', required: true },
            { name: 'quantity', label: 'Quantité', type: 'integer', required: true },
            { name: 'move_type', label: 'Type', type: 'selection', selectionOptions: [
              { key: 'in', value: 'Entrée' },
              { key: 'out', value: 'Sortie' },
              { key: 'adjustment', value: 'Ajustement' }
            ]},
            { name: 'date', label: 'Date', type: 'datetime', required: true },
            { name: 'reason', label: 'Motif', type: 'text' }
          ]
        }
      ],
      views: {},
      menus: [
        { name: 'Inventaire', sequence: 10 },
        { name: 'Produits', parent: 'Inventaire', sequence: 20 },
        { name: 'Mouvements', parent: 'Inventaire', sequence: 30 }
      ],
      security: {
        groups: [
          { id: 'group_user', name: 'Utilisateur', category: 'base.module_category_hidden' },
          { id: 'group_manager', name: 'Manager', category: 'base.module_category_hidden' }
        ],
        rules: [
          {
            model: 'x_product',
            groups: ['base.group_user'],
            permissions: ['read', 'write', 'create', 'unlink']
          },
          {
            model: 'x_stock_move',
            groups: ['base.group_user'],
            permissions: ['read', 'write', 'create', 'unlink']
          }
        ]
      }
    }
  }
];
