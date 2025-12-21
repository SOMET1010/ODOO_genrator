import { OdooModel, OdooField } from '../../../types/odoo';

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
