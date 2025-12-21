import { OdooModuleSpec, GeneratedFile } from '../../../types/odoo';
import { generateManifestV19 } from './manifestGenerator';
import { generateModelV19 } from './modelGenerator';
import { generateFormViewV19, generateTreeViewV19, generateSearchViewV19 } from './viewGenerators';
import { generateMenuXMLV19 } from './menuGenerator';
import { generateSecurityXMLV19, generateAccessCSV } from './securityGenerators';

export function generateAllFilesV19(spec: OdooModuleSpec): GeneratedFile[] {
  const files: GeneratedFile[] = [];

  files.push({
    path: '__manifest__.py',
    content: generateManifestV19(spec),
    type: 'python'
  });

  files.push({
    path: '__init__.py',
    content: `from . import models`,
    type: 'python'
  });

  files.push({
    path: 'models/__init__.py',
    content: spec.models.map(m => `from . import ${m.tableName}`).join('\n'),
    type: 'python'
  });

  spec.models.forEach(model => {
    files.push({
      path: `models/${model.tableName}.py`,
      content: generateModelV19(model),
      type: 'python'
    });

    const viewContent = `<?xml version="1.0" encoding="utf-8"?>
<odoo>
${generateFormViewV19(model).split('</odoo>')[0].split('<odoo>')[1]}
${generateTreeViewV19(model).split('</odoo>')[0].split('<odoo>')[1]}
${generateSearchViewV19(model).split('</odoo>')[0].split('<odoo>')[1]}
</odoo>`;

    files.push({
      path: `views/${model.tableName}_views.xml`,
      content: viewContent,
      type: 'xml'
    });
  });

  files.push({
    path: 'views/menu.xml',
    content: generateMenuXMLV19(spec),
    type: 'xml'
  });

  files.push({
    path: 'security/security.xml',
    content: generateSecurityXMLV19(spec),
    type: 'xml'
  });

  files.push({
    path: 'security/ir.model.access.csv',
    content: generateAccessCSV(spec),
    type: 'csv'
  });

  files.push({
    path: 'static/description/icon.png',
    content: '',
    type: 'other'
  });

  return files;
}

export {
  generateManifestV19,
  generateModelV19,
  generateFormViewV19,
  generateTreeViewV19,
  generateSearchViewV19,
  generateMenuXMLV19,
  generateSecurityXMLV19,
  generateAccessCSV
};
