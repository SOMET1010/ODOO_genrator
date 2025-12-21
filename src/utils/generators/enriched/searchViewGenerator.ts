import { OdooModel } from '../../../types/odoo';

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
