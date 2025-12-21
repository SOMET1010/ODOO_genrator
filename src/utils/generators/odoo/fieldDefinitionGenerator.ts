import { OdooField } from '../../../types/odoo';

export function generateFieldDefinition(field: OdooField): string {
  const parts: string[] = [];

  switch (field.type) {
    case 'char':
      parts.push(`fields.Char(string='${field.label}'`);
      break;
    case 'text':
      parts.push(`fields.Text(string='${field.label}'`);
      break;
    case 'html':
      parts.push(`fields.Html(string='${field.label}'`);
      break;
    case 'integer':
      parts.push(`fields.Integer(string='${field.label}'`);
      break;
    case 'float':
      parts.push(`fields.Float(string='${field.label}'`);
      break;
    case 'boolean':
      parts.push(`fields.Boolean(string='${field.label}'`);
      break;
    case 'date':
      parts.push(`fields.Date(string='${field.label}'`);
      break;
    case 'datetime':
      parts.push(`fields.Datetime(string='${field.label}'`);
      break;
    case 'binary':
      parts.push(`fields.Binary(string='${field.label}'`);
      break;
    case 'many2one':
      parts.push(`fields.Many2one('${field.relatedModel}', string='${field.label}'`);
      break;
    case 'one2many':
      parts.push(`fields.One2many('${field.relatedModel}', '${field.relationField || field.name + '_id'}', string='${field.label}'`);
      break;
    case 'many2many':
      parts.push(`fields.Many2many('${field.relatedModel}', string='${field.label}'`);
      break;
    case 'selection':
      const options = field.selectionOptions?.map(opt => `('${opt.key}', '${opt.value}')`).join(', ') || '';
      parts.push(`fields.Selection([${options}], string='${field.label}'`);
      break;
  }

  const options: string[] = [];
  if (field.required) options.push("required=True");
  if (field.readonly) options.push("readonly=True");
  if (field.help) options.push(`help='${field.help}'`);

  if (options.length > 0) {
    parts.push(', ' + options.join(', '));
  }

  return `${field.name} = ${parts.join('')})`;
}
