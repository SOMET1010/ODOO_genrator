import { OdooModuleSpec } from '../../types/odoo';
import { cleanText } from './textCleaner';
import {
  extractModuleName,
  extractTechnicalName,
  extractCategory,
  extractSummary,
  extractDescription,
  extractAuthor
} from './metadataExtractor';
import { extractDependencies } from './dependenciesExtractor';
import { extractModels } from './modelsExtractor';
import { extractMenus } from './menusExtractor';

export function analyzeSpecification(text: string): OdooModuleSpec {
  const cleanedText = cleanText(text);
  const lines = cleanedText.split('\n').filter(line => line.trim());

  const moduleName = extractModuleName(cleanedText) || 'Module Personnalisé';
  const technicalName = extractTechnicalName(cleanedText, moduleName) || 'mon_module';

  const spec: OdooModuleSpec = {
    name: moduleName,
    technicalName: technicalName,
    version: '19.0.1.0.0',
    odooVersion: '19.0',
    category: extractCategory(cleanedText) || 'Custom',
    summary: extractSummary(cleanedText) || 'Module personnalisé',
    description: extractDescription(cleanedText) || cleanedText.substring(0, 500),
    author: extractAuthor(cleanedText) || 'Votre Entreprise',
    website: 'https://www.example.com',
    license: 'LGPL-3',
    depends: extractDependencies(cleanedText),
    models: extractModels(cleanedText, moduleName),
    views: {},
    menus: extractMenus(cleanedText, moduleName),
    security: {
      groups: [
        {
          id: 'group_user',
          name: 'Utilisateur',
          category: 'base.module_category_hidden'
        },
        {
          id: 'group_manager',
          name: 'Manager',
          category: 'base.module_category_hidden'
        }
      ],
      rules: []
    }
  };

  spec.security.rules = spec.models.map(model => ({
    model: model.tableName,
    groups: ['base.group_user'],
    permissions: ['read', 'write', 'create', 'unlink']
  }));

  return spec;
}
