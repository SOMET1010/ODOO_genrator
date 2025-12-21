import { OdooModel } from '../../../types/odoo';

export function generateAction(model: OdooModel): string {
  return `    <record id="action_${model.tableName}" model="ir.actions.act_window">
        <field name="name">${model.description}</field>
        <field name="res_model">${model.tableName}</field>
        <field name="view_mode">tree,form</field>
    </record>`;
}
