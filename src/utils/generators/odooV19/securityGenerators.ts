import { OdooModuleSpec } from '../../../types/odoo';

export function generateSecurityXMLV19(spec: OdooModuleSpec): string {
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

export function generateAccessCSV(spec: OdooModuleSpec): string {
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
