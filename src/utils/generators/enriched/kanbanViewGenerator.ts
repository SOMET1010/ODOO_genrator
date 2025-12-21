import { OdooModel } from '../../../types/odoo';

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
