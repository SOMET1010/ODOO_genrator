import { OdooModuleSpec } from '../types/odoo';

export interface ModuleTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  icon: string;
  minVersion: string;
  spec: Partial<OdooModuleSpec>;
}

export const v19Templates: ModuleTemplate[] = [
  {
    id: 'crm_v19',
    name: 'Modern CRM Module',
    category: 'Sales',
    description: 'Full-featured CRM with Odoo v19 best practices',
    icon: 'Users',
    minVersion: '19.0',
    spec: {
      name: 'Modern CRM',
      technicalName: 'modern_crm',
      version: '19.0.1.0.0',
      odooVersion: '19.0',
      category: 'Sales',
      summary: 'Customer Relationship Management',
      description: 'Manage leads, opportunities, and customers with modern UI',
      depends: ['base', 'mail', 'contacts'],
      models: [
        {
          name: 'lead',
          description: 'Lead/Opportunity',
          tableName: 'crm_lead',
          fields: [
            { name: 'name', label: 'Opportunity', type: 'char', required: true },
            { name: 'partner_id', label: 'Customer', type: 'many2one', relation: 'res.partner' },
            { name: 'user_id', label: 'Salesperson', type: 'many2one', relation: 'res.users' },
            { name: 'expected_revenue', label: 'Expected Revenue', type: 'float' },
            { name: 'probability', label: 'Success Rate (%)', type: 'float' },
            { name: 'stage_id', label: 'Stage', type: 'many2one', relation: 'crm.stage' },
            { name: 'tag_ids', label: 'Tags', type: 'many2many', relation: 'crm.tag' },
            { name: 'priority', label: 'Priority', type: 'selection', selectionOptions: [
              { key: '0', value: 'Low' },
              { key: '1', value: 'Medium' },
              { key: '2', value: 'High' },
              { key: '3', value: 'Urgent' },
            ]},
            { name: 'date_deadline', label: 'Expected Closing', type: 'date' },
            { name: 'description', label: 'Notes', type: 'html' },
          ],
        },
        {
          name: 'stage',
          description: 'CRM Stage',
          tableName: 'crm_stage',
          fields: [
            { name: 'name', label: 'Stage Name', type: 'char', required: true },
            { name: 'sequence', label: 'Sequence', type: 'integer' },
            { name: 'fold', label: 'Folded in Kanban', type: 'boolean' },
          ],
        },
      ],
      menus: [
        { name: 'CRM', sequence: 10 },
        { name: 'Leads', parent: 'menu_crm', sequence: 10 },
        { name: 'Configuration', parent: 'menu_crm', sequence: 100 },
      ],
      security: {
        groups: [
          { id: 'group_crm_user', name: 'CRM User', category: 'base.module_category_sales_crm' },
          { id: 'group_crm_manager', name: 'CRM Manager', category: 'base.module_category_sales_crm' },
        ],
        rules: [
          { model: 'crm_lead', groups: ['group_crm_user'], permissions: ['read', 'write', 'create', 'unlink'] },
          { model: 'crm_stage', groups: ['group_crm_user'], permissions: ['read'] },
          { model: 'crm_stage', groups: ['group_crm_manager'], permissions: ['read', 'write', 'create', 'unlink'] },
        ],
      },
      views: {},
    },
  },
  {
    id: 'project_v19',
    name: 'Project Management',
    category: 'Project',
    description: 'Modern project and task management',
    icon: 'FolderKanban',
    minVersion: '19.0',
    spec: {
      name: 'Project Management',
      technicalName: 'project_mgmt',
      version: '19.0.1.0.0',
      odooVersion: '19.0',
      category: 'Project',
      summary: 'Manage projects and tasks',
      description: 'Complete project management with tasks, milestones, and reporting',
      depends: ['base', 'mail'],
      models: [
        {
          name: 'project',
          description: 'Project',
          tableName: 'project_project',
          fields: [
            { name: 'name', label: 'Project Name', type: 'char', required: true },
            { name: 'user_id', label: 'Project Manager', type: 'many2one', relation: 'res.users' },
            { name: 'partner_id', label: 'Customer', type: 'many2one', relation: 'res.partner' },
            { name: 'date_start', label: 'Start Date', type: 'date' },
            { name: 'date_end', label: 'End Date', type: 'date' },
            { name: 'task_ids', label: 'Tasks', type: 'one2many', relation: 'project.task', name: 'project_id' },
            { name: 'progress', label: 'Progress (%)', type: 'float' },
            { name: 'active', label: 'Active', type: 'boolean' },
            { name: 'description', label: 'Description', type: 'html' },
          ],
        },
        {
          name: 'task',
          description: 'Task',
          tableName: 'project_task',
          fields: [
            { name: 'name', label: 'Task', type: 'char', required: true },
            { name: 'project_id', label: 'Project', type: 'many2one', relation: 'project.project', required: true },
            { name: 'user_id', label: 'Assigned to', type: 'many2one', relation: 'res.users' },
            { name: 'date_deadline', label: 'Deadline', type: 'date' },
            { name: 'stage_id', label: 'Stage', type: 'selection', selectionOptions: [
              { key: 'todo', value: 'To Do' },
              { key: 'in_progress', value: 'In Progress' },
              { key: 'done', value: 'Done' },
            ]},
            { name: 'priority', label: 'Priority', type: 'selection', selectionOptions: [
              { key: '0', value: 'Low' },
              { key: '1', value: 'Normal' },
              { key: '2', value: 'High' },
            ]},
            { name: 'description', label: 'Description', type: 'html' },
          ],
        },
      ],
      menus: [
        { name: 'Projects', sequence: 10 },
      ],
      security: {
        groups: [
          { id: 'group_project_user', name: 'User', category: 'base.module_category_project_management' },
          { id: 'group_project_manager', name: 'Manager', category: 'base.module_category_project_management' },
        ],
        rules: [
          { model: 'project_project', groups: ['group_project_user'], permissions: ['read'] },
          { model: 'project_project', groups: ['group_project_manager'], permissions: ['read', 'write', 'create', 'unlink'] },
          { model: 'project_task', groups: ['group_project_user'], permissions: ['read', 'write', 'create'] },
        ],
      },
      views: {},
    },
  },
  {
    id: 'inventory_v19',
    name: 'Inventory Management',
    category: 'Warehouse',
    description: 'Stock and inventory tracking',
    icon: 'Package',
    minVersion: '19.0',
    spec: {
      name: 'Inventory Management',
      technicalName: 'stock_inventory',
      version: '19.0.1.0.0',
      odooVersion: '19.0',
      category: 'Warehouse',
      summary: 'Manage stock and inventory',
      description: 'Track products, stock levels, and movements',
      depends: ['base', 'product'],
      models: [
        {
          name: 'product',
          description: 'Product',
          tableName: 'stock_product',
          fields: [
            { name: 'name', label: 'Product Name', type: 'char', required: true },
            { name: 'code', label: 'Internal Reference', type: 'char' },
            { name: 'barcode', label: 'Barcode', type: 'char' },
            { name: 'type', label: 'Product Type', type: 'selection', selectionOptions: [
              { key: 'storable', value: 'Storable Product' },
              { key: 'consumable', value: 'Consumable' },
              { key: 'service', value: 'Service' },
            ]},
            { name: 'qty_available', label: 'Quantity On Hand', type: 'float' },
            { name: 'qty_reserved', label: 'Reserved Quantity', type: 'float' },
            { name: 'cost_price', label: 'Cost', type: 'float' },
            { name: 'list_price', label: 'Sales Price', type: 'float' },
            { name: 'category_id', label: 'Category', type: 'many2one', relation: 'product.category' },
            { name: 'description', label: 'Description', type: 'html' },
          ],
        },
        {
          name: 'location',
          description: 'Stock Location',
          tableName: 'stock_location',
          fields: [
            { name: 'name', label: 'Location Name', type: 'char', required: true },
            { name: 'location_type', label: 'Location Type', type: 'selection', selectionOptions: [
              { key: 'internal', value: 'Internal Location' },
              { key: 'supplier', value: 'Supplier Location' },
              { key: 'customer', value: 'Customer Location' },
            ]},
            { name: 'parent_id', label: 'Parent Location', type: 'many2one', relation: 'stock.location' },
          ],
        },
      ],
      menus: [
        { name: 'Inventory', sequence: 10 },
      ],
      security: {
        groups: [
          { id: 'group_stock_user', name: 'User', category: 'base.module_category_warehouse_management' },
          { id: 'group_stock_manager', name: 'Manager', category: 'base.module_category_warehouse_management' },
        ],
        rules: [
          { model: 'stock_product', groups: ['group_stock_user'], permissions: ['read', 'write'] },
          { model: 'stock_product', groups: ['group_stock_manager'], permissions: ['read', 'write', 'create', 'unlink'] },
        ],
      },
      views: {},
    },
  },
];

export function getV19Templates(): ModuleTemplate[] {
  return v19Templates;
}

export function getTemplateById(id: string): ModuleTemplate | undefined {
  return v19Templates.find(t => t.id === id);
}
