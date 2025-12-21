import { OdooModel } from '../../../../types/odoo';

export function generateFlutterModel(model: OdooModel): string {
  const fields = model.fields.map(field => {
    let dartType = 'String?';
    switch (field.type) {
      case 'integer':
        dartType = 'int?';
        break;
      case 'float':
        dartType = 'double?';
        break;
      case 'boolean':
        dartType = 'bool?';
        break;
      case 'date':
      case 'datetime':
        dartType = 'DateTime?';
        break;
    }
    return `  ${dartType} ${field.name};`;
  }).join('\n');

  return `class ${model.name}Model {
  int? id;
${fields}

  ${model.name}Model({
    this.id,
${model.fields.map(f => `    this.${f.name},`).join('\n')}
  });

  factory ${model.name}Model.fromJson(Map<String, dynamic> json) {
    return ${model.name}Model(
      id: json['id'],
${model.fields.map(f => `      ${f.name}: json['${f.name}'],`).join('\n')}
    );
  }

  Map<String, dynamic> toJson() {
    return {
      if (id != null) 'id': id,
${model.fields.map(f => `      if (${f.name} != null) '${f.name}': ${f.name},`).join('\n')}
    };
  }
}`;
}
