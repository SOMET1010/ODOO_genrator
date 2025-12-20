import { OdooModuleSpec, OdooModel, OdooField, FieldType } from '../types/odoo';

export function generateEnrichedModel(model: OdooModel): string {
  const className = toPascalCase(model.name.split('.')[1] || model.name);
  const computeFields = model.fields.filter(f => f.compute);
  const hasConstraints = model._sql_constraints && model._sql_constraints.length > 0;

  const imports = generateImports(model);
  const docstring = generateModelDocstring(model);
  const fieldDefinitions = model.fields.map(field => generateEnrichedFieldDefinition(field)).join('\n    ');
  const constraints = hasConstraints ? generateSqlConstraints(model._sql_constraints!) : '';
  const computeMethods = computeFields.map(field => generateComputeMethod(field, model)).join('\n\n    ');

  return `${imports}

${docstring}
class ${className}(models.Model):
    _name = '${model.name}'
    _description = '${model.description}'${model.inherits ? `\n    _inherit = '${model.inherits}'` : ''}${model._rec_name ? `\n    _rec_name = '${model._rec_name}'` : ''}${model._order ? `\n    _order = '${model._order}'` : ''}

    ${fieldDefinitions}${constraints ? '\n\n    ' + constraints : ''}${computeMethods ? '\n\n    ' + computeMethods : ''}
`;
}

function generateImports(model: OdooModel): string {
  const baseImports = ['models', 'fields'];
  const needsApi = model.fields.some(f => f.compute);
  const needsExceptions = model._sql_constraints && model._sql_constraints.length > 0;

  if (needsApi) baseImports.push('api');

  let imports = `from odoo import ${baseImports.join(', ')}`;

  if (needsExceptions) {
    imports += '\nfrom odoo.exceptions import ValidationError';
  }

  return imports;
}

function generateModelDocstring(model: OdooModel): string {
  return `"""${model.description}

This model represents ${model.description.toLowerCase()}.

Fields:
${model.fields.map(f => `    - ${f.name}: ${f.label} (${f.type})`).join('\n')}
"""`;
}

function generateEnrichedFieldDefinition(field: OdooField): string {
  const parts: string[] = [];
  const params: string[] = [];

  params.push(`string='${escapeString(field.label)}'`);

  switch (field.type) {
    case 'char':
      parts.push('fields.Char');
      if (field.label.toLowerCase().includes('email')) {
        params.push('size=254');
      }
      break;
    case 'text':
      parts.push('fields.Text');
      break;
    case 'html':
      parts.push('fields.Html');
      params.push('sanitize=True');
      break;
    case 'integer':
      parts.push('fields.Integer');
      break;
    case 'float':
      parts.push('fields.Float');
      params.push('digits=(16, 2)');
      break;
    case 'monetary':
      parts.push('fields.Monetary');
      params.push("currency_field='currency_id'");
      break;
    case 'boolean':
      parts.push('fields.Boolean');
      if (field.default !== undefined) {
        params.push(`default=${field.default}`);
      }
      break;
    case 'date':
      parts.push('fields.Date');
      if (field.default === 'today') {
        params.push('default=fields.Date.context_today');
      }
      break;
    case 'datetime':
      parts.push('fields.Datetime');
      if (field.default === 'now') {
        params.push('default=fields.Datetime.now');
      }
      break;
    case 'binary':
      parts.push('fields.Binary');
      break;
    case 'image':
      parts.push('fields.Image');
      params.push('max_width=1024');
      params.push('max_height=1024');
      break;
    case 'many2one':
      if (!field.relatedModel) {
        throw new Error(`Field ${field.name}: relatedModel is required for Many2one`);
      }
      parts.push('fields.Many2one');
      params.push(`comodel_name='${field.relatedModel}'`);
      if (field.domain) {
        params.push(`domain=${field.domain}`);
      }
      params.push('ondelete="set null"');
      break;
    case 'one2many':
      if (!field.relatedModel || !field.relationField) {
        throw new Error(`Field ${field.name}: relatedModel and relationField are required for One2many`);
      }
      parts.push('fields.One2many');
      params.push(`comodel_name='${field.relatedModel}'`);
      params.push(`inverse_name='${field.relationField}'`);
      break;
    case 'many2many':
      if (!field.relatedModel) {
        throw new Error(`Field ${field.name}: relatedModel is required for Many2many`);
      }
      parts.push('fields.Many2many');
      params.push(`comodel_name='${field.relatedModel}'`);
      break;
    case 'selection':
      parts.push('fields.Selection');
      if (field.selectionOptions && field.selectionOptions.length > 0) {
        const options = field.selectionOptions
          .map(opt => `('${escapeString(opt.key)}', '${escapeString(opt.value)}')`)
          .join(', ');
        params.push(`selection=[${options}]`);
      } else {
        params.push('selection=[]');
      }
      break;
    default:
      parts.push('fields.Char');
  }

  if (field.required) params.push('required=True');
  if (field.readonly) params.push('readonly=True');
  if (field.help) params.push(`help='${escapeString(field.help)}'`);
  if (field.default !== undefined && !['date', 'datetime', 'boolean'].includes(field.type)) {
    params.push(`default='${escapeString(String(field.default))}'`);
  }

  if (field.compute) {
    params.push(`compute='${field.compute}'`);
    if (field.store) params.push('store=True');
  }

  if (field.copy === false) params.push('copy=False');
  if (field.index) params.push('index=True');
  if (field.translate) params.push('translate=True');

  const fieldDef = `${parts[0]}(${params.join(', ')})`;

  if (field.help) {
    return `${field.name} = ${fieldDef}  # ${field.help}`;
  }

  return `${field.name} = ${fieldDef}`;
}

function generateSqlConstraints(constraints: Array<{ name: string; sql: string; message: string }>): string {
  const constraintDefs = constraints.map(c =>
    `        ('${c.name}', '${c.sql}', '${escapeString(c.message)}')`
  ).join(',\n');

  return `_sql_constraints = [
${constraintDefs}
    ]`;
}

function generateComputeMethod(field: OdooField, model: OdooModel): string {
  const methodName = field.compute || `_compute_${field.name}`;

  let docstring = `"""Compute the ${field.label} field.

        This method calculates the value of ${field.name} based on...
        TODO: Add computation logic
        """`;

  let implementation = `# TODO: Implement computation logic
        for record in self:
            record.${field.name} = False`;

  if (field.type === 'char' || field.type === 'text') {
    implementation = `for record in self:
            # TODO: Implement computation logic
            record.${field.name} = ''`;
  } else if (field.type === 'integer' || field.type === 'float') {
    implementation = `for record in self:
            # TODO: Implement computation logic
            record.${field.name} = 0`;
  } else if (field.type === 'boolean') {
    implementation = `for record in self:
            # TODO: Implement computation logic
            record.${field.name} = False`;
  }

  return `@api.depends()  # TODO: Add field dependencies
    def ${methodName}(self):
        ${docstring}
        ${implementation}`;
}

function toPascalCase(str: string): string {
  return str
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join('');
}

function escapeString(str: string): string {
  return str
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\n/g, '\\n');
}

export function generateEnrichedFormView(model: OdooModel): string {
  const viewId = `view_${model.name.replace('.', '_')}_form`;
  const groups = organizeFieldsByGroups(model.fields);

  return `<?xml version="1.0" encoding="utf-8"?>
<odoo>
    <record id="${viewId}" model="ir.ui.view">
        <field name="name">${model.name}.form</field>
        <field name="model">${model.name}</field>
        <field name="arch" type="xml">
            <form string="${model.description}">
                <header>
                    <!-- Status bar / workflow buttons will go here -->
                </header>
                <sheet>
                    <!-- Title -->
                    ${generateTitleGroup(model)}

                    <!-- Main fields -->
                    <group>
                        ${generateFieldGroups(groups)}
                    </group>

                    <!-- Notebook for One2many and text fields -->
                    ${generateNotebook(groups)}
                </sheet>

                <!-- Chatter -->
                <div class="oe_chatter">
                    <field name="message_follower_ids" groups="base.group_user"/>
                    <field name="message_ids"/>
                </div>
            </form>
        </field>
    </record>
</odoo>`;
}

interface FieldGroups {
  basic: OdooField[];
  relational: OdooField[];
  text: OdooField[];
  oneMany: OdooField[];
  binary: OdooField[];
}

function organizeFieldsByGroups(fields: OdooField[]): FieldGroups {
  return {
    basic: fields.filter(f =>
      ['char', 'integer', 'float', 'monetary', 'boolean', 'date', 'datetime', 'selection'].includes(f.type)
    ),
    relational: fields.filter(f => ['many2one', 'many2many'].includes(f.type)),
    text: fields.filter(f => ['text', 'html'].includes(f.type)),
    oneMany: fields.filter(f => f.type === 'one2many'),
    binary: fields.filter(f => ['binary', 'image'].includes(f.type))
  };
}

function generateTitleGroup(model: OdooModel): string {
  const nameField = model.fields.find(f => f.name === model._rec_name || f.name === 'name');

  if (nameField) {
    return `<div class="oe_title">
                        <h1>
                            <field name="${nameField.name}" placeholder="${nameField.label}"/>
                        </h1>
                    </div>
                    <group>
                        <group></group>
                    </group>`;
  }

  return '<group></group>';
}

function generateFieldGroups(groups: FieldGroups): string {
  let xml = '';

  if (groups.basic.length > 0) {
    const leftFields = groups.basic.slice(0, Math.ceil(groups.basic.length / 2));
    const rightFields = groups.basic.slice(Math.ceil(groups.basic.length / 2));

    xml += '<group>\n';
    leftFields.forEach(f => {
      xml += `                            <field name="${f.name}"/>\n`;
    });
    xml += '                        </group>\n';

    if (rightFields.length > 0) {
      xml += '                        <group>\n';
      rightFields.forEach(f => {
        xml += `                            <field name="${f.name}"/>\n`;
      });
      xml += '                        </group>\n';
    }
  }

  if (groups.relational.length > 0) {
    xml += '                        <group string="Relations">\n';
    groups.relational.forEach(f => {
      xml += `                            <field name="${f.name}"/>\n`;
    });
    xml += '                        </group>\n';
  }

  return xml;
}

function generateNotebook(groups: FieldGroups): string {
  const hasPages = groups.text.length > 0 || groups.oneMany.length > 0;

  if (!hasPages) {
    return '';
  }

  let xml = '<notebook>\n';

  groups.text.forEach(f => {
    xml += `                        <page string="${f.label}">\n`;
    xml += `                            <field name="${f.name}" ${f.type === 'html' ? 'widget="html"' : ''}/>\n`;
    xml += '                        </page>\n';
  });

  groups.oneMany.forEach(f => {
    xml += `                        <page string="${f.label}">\n`;
    xml += `                            <field name="${f.name}">\n`;
    xml += '                                <tree>\n';
    xml += '                                    <!-- TODO: Add tree columns -->\n';
    xml += '                                </tree>\n';
    xml += '                            </field>\n';
    xml += '                        </page>\n';
  });

  xml += '                    </notebook>';

  return xml;
}

export function generateEnrichedTreeView(model: OdooModel): string {
  const viewId = `view_${model.name.replace('.', '_')}_tree`;
  const treeFields = selectTreeFields(model.fields);

  return `<?xml version="1.0" encoding="utf-8"?>
<odoo>
    <record id="${viewId}" model="ir.ui.view">
        <field name="name">${model.name}.tree</field>
        <field name="model">${model.name}</field>
        <field name="arch" type="xml">
            <tree string="${model.description}">
${treeFields.map(f => generateTreeField(f)).join('\n')}
            </tree>
        </field>
    </record>
</odoo>`;
}

function selectTreeFields(fields: OdooField[]): OdooField[] {
  const excludeTypes: FieldType[] = ['one2many', 'many2many', 'html', 'text', 'binary'];
  const candidates = fields.filter(f => !excludeTypes.includes(f.type));

  const nameField = candidates.find(f => f.name === 'name');
  if (nameField) {
    const others = candidates.filter(f => f.name !== 'name').slice(0, 4);
    return [nameField, ...others];
  }

  return candidates.slice(0, 5);
}

function generateTreeField(field: OdooField): string {
  const attrs: string[] = [`name="${field.name}"`];

  if (field.type === 'monetary') {
    attrs.push('widget="monetary"');
  } else if (field.type === 'boolean') {
    attrs.push('widget="boolean_toggle"');
  }

  if (field.readonly) {
    attrs.push('readonly="1"');
  }

  return `                <field ${attrs.join(' ')}/>`;
}

export function generateEnrichedKanbanView(model: OdooModel): string {
  const viewId = `view_${model.name.replace('.', '_')}_kanban`;
  const nameField = model.fields.find(f => f.name === model._rec_name || f.name === 'name');
  const stateField = model.fields.find(f => f.name === 'state' || f.name === 'stage_id');
  const imageField = model.fields.find(f => f.type === 'image' || (f.type === 'binary' && f.name.includes('image')));

  const displayFields = model.fields
    .filter(f => !['text', 'html', 'binary', 'one2many', 'many2many'].includes(f.type))
    .slice(0, 3);

  return `<?xml version="1.0" encoding="utf-8"?>
<odoo>
    <record id="${viewId}" model="ir.ui.view">
        <field name="name">${model.name}.kanban</field>
        <field name="model">${model.name}</field>
        <field name="arch" type="xml">
            <kanban${stateField ? ` default_group_by="${stateField.name}"` : ''}>
                <field name="id"/>
                ${nameField ? `<field name="${nameField.name}"/>` : ''}
                ${stateField ? `<field name="${stateField.name}"/>` : ''}
                ${imageField ? `<field name="${imageField.name}"/>` : ''}
                ${displayFields.map(f => `<field name="${f.name}"/>`).join('\n                ')}
                <templates>
                    <t t-name="kanban-box">
                        <div class="oe_kanban_global_click">
                            <div class="o_kanban_record_top">
                                ${imageField ? `<div class="o_kanban_record_headings">
                                    <img t-att-src="kanban_image('${model.name}', '${imageField.name}', record.id.raw_value)" class="oe_avatar" alt="Avatar"/>
                                </div>` : ''}
                                <div class="o_kanban_record_headings">
                                    <strong class="o_kanban_record_title">
                                        <field name="${nameField?.name || 'name'}"/>
                                    </strong>
                                </div>
                            </div>
                            <div class="o_kanban_record_body">
                                ${displayFields.map(f => `<div><field name="${f.name}"/></div>`).join('\n                                ')}
                            </div>
                            ${stateField ? `<div class="o_kanban_record_bottom">
                                <div class="oe_kanban_bottom_left">
                                    <field name="${stateField.name}" widget="label_selection"/>
                                </div>
                            </div>` : ''}
                        </div>
                    </t>
                </templates>
            </kanban>
        </field>
    </record>
</odoo>`;
}

export function generateEnrichedCalendarView(model: OdooModel): string {
  const viewId = `view_${model.name.replace('.', '_')}_calendar`;
  const dateField = model.fields.find(f => f.type === 'date' || f.type === 'datetime');
  const nameField = model.fields.find(f => f.name === model._rec_name || f.name === 'name');

  if (!dateField) {
    return '';
  }

  const dateStart = dateField.name;
  const dateEnd = model.fields.find(f =>
    (f.type === 'date' || f.type === 'datetime') &&
    f.name !== dateField.name &&
    (f.name.includes('end') || f.name.includes('to'))
  )?.name;

  const colorField = model.fields.find(f =>
    f.type === 'many2one' || f.type === 'selection'
  )?.name;

  return `<?xml version="1.0" encoding="utf-8"?>
<odoo>
    <record id="${viewId}" model="ir.ui.view">
        <field name="name">${model.name}.calendar</field>
        <field name="model">${model.name}</field>
        <field name="arch" type="xml">
            <calendar string="${model.description}"
                      date_start="${dateStart}"
                      ${dateEnd ? `date_stop="${dateEnd}"` : ''}
                      ${colorField ? `color="${colorField}"` : ''}
                      mode="month"
                      quick_create="1">
                <field name="${nameField?.name || 'name'}"/>
                ${colorField ? `<field name="${colorField}"/>` : ''}
            </calendar>
        </field>
    </record>
</odoo>`;
}

export function generateEnrichedPivotView(model: OdooModel): string {
  const viewId = `view_${model.name.replace('.', '_')}_pivot`;

  const numericFields = model.fields.filter(f =>
    ['integer', 'float', 'monetary'].includes(f.type)
  );

  const dimensionFields = model.fields.filter(f =>
    ['many2one', 'selection', 'date', 'datetime'].includes(f.type)
  ).slice(0, 3);

  if (numericFields.length === 0) {
    return '';
  }

  return `<?xml version="1.0" encoding="utf-8"?>
<odoo>
    <record id="${viewId}" model="ir.ui.view">
        <field name="name">${model.name}.pivot</field>
        <field name="model">${model.name}</field>
        <field name="arch" type="xml">
            <pivot string="${model.description}" sample="1">
                ${dimensionFields.map(f => `<field name="${f.name}" type="row"/>`).join('\n                ')}
                ${numericFields.map(f => `<field name="${f.name}" type="measure"/>`).join('\n                ')}
            </pivot>
        </field>
    </record>
</odoo>`;
}

export function generateEnrichedGraphView(model: OdooModel): string {
  const viewId = `view_${model.name.replace('.', '_')}_graph`;

  const numericFields = model.fields.filter(f =>
    ['integer', 'float', 'monetary'].includes(f.type)
  );

  const groupByField = model.fields.find(f =>
    ['many2one', 'selection', 'date'].includes(f.type)
  );

  if (numericFields.length === 0 || !groupByField) {
    return '';
  }

  const measureField = numericFields[0];

  return `<?xml version="1.0" encoding="utf-8"?>
<odoo>
    <record id="${viewId}" model="ir.ui.view">
        <field name="name">${model.name}.graph</field>
        <field name="model">${model.name}</field>
        <field name="arch" type="xml">
            <graph string="${model.description}" type="bar" sample="1">
                <field name="${groupByField.name}"/>
                <field name="${measureField.name}" type="measure"/>
            </graph>
        </field>
    </record>
</odoo>`;
}

export function generateEnrichedSearchView(model: OdooModel): string {
  const viewId = `view_${model.name.replace('.', '_')}_search`;

  const searchableFields = model.fields.filter(f =>
    ['char', 'text', 'many2one'].includes(f.type)
  ).slice(0, 4);

  const filterableFields = model.fields.filter(f =>
    ['selection', 'boolean', 'many2one'].includes(f.type)
  ).slice(0, 3);

  const groupByFields = model.fields.filter(f =>
    ['many2one', 'selection', 'date', 'datetime'].includes(f.type)
  ).slice(0, 3);

  return `<?xml version="1.0" encoding="utf-8"?>
<odoo>
    <record id="${viewId}" model="ir.ui.view">
        <field name="name">${model.name}.search</field>
        <field name="model">${model.name}</field>
        <field name="arch" type="xml">
            <search string="${model.description}">
                ${searchableFields.map(f => `<field name="${f.name}"/>`).join('\n                ')}

                <filter string="Archived" name="inactive" domain="[('active', '=', False)]"/>
                ${filterableFields.map(f => {
                  if (f.type === 'boolean') {
                    return `<filter string="${f.label}" name="filter_${f.name}" domain="[('${f.name}', '=', True)]"/>`;
                  } else if (f.type === 'selection' && f.selectionOptions && f.selectionOptions.length > 0) {
                    return f.selectionOptions.slice(0, 2).map(opt =>
                      `<filter string="${opt.value}" name="filter_${f.name}_${opt.key}" domain="[('${f.name}', '=', '${opt.key}')]"/>`
                    ).join('\n                ');
                  }
                  return '';
                }).filter(Boolean).join('\n                ')}

                <group expand="0" string="Group By">
                    ${groupByFields.map(f => {
                      if (f.type === 'date' || f.type === 'datetime') {
                        return `<filter string="${f.label}" name="group_${f.name}" context="{'group_by': '${f.name}:month'}"/>`;
                      }
                      return `<filter string="${f.label}" name="group_${f.name}" context="{'group_by': '${f.name}'}"/>`;
                    }).join('\n                    ')}
                </group>
            </search>
        </field>
    </record>
</odoo>`;
}
