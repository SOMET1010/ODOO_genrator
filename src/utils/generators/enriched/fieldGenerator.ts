import { OdooField } from '../../../types/odoo';
import { escapeString } from './utils';

export function generateEnrichedFieldDefinition(field: OdooField): string {
  const parts: string[] = [];
  const params: string[] = [];

  params.push(`string='${escapeString(field.label)}'`);

  switch (field.type) {
    case 'char':
      parts.push('fields.Char');
      if (field.label.toLowerCase().includes('email')) {
        params.push('size=254');
      }
      break;
    case 'text':
      parts.push('fields.Text');
      break;
    case 'html':
      parts.push('fields.Html');
      params.push('sanitize=True');
      break;
    case 'integer':
      parts.push('fields.Integer');
      break;
    case 'float':
      parts.push('fields.Float');
      params.push('digits=(16, 2)');
      break;
    case 'monetary':
      parts.push('fields.Monetary');
      params.push("currency_field='currency_id'");
      break;
    case 'boolean':
      parts.push('fields.Boolean');
      if (field.default !== undefined) {
        params.push(`default=${field.default}`);
      }
      break;
    case 'date':
      parts.push('fields.Date');
      if (field.default === 'today') {
        params.push('default=fields.Date.context_today');
      }
      break;
    case 'datetime':
      parts.push('fields.Datetime');
      if (field.default === 'now') {
        params.push('default=fields.Datetime.now');
      }
      break;
    case 'binary':
      parts.push('fields.Binary');
      break;
    case 'image':
      parts.push('fields.Image');
      params.push('max_width=1024');
      params.push('max_height=1024');
      break;
    case 'many2one':
      if (!field.relatedModel) {
        throw new Error(`Field ${field.name}: relatedModel is required for Many2one`);
      }
      parts.push('fields.Many2one');
      params.push(`comodel_name='${field.relatedModel}'`);
      if (field.domain) {
        params.push(`domain=${field.domain}`);
      }
      params.push('ondelete="set null"');
      break;
    case 'one2many':
      if (!field.relatedModel || !field.relationField) {
        throw new Error(`Field ${field.name}: relatedModel and relationField are required for One2many`);
      }
      parts.push('fields.One2many');
      params.push(`comodel_name='${field.relatedModel}'`);
      params.push(`inverse_name='${field.relationField}'`);
      break;
    case 'many2many':
      if (!field.relatedModel) {
        throw new Error(`Field ${field.name}: relatedModel is required for Many2many`);
      }
      parts.push('fields.Many2many');
      params.push(`comodel_name='${field.relatedModel}'`);
      break;
    case 'selection':
      parts.push('fields.Selection');
      if (field.selectionOptions && field.selectionOptions.length > 0) {
        const options = field.selectionOptions
          .map(opt => `('${escapeString(opt.key)}', '${escapeString(opt.value)}')`)
          .join(', ');
        params.push(`selection=[${options}]`);
      } else {
        params.push('selection=[]');
      }
      break;
    default:
      parts.push('fields.Char');
  }

  if (field.required) params.push('required=True');
  if (field.readonly) params.push('readonly=True');
  if (field.help) params.push(`help='${escapeString(field.help)}'`);
  if (field.default !== undefined && !['date', 'datetime', 'boolean'].includes(field.type)) {
    params.push(`default='${escapeString(String(field.default))}'`);
  }

  if (field.compute) {
    params.push(`compute='${field.compute}'`);
    if (field.store) params.push('store=True');
  }

  if (field.copy === false) params.push('copy=False');
  if (field.index) params.push('index=True');
  if (field.translate) params.push('translate=True');

  const fieldDef = `${parts[0]}(${params.join(', ')})`;

  if (field.help) {
    return `${field.name} = ${fieldDef}  # ${field.help}`;
  }

  return `${field.name} = ${fieldDef}`;
}
