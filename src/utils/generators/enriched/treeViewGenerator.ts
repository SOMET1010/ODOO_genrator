import { OdooModel, OdooField, FieldType } from '../../../types/odoo';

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
