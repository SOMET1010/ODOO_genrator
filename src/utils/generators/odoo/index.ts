import { OdooModuleSpec, OdooModel, GeneratedFile } from '../../../types/odoo';
import { generateAllFilesV19 } from '../../odooGeneratorsV19';
import { generateEnrichedModel } from '../../enrichedGenerators';
import { generateManifest } from './manifestGenerator';
import { generateFormView, generateTreeView, generateSearchView } from './viewGenerators';
import { generateMenuXML } from './menuGenerator';
import { generateSecurityXML, generateAccessCSV } from './securityGenerators';

export function generateModel(model: OdooModel): string {
  return generateEnrichedModel(model);
}

export function generateAllFiles(spec: OdooModuleSpec): GeneratedFile[] {
  if (spec.odooVersion === '19.0' || parseFloat(spec.odooVersion) >= 19.0) {
    return generateAllFilesV19(spec);
  }

  const files: GeneratedFile[] = [];

  files.push({
    path: '__manifest__.py',
    content: generateManifest(spec),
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
      content: generateModel(model),
      type: 'python'
    });

    const viewContent = `<?xml version="1.0" encoding="utf-8"?>
<odoo>
${generateFormView(model).split('</odoo>')[0].split('<odoo>')[1]}
${generateTreeView(model).split('</odoo>')[0].split('<odoo>')[1]}
${generateSearchView(model).split('</odoo>')[0].split('<odoo>')[1]}
</odoo>`;

    files.push({
      path: `views/${model.tableName}_views.xml`,
      content: viewContent,
      type: 'xml'
    });
  });

  files.push({
    path: 'views/menu.xml',
    content: generateMenuXML(spec),
    type: 'xml'
  });

  files.push({
    path: 'security/security.xml',
    content: generateSecurityXML(spec),
    type: 'xml'
  });

  files.push({
    path: 'security/ir.model.access.csv',
    content: generateAccessCSV(spec),
    type: 'csv'
  });

  return files;
}

export {
  generateManifest,
  generateFormView,
  generateTreeView,
  generateSearchView,
  generateMenuXML,
  generateSecurityXML,
  generateAccessCSV
};
