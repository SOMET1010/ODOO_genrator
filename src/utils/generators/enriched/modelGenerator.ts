import { OdooModel, OdooField } from '../../../types/odoo';
import { toPascalCase, escapeString } from './utils';
import { generateEnrichedFieldDefinition } from './fieldGenerator';

function generateImports(model: OdooModel): string {
  const baseImports = ['models', 'fields'];
  const needsApi = model.fields.some(f => f.compute);
  const needsExceptions = model._sql_constraints && model._sql_constraints.length > 0;

  if (needsApi) baseImports.push('api');

  let imports = `from odoo import ${baseImports.join(', ')}`;

  if (needsExceptions) {
    imports += '\nfrom odoo.exceptions import ValidationError';
  }

  return imports;
}

function generateModelDocstring(model: OdooModel): string {
  return `"""${model.description}

This model represents ${model.description.toLowerCase()}.

Fields:
${model.fields.map(f => `    - ${f.name}: ${f.label} (${f.type})`).join('\n')}
"""`;
}

function generateSqlConstraints(constraints: Array<{ name: string; sql: string; message: string }>): string {
  const constraintDefs = constraints.map(c =>
    `        ('${c.name}', '${c.sql}', '${escapeString(c.message)}')`
  ).join(',\n');

  return `_sql_constraints = [
${constraintDefs}
    ]`;
}

function generateComputeMethod(field: OdooField, model: OdooModel): string {
  const methodName = field.compute || `_compute_${field.name}`;

  let docstring = `"""Compute the ${field.label} field.

        This method calculates the value of ${field.name} based on...
        TODO: Add computation logic
        """`;

  let implementation = `# TODO: Implement computation logic
        for record in self:
            record.${field.name} = False`;

  if (field.type === 'char' || field.type === 'text') {
    implementation = `for record in self:
            # TODO: Implement computation logic
            record.${field.name} = ''`;
  } else if (field.type === 'integer' || field.type === 'float') {
    implementation = `for record in self:
            # TODO: Implement computation logic
            record.${field.name} = 0`;
  } else if (field.type === 'boolean') {
    implementation = `for record in self:
            # TODO: Implement computation logic
            record.${field.name} = False`;
  }

  return `@api.depends()  # TODO: Add field dependencies
    def ${methodName}(self):
        ${docstring}
        ${implementation}`;
}

export function generateEnrichedModel(model: OdooModel): string {
  const className = toPascalCase(model.name.split('.')[1] || model.name);
  const computeFields = model.fields.filter(f => f.compute);
  const hasConstraints = model._sql_constraints && model._sql_constraints.length > 0;

  const imports = generateImports(model);
  const docstring = generateModelDocstring(model);
  const fieldDefinitions = model.fields.map(field => generateEnrichedFieldDefinition(field)).join('\n    ');
  const constraints = hasConstraints ? generateSqlConstraints(model._sql_constraints!) : '';
  const computeMethods = computeFields.map(field => generateComputeMethod(field, model)).join('\n\n    ');

  return `${imports}

${docstring}
class ${className}(models.Model):
    _name = '${model.name}'
    _description = '${model.description}'${model.inherits ? `\n    _inherit = '${model.inherits}'` : ''}${model._rec_name ? `\n    _rec_name = '${model._rec_name}'` : ''}${model._order ? `\n    _order = '${model._order}'` : ''}

    ${fieldDefinitions}${constraints ? '\n\n    ' + constraints : ''}${computeMethods ? '\n\n    ' + computeMethods : ''}
`;
}
