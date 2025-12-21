import { OdooModel, OdooField } from '../../../types/odoo';

function toPascalCase(str: string): string {
  return str
    .split('.')
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

function generateFieldDefinitionV19(field: OdooField): string {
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

  if (['name', 'state', 'stage_id', 'user_id'].includes(field.name)) {
    options.push("tracking=True");
  }

  if (['name', 'code', 'reference'].includes(field.name)) {
    options.push("index=True");
  }

  if (field.name === 'active' && field.type === 'boolean') {
    options.push("default=True");
  }

  if (options.length > 0) {
    parts.push(', ' + options.join(', '));
  }

  return `${field.name} = ${parts.join('')})`;
}

export function generateModelV19(model: OdooModel): string {
  const className = toPascalCase(model.name);
  const fieldDefinitions = model.fields.map(field => generateFieldDefinitionV19(field)).join('\n    ');

  const hasTracking = model.fields.some(f => ['name', 'state', 'stage_id'].includes(f.name));
  const inherits = model.inherits ? [`'${model.inherits}'`] : [];

  if (hasTracking) {
    inherits.push("'mail.thread'", "'mail.activity.mixin'");
  }

  const inheritLine = inherits.length > 0 ? `    _inherit = [${inherits.join(', ')}]` : '';

  return `from odoo import models, fields, api, Command, _
from odoo.exceptions import ValidationError

class ${className}(models.Model):
    _name = '${model.tableName}'
    _description = '${model.description}'
${inheritLine}
    _order = 'id desc'

    ${fieldDefinitions}

    @api.model
    def create(self, vals):
        return super().create(vals)

    def write(self, vals):
        return super().write(vals)

    def unlink(self):
        return super().unlink()
`;
}
