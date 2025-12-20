import JSZip from 'jszip';
import { ParsedOdooModule } from '../types/migration';
import { OdooModuleSpec, OdooModel, OdooField, OdooView, OdooMenu } from '../types/odoo';

export interface ReverseEngineerResult {
  spec: OdooModuleSpec;
  customFiles: Map<string, string>;
  warnings: string[];
}

export async function reverseEngineerModule(zipFile: File): Promise<ReverseEngineerResult> {
  const zip = await JSZip.loadAsync(zipFile);
  const warnings: string[] = [];
  const customFiles = new Map<string, string>();

  const manifestFile = await findManifest(zip);
  if (!manifestFile) {
    throw new Error('Manifest file not found');
  }

  const manifestContent = await manifestFile.async('string');
  const manifest = parseManifest(manifestContent);

  const models = await extractModels(zip, warnings);
  const views = await extractViews(zip, models);
  const menus = await extractMenus(zip);
  const security = await extractSecurity(zip);

  await extractCustomFiles(zip, customFiles, [
    'static/',
    'report/',
    'wizard/',
    'controllers/',
    'data/',
  ]);

  const spec: OdooModuleSpec = {
    name: manifest.name || 'Unknown Module',
    technicalName: extractTechnicalName(manifestFile.name),
    version: manifest.version || '1.0.0',
    category: manifest.category || 'Uncategorized',
    summary: manifest.summary || manifest.description?.split('\n')[0] || '',
    description: manifest.description || '',
    author: manifest.author || 'Unknown',
    website: manifest.website || '',
    license: manifest.license || 'LGPL-3',
    depends: manifest.depends || ['base'],
    models,
    views,
    menus,
    security,
  };

  return { spec, customFiles, warnings };
}

async function findManifest(zip: JSZip): Promise<JSZip.JSZipObject | null> {
  for (const filename of Object.keys(zip.files)) {
    if (filename.endsWith('__manifest__.py') || filename.endsWith('__openerp__.py')) {
      return zip.files[filename];
    }
  }
  return null;
}

function parseManifest(content: string): any {
  try {
    const pythonDictRegex = /\{[\s\S]*\}/;
    const match = content.match(pythonDictRegex);

    if (!match) {
      throw new Error('Invalid manifest format');
    }

    let dictStr = match[0];
    dictStr = dictStr.replace(/'/g, '"');
    dictStr = dictStr.replace(/True/g, 'true');
    dictStr = dictStr.replace(/False/g, 'false');
    dictStr = dictStr.replace(/None/g, 'null');
    dictStr = dictStr.replace(/"""[\s\S]*?"""/g, (match) => {
      return '"' + match.slice(3, -3).replace(/\n/g, '\\n').replace(/"/g, '\\"') + '"';
    });
    dictStr = dictStr.replace(/,(\s*[}\]])/g, '$1');

    return JSON.parse(dictStr);
  } catch (error) {
    return {
      name: 'Unknown Module',
      version: '1.0',
      category: 'Uncategorized',
      depends: ['base'],
      data: []
    };
  }
}

function extractTechnicalName(manifestPath: string): string {
  const parts = manifestPath.split('/');
  return parts[parts.length - 2] || 'unknown_module';
}

async function extractModels(zip: JSZip, warnings: string[]): Promise<OdooModel[]> {
  const models: OdooModel[] = [];
  const modelFiles: string[] = [];

  for (const [filename, file] of Object.entries(zip.files)) {
    if (filename.includes('/models/') && filename.endsWith('.py') && !file.dir) {
      modelFiles.push(filename);
    }
  }

  for (const filename of modelFiles) {
    const content = await zip.files[filename].async('string');
    const extractedModels = parseModelsFromPython(content, warnings);
    models.push(...extractedModels);
  }

  return models;
}

function parseModelsFromPython(content: string, warnings: string[]): OdooModel[] {
  const models: OdooModel[] = [];

  const classRegex = /class\s+(\w+)\(models\.Model\):\s*\n([\s\S]*?)(?=\nclass\s|\n\S|\Z)/g;
  let match;

  while ((match = classRegex.exec(content)) !== null) {
    const className = match[1];
    const classBody = match[2];

    const nameMatch = classBody.match(/_name\s*=\s*['"]([^'"]+)['"]/);
    const descMatch = classBody.match(/_description\s*=\s*['"]([^'"]+)['"]/);
    const inheritMatch = classBody.match(/_inherit\s*=\s*['"]([^'"]+)['"]/);

    if (nameMatch) {
      const model: OdooModel = {
        name: nameMatch[1],
        description: descMatch ? descMatch[1] : className,
        tableName: nameMatch[1].replace(/\./g, '_'),
        inherits: inheritMatch ? inheritMatch[1] : undefined,
        fields: extractFieldsFromClass(classBody, warnings),
      };
      models.push(model);
    }
  }

  return models;
}

function extractFieldsFromClass(classBody: string, warnings: string[]): OdooField[] {
  const fields: OdooField[] = [];

  const fieldRegex = /(\w+)\s*=\s*fields\.(\w+)\(([\s\S]*?)\)(?=\s*\n\s*(?:\w+\s*=|$))/g;
  let match;

  while ((match = fieldRegex.exec(classBody)) !== null) {
    const fieldName = match[1];
    const fieldType = match[2].toLowerCase();
    const fieldParams = match[3];

    const field: OdooField = {
      name: fieldName,
      label: extractStringParam(fieldParams, 'string') || fieldName.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      type: mapFieldType(fieldType),
      required: fieldParams.includes('required=True'),
      readonly: fieldParams.includes('readonly=True'),
      help: extractStringParam(fieldParams, 'help'),
    };

    if (fieldType === 'many2one' || fieldType === 'one2many' || fieldType === 'many2many') {
      const comodelMatch = fieldParams.match(/comodel_name\s*=\s*['"]([^'"]+)['"]/);
      if (comodelMatch) {
        field.relatedModel = comodelMatch[1];
      } else {
        const firstParam = fieldParams.trim().split(',')[0].trim();
        if (firstParam.startsWith("'") || firstParam.startsWith('"')) {
          field.relatedModel = firstParam.replace(/['"]/g, '');
        }
      }

      if (fieldType === 'one2many') {
        const inverseMatch = fieldParams.match(/inverse_name\s*=\s*['"]([^'"]+)['"]/);
        if (inverseMatch) {
          field.relationField = inverseMatch[1];
        }
      }
    }

    if (fieldType === 'selection') {
      field.selectionOptions = extractSelectionOptions(fieldParams);
    }

    fields.push(field);
  }

  return fields;
}

function mapFieldType(odooType: string): OdooField['type'] {
  const typeMap: Record<string, OdooField['type']> = {
    'char': 'char',
    'text': 'text',
    'integer': 'integer',
    'float': 'float',
    'boolean': 'boolean',
    'date': 'date',
    'datetime': 'datetime',
    'many2one': 'many2one',
    'one2many': 'one2many',
    'many2many': 'many2many',
    'selection': 'selection',
    'binary': 'binary',
    'html': 'html',
  };
  return typeMap[odooType] || 'char';
}

function extractStringParam(params: string, paramName: string): string | undefined {
  const regex = new RegExp(`${paramName}\\s*=\\s*['"]([^'"]+)['"]`);
  const match = params.match(regex);
  return match ? match[1] : undefined;
}

function extractSelectionOptions(params: string): Array<{ key: string; value: string }> {
  const selectionMatch = params.match(/selection\s*=\s*\[([\s\S]*?)\]/);
  if (!selectionMatch) return [];

  const options: Array<{ key: string; value: string }> = [];
  const tupleRegex = /\(\s*['"]([^'"]+)['"]\s*,\s*['"]([^'"]+)['"]\s*\)/g;
  let match;

  while ((match = tupleRegex.exec(selectionMatch[1])) !== null) {
    options.push({ key: match[1], value: match[2] });
  }

  return options;
}

async function extractViews(zip: JSZip, models: OdooModel[]): Promise<Record<string, OdooView[]>> {
  const views: Record<string, OdooView[]> = {};

  for (const model of models) {
    views[model.name] = [];
  }

  for (const [filename, file] of Object.entries(zip.files)) {
    if (filename.includes('/views/') && filename.endsWith('.xml') && !file.dir) {
      const content = await file.async('string');
      const extractedViews = parseViewsFromXml(content, models);

      for (const [modelName, modelViews] of Object.entries(extractedViews)) {
        if (!views[modelName]) {
          views[modelName] = [];
        }
        views[modelName].push(...modelViews);
      }
    }
  }

  return views;
}

function parseViewsFromXml(content: string, models: OdooModel[]): Record<string, OdooView[]> {
  const views: Record<string, OdooView[]> = {};

  const recordRegex = /<record[^>]+model="ir\.ui\.view"[^>]*>([\s\S]*?)<\/record>/g;
  let match;

  while ((match = recordRegex.exec(content)) !== null) {
    const recordContent = match[1];

    const modelMatch = recordContent.match(/<field[^>]+name="model"[^>]*>([^<]+)<\/field>/);
    const archMatch = recordContent.match(/<field[^>]+name="arch"[^>]*>([\s\S]*?)<\/field>/);

    if (modelMatch && archMatch) {
      const modelName = modelMatch[1].trim();
      const archContent = archMatch[1];

      const view = parseArchContent(archContent);
      if (view) {
        if (!views[modelName]) {
          views[modelName] = [];
        }
        views[modelName].push(view);
      }
    }
  }

  return views;
}

function parseArchContent(archContent: string): OdooView | null {
  const treeMatch = archContent.match(/<tree[^>]*>/);
  const formMatch = archContent.match(/<form[^>]*>/);
  const kanbanMatch = archContent.match(/<kanban[^>]*>/);
  const searchMatch = archContent.match(/<search[^>]*>/);

  let type: OdooView['type'] | null = null;
  if (treeMatch) type = 'tree';
  else if (formMatch) type = 'form';
  else if (kanbanMatch) type = 'kanban';
  else if (searchMatch) type = 'search';

  if (!type) return null;

  const fields: string[] = [];
  const fieldRegex = /<field[^>]+name="([^"]+)"/g;
  let fieldMatch;

  while ((fieldMatch = fieldRegex.exec(archContent)) !== null) {
    if (!fields.includes(fieldMatch[1])) {
      fields.push(fieldMatch[1]);
    }
  }

  return { type, fields };
}

async function extractMenus(zip: JSZip): Promise<OdooMenu[]> {
  const menus: OdooMenu[] = [];

  for (const [filename, file] of Object.entries(zip.files)) {
    if (filename.endsWith('.xml') && !file.dir) {
      const content = await file.async('string');
      const extractedMenus = parseMenusFromXml(content);
      menus.push(...extractedMenus);
    }
  }

  return menus;
}

function parseMenusFromXml(content: string): OdooMenu[] {
  const menus: OdooMenu[] = [];

  const menuRegex = /<menuitem[^>]*>/g;
  let match;

  while ((match = menuRegex.exec(content)) !== null) {
    const menuTag = match[0];

    const nameMatch = menuTag.match(/name="([^"]+)"/);
    const parentMatch = menuTag.match(/parent="([^"]+)"/);
    const sequenceMatch = menuTag.match(/sequence="([^"]+)"/);
    const actionMatch = menuTag.match(/action="([^"]+)"/);

    if (nameMatch) {
      menus.push({
        name: nameMatch[1],
        parent: parentMatch ? parentMatch[1] : undefined,
        sequence: sequenceMatch ? parseInt(sequenceMatch[1]) : 10,
        action: actionMatch ? actionMatch[1] : undefined,
      });
    }
  }

  return menus;
}

async function extractSecurity(zip: JSZip): Promise<OdooModuleSpec['security']> {
  const groups: Array<{ id: string; name: string; category: string }> = [];
  const rules: Array<{ model: string; groups: string[]; permissions: string[] }> = [];

  for (const [filename, file] of Object.entries(zip.files)) {
    if (filename.includes('security/') && filename.endsWith('.xml') && !file.dir) {
      const content = await file.async('string');
      const extractedGroups = parseGroupsFromXml(content);
      groups.push(...extractedGroups);
    }

    if (filename.endsWith('ir.model.access.csv') && !file.dir) {
      const content = await file.async('string');
      const extractedRules = parseAccessRulesFromCsv(content);
      rules.push(...extractedRules);
    }
  }

  return { groups, rules };
}

function parseGroupsFromXml(content: string): Array<{ id: string; name: string; category: string }> {
  const groups: Array<{ id: string; name: string; category: string }> = [];

  const recordRegex = /<record[^>]+model="res\.groups"[^>]*>([\s\S]*?)<\/record>/g;
  let match;

  while ((match = recordRegex.exec(content)) !== null) {
    const recordContent = match[1];
    const recordTag = content.substring(0, match.index + match[0].indexOf('>'));

    const idMatch = recordTag.match(/id="([^"]+)"/);
    const nameMatch = recordContent.match(/<field[^>]+name="name"[^>]*>([^<]+)<\/field>/);
    const categoryMatch = recordContent.match(/<field[^>]+name="category_id"[^>]*ref="([^"]+)"/);

    if (idMatch && nameMatch) {
      groups.push({
        id: idMatch[1],
        name: nameMatch[1],
        category: categoryMatch ? categoryMatch[1] : 'base.module_category_hidden',
      });
    }
  }

  return groups;
}

function parseAccessRulesFromCsv(content: string): Array<{ model: string; groups: string[]; permissions: string[] }> {
  const rules: Array<{ model: string; groups: string[]; permissions: string[] }> = [];
  const lines = content.split('\n');

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const parts = line.split(',');
    if (parts.length < 8) continue;

    const modelId = parts[2]?.trim();
    const groupId = parts[3]?.trim();
    const permRead = parts[4]?.trim() === '1';
    const permWrite = parts[5]?.trim() === '1';
    const permCreate = parts[6]?.trim() === '1';
    const permUnlink = parts[7]?.trim() === '1';

    const permissions: string[] = [];
    if (permRead) permissions.push('read');
    if (permWrite) permissions.push('write');
    if (permCreate) permissions.push('create');
    if (permUnlink) permissions.push('unlink');

    if (modelId) {
      rules.push({
        model: modelId,
        groups: groupId ? [groupId] : [],
        permissions,
      });
    }
  }

  return rules;
}

async function extractCustomFiles(
  zip: JSZip,
  customFiles: Map<string, string>,
  preservePaths: string[]
): Promise<void> {
  for (const [filename, file] of Object.entries(zip.files)) {
    if (file.dir) continue;

    const shouldPreserve = preservePaths.some(path => filename.includes(path));

    if (shouldPreserve) {
      const content = await file.async('string');
      customFiles.set(filename, content);
    }
  }
}
