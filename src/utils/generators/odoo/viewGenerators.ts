import { OdooModel } from '../../../types/odoo';
import { generateEnrichedFormView, generateEnrichedTreeView } from '../../enrichedGenerators';

export function generateFormView(model: OdooModel): string {
  return generateEnrichedFormView(model);
}

export function generateTreeView(model: OdooModel): string {
  return generateEnrichedTreeView(model);
}

export function generateSearchView(model: OdooModel): string {
  const searchableFields = model.fields.filter(f =>
    ['char', 'text', 'many2one'].includes(f.type)
  ).slice(0, 3);

  const fields = searchableFields.map(f => `                <field name="${f.name}"/>`).join('\n');

  return `<?xml version="1.0" encoding="utf-8"?>
<odoo>
    <record id="view_${model.tableName}_search" model="ir.ui.view">
        <field name="name">${model.tableName}.search</field>
        <field name="model">${model.tableName}</field>
        <field name="arch" type="xml">
            <search string="${model.description}">
${fields}
            </search>
        </field>
    </record>
</odoo>
`;
}
