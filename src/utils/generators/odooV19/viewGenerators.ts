import { OdooModel } from '../../../types/odoo';
import { getRecommendedWidget } from '../../../data/odooWidgets';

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
