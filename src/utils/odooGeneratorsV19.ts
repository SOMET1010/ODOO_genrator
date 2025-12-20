import { OdooModuleSpec, OdooModel, OdooField, GeneratedFile } from '../types/odoo';
import { getRecommendedWidget } from '../data/odooWidgets';

export function generateManifestV19(spec: OdooModuleSpec): string {
  const version = spec.version || '19.0.1.0.0';
  const license = spec.license || 'LGPL-3';
  const author = spec.author || 'Your Company';
  const website = spec.website || 'https://www.yourcompany.com';
  const category = spec.category || 'Uncategorized';

  const dataFiles = [
    'security/security.xml',
    'security/ir.model.access.csv',
    ...spec.models.map(m => `views/${m.tableName}_views.xml`),
    'views/menu.xml',
  ];

  return `{
    'name': '${spec.name}',
    'version': '${version}',
    'category': '${category}',
    'summary': '${spec.summary || spec.name}',
    'description': """
${spec.description || spec.summary || spec.name}
    """,
    'author': '${author}',
    'website': '${website}',
    'license': '${license}',
    'depends': [${spec.depends.map(d => `'${d}'`).join(', ')}],
    'data': [
${dataFiles.map(f => `        '${f}',`).join('\n')}
    ],
    'assets': {
        'web.assets_backend': [
            '${spec.technicalName}/static/src/**/*',
        ],
    },
    'demo': [],
    'installable': True,
    'application': True,
    'auto_install': False,
}
`;
}

export function generateModelV19(model: OdooModel): string {
  const className = toPascalCase(model.name);
  const fieldDefinitions = model.fields.map(field => generateFieldDefinitionV19(field)).join('\n    ');

  const hasTracking = model.fields.some(f => ['name', 'state', 'stage_id'].includes(f.name));
  const inherits = model.inherits ? [`'${model.inherits}'`] : [];

  if (hasTracking) {
    inherits.push("'mail.thread'", "'mail.activity.mixin'");
  }

  const inheritLine = inherits.length > 0 ? `    _inherit = [${inherits.join(', ')}]` : '';

  return `from odoo import models, fields, api, Command, _
from odoo.exceptions import ValidationError

class ${className}(models.Model):
    _name = '${model.tableName}'
    _description = '${model.description}'
${inheritLine}
    _order = 'id desc'

    ${fieldDefinitions}

    @api.model
    def create(self, vals):
        return super().create(vals)

    def write(self, vals):
        return super().write(vals)

    def unlink(self):
        return super().unlink()
`;
}

function generateFieldDefinitionV19(field: OdooField): string {
  const parts: string[] = [];

  switch (field.type) {
    case 'char':
      parts.push(`fields.Char(string='${field.label}'`);
      break;
    case 'text':
      parts.push(`fields.Text(string='${field.label}'`);
      break;
    case 'html':
      parts.push(`fields.Html(string='${field.label}'`);
      break;
    case 'integer':
      parts.push(`fields.Integer(string='${field.label}'`);
      break;
    case 'float':
      parts.push(`fields.Float(string='${field.label}'`);
      break;
    case 'boolean':
      parts.push(`fields.Boolean(string='${field.label}'`);
      break;
    case 'date':
      parts.push(`fields.Date(string='${field.label}'`);
      break;
    case 'datetime':
      parts.push(`fields.Datetime(string='${field.label}'`);
      break;
    case 'binary':
      parts.push(`fields.Binary(string='${field.label}'`);
      break;
    case 'many2one':
      parts.push(`fields.Many2one('${field.relatedModel}', string='${field.label}'`);
      break;
    case 'one2many':
      parts.push(`fields.One2many('${field.relatedModel}', '${field.relationField || field.name + '_id'}', string='${field.label}'`);
      break;
    case 'many2many':
      parts.push(`fields.Many2many('${field.relatedModel}', string='${field.label}'`);
      break;
    case 'selection':
      const options = field.selectionOptions?.map(opt => `('${opt.key}', '${opt.value}')`).join(', ') || '';
      parts.push(`fields.Selection([${options}], string='${field.label}'`);
      break;
  }

  const options: string[] = [];
  if (field.required) options.push("required=True");
  if (field.readonly) options.push("readonly=True");
  if (field.help) options.push(`help='${field.help}'`);

  if (['name', 'state', 'stage_id', 'user_id'].includes(field.name)) {
    options.push("tracking=True");
  }

  if (['name', 'code', 'reference'].includes(field.name)) {
    options.push("index=True");
  }

  if (field.name === 'active' && field.type === 'boolean') {
    options.push("default=True");
  }

  if (options.length > 0) {
    parts.push(', ' + options.join(', '));
  }

  return `${field.name} = ${parts.join('')})`;
}

export function generateFormViewV19(model: OdooModel): string {
  const statusField = model.fields.find(f => f.name === 'state' || f.name === 'stage_id');
  const imageField = model.fields.find(f => f.type === 'binary' && f.name.includes('image'));

  const headerContent = statusField
    ? `                <field name="${statusField.name}" widget="statusbar" clickable="1"/>`
    : '';

  const sheetFields = model.fields
    .filter(f => f.name !== 'state' && f.name !== 'stage_id' && !f.name.includes('image'))
    .map(f => {
      const widget = getRecommendedWidget(f.type, f.name, '19.0');
      const widgetAttr = widget && widget.name !== f.type ? ` widget="${widget.name}"` : '';
      return `                        <field name="${f.name}"${widgetAttr}/>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="utf-8"?>
<odoo>
    <record id="view_${model.tableName}_form" model="ir.ui.view">
        <field name="name">${model.tableName}.form</field>
        <field name="model">${model.tableName}</field>
        <field name="arch" type="xml">
            <form string="${model.description}">
                <header>
${headerContent}
                </header>
                <sheet>
                    ${imageField ? `<field name="${imageField.name}" widget="image" class="oe_avatar"/>` : ''}
                    <div class="oe_title">
                        <h1>
                            <field name="${model.fields[0]?.name || 'name'}" placeholder="${model.description}..."/>
                        </h1>
                    </div>
                    <group>
                        <group>
${sheetFields}
                        </group>
                    </group>
                </sheet>
                <chatter/>
            </form>
        </field>
    </record>
</odoo>
`;
}

export function generateTreeViewV19(model: OdooModel): string {
  const displayFields = model.fields.slice(0, 6);
  const fields = displayFields.map(f => {
    const widget = getRecommendedWidget(f.type, f.name, '19.0');
    const widgetAttr = widget && widget.name !== f.type ? ` widget="${widget.name}"` : '';

    let decorations = '';
    if (f.name === 'state' || f.name === 'stage_id') {
      decorations = ' decoration-info="state == \'draft\'" decoration-success="state == \'done\'"';
    }

    return `                <field name="${f.name}"${widgetAttr}${decorations}/>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="utf-8"?>
<odoo>
    <record id="view_${model.tableName}_tree" model="ir.ui.view">
        <field name="name">${model.tableName}.tree</field>
        <field name="model">${model.tableName}</field>
        <field name="arch" type="xml">
            <tree string="${model.description}" sample="1">
${fields}
            </tree>
        </field>
    </record>
</odoo>
`;
}

export function generateSearchViewV19(model: OdooModel): string {
  const searchableFields = model.fields.filter(f =>
    ['char', 'text', 'many2one'].includes(f.type)
  ).slice(0, 3);

  const fields = searchableFields.map(f => `                <field name="${f.name}"/>`).join('\n');

  const stateField = model.fields.find(f => f.name === 'state' || f.name === 'stage_id');
  const filters = stateField
    ? `                <filter string="Draft" name="draft" domain="[('state', '=', 'draft')]"/>
                <filter string="Done" name="done" domain="[('state', '=', 'done')]"/>`
    : '';

  const groupBy = model.fields.find(f => f.type === 'many2one');
  const groupBySection = groupBy
    ? `                <group expand="0" string="Group By">
                    <filter string="${groupBy.label}" name="group_${groupBy.name}" context="{'group_by': '${groupBy.name}'}"/>
                </group>`
    : '';

  return `<?xml version="1.0" encoding="utf-8"?>
<odoo>
    <record id="view_${model.tableName}_search" model="ir.ui.view">
        <field name="name">${model.tableName}.search</field>
        <field name="model">${model.tableName}</field>
        <field name="arch" type="xml">
            <search string="${model.description}">
${fields}
${filters}
${groupBySection}
            </search>
        </field>
    </record>
</odoo>
`;
}

export function generateAllFilesV19(spec: OdooModuleSpec): GeneratedFile[] {
  const files: GeneratedFile[] = [];

  files.push({
    path: '__manifest__.py',
    content: generateManifestV19(spec),
    type: 'python'
  });

  files.push({
    path: '__init__.py',
    content: `from . import models`,
    type: 'python'
  });

  files.push({
    path: 'models/__init__.py',
    content: spec.models.map(m => `from . import ${m.tableName}`).join('\n'),
    type: 'python'
  });

  spec.models.forEach(model => {
    files.push({
      path: `models/${model.tableName}.py`,
      content: generateModelV19(model),
      type: 'python'
    });

    const viewContent = `<?xml version="1.0" encoding="utf-8"?>
<odoo>
${generateFormViewV19(model).split('</odoo>')[0].split('<odoo>')[1]}
${generateTreeViewV19(model).split('</odoo>')[0].split('<odoo>')[1]}
${generateSearchViewV19(model).split('</odoo>')[0].split('<odoo>')[1]}
</odoo>`;

    files.push({
      path: `views/${model.tableName}_views.xml`,
      content: viewContent,
      type: 'xml'
    });
  });

  files.push({
    path: 'views/menu.xml',
    content: generateMenuXMLV19(spec),
    type: 'xml'
  });

  files.push({
    path: 'security/security.xml',
    content: generateSecurityXMLV19(spec),
    type: 'xml'
  });

  files.push({
    path: 'security/ir.model.access.csv',
    content: generateAccessCSV(spec),
    type: 'csv'
  });

  files.push({
    path: 'static/description/icon.png',
    content: '',
    type: 'other'
  });

  return files;
}

function generateMenuXMLV19(spec: OdooModuleSpec): string {
  const actions = spec.models.map(m => generateAction(m)).join('\n\n');

  const mainMenuId = `${spec.technicalName}_main_menu`;
  const mainMenu = `    <!-- Menu Principal -->
    <menuitem
        id="${mainMenuId}"
        name="${spec.name}"
        sequence="10"
    />`;

  const modelMenus = spec.models.map((model, index) => {
    return `    <!-- Sous-menu ${model.description} -->
    <menuitem
        id="menu_${model.tableName}"
        name="${model.description}"
        parent="${mainMenuId}"
        action="action_${model.tableName}"
        sequence="${(index + 1) * 10}"
    />`;
  }).join('\n\n');

  const customMenus = spec.menus.map(menu => {
    const menuId = `menu_${menu.name.toLowerCase().replace(/\s+/g, '_')}`;
    const parent = menu.parent ? ` parent="${menu.parent}"` : ` parent="${mainMenuId}"`;
    const action = menu.action ? ` action="${menu.action}"` : '';

    return `    <menuitem id="${menuId}"
              name="${menu.name}"${parent}${action}
              sequence="${menu.sequence}"/>`;
  }).join('\n\n');

  return `<?xml version="1.0" encoding="utf-8"?>
<odoo>
${actions}

${mainMenu}

${modelMenus}${customMenus ? '\n\n' + customMenus : ''}
</odoo>
`;
}

function generateAction(model: OdooModel): string {
  return `    <record id="action_${model.tableName}" model="ir.actions.act_window">
        <field name="name">${model.description}</field>
        <field name="res_model">${model.tableName}</field>
        <field name="view_mode">tree,form</field>
        <field name="context">{}</field>
        <field name="help" type="html">
            <p class="o_view_nocontent_smiling_face">
                Create your first ${model.description}
            </p>
        </field>
    </record>`;
}

function generateSecurityXMLV19(spec: OdooModuleSpec): string {
  const categoryId = `module_category_${spec.technicalName}`;
  const categoryName = spec.name;

  const category = `    <!-- Catégorie de sécurité : ${categoryName} -->
    <record id="${categoryId}" model="ir.module.category">
        <field name="name">${categoryName}</field>
        <field name="description">Gestion des droits du module ${categoryName}</field>
        <field name="sequence">30</field>
    </record>`;

  const groups = spec.security.groups.map((group, index) => {
    const isAdmin = group.name.toLowerCase().includes('admin') || group.id.includes('admin');
    const isUser = group.name.toLowerCase().includes('user') || group.id.includes('user');

    let impliedIds = '';
    if (isAdmin && spec.security.groups.some(g => g.id.includes('user'))) {
      const userGroupId = spec.security.groups.find(g => g.id.includes('user'))?.id;
      if (userGroupId && userGroupId !== group.id) {
        impliedIds = `\n        <field name="implied_ids" eval="[(4, ref('${userGroupId}'))]"/>`;
      }
    }

    return `    <!-- Groupe ${group.name} -->
    <record id="${group.id}" model="res.groups">
        <field name="name">${group.name}</field>
        <field name="category_id" ref="${categoryId}"/>${impliedIds}
    </record>`;
  }).join('\n\n');

  return `<?xml version="1.0" encoding="utf-8"?>
<odoo>
    <data noupdate="1">
${category}

${groups}
    </data>
</odoo>
`;
}

function generateAccessCSV(spec: OdooModuleSpec): string {
  let csv = 'id,name,model_id:id,group_id:id,perm_read,perm_write,perm_create,perm_unlink\n';

  spec.security.rules.forEach(rule => {
    const modelId = rule.model.replace(/\./g, '_');
    rule.groups.forEach(group => {
      const perms = rule.permissions;
      const read = perms.includes('read') ? '1' : '0';
      const write = perms.includes('write') ? '1' : '0';
      const create = perms.includes('create') ? '1' : '0';
      const unlink = perms.includes('unlink') ? '1' : '0';

      csv += `access_${modelId}_${group},${rule.model},model_${modelId},${group},${read},${write},${create},${unlink}\n`;
    });
  });

  return csv;
}

function toPascalCase(str: string): string {
  return str
    .split('.')
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}
