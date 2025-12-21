import { OdooModuleSpec, OdooModel } from '../../../types/odoo';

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

export function generateMenuXMLV19(spec: OdooModuleSpec): string {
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
