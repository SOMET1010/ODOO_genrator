import { OdooModel } from '../../../types/odoo';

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
