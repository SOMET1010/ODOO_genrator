import { OdooView } from '../types/odoo';
import { GeneratedFile } from '../types/odoo';

export function extractViewsFromFiles(files: GeneratedFile[]): Record<string, OdooView[]> {
  const views: Record<string, OdooView[]> = {};

  const viewFiles = files.filter(f =>
    f.path.includes('/views/') && f.path.endsWith('.xml')
  );

  for (const file of viewFiles) {
    const fileViews = parseViewsFromXml(file.content);

    for (const [modelName, modelViews] of Object.entries(fileViews)) {
      if (!views[modelName]) {
        views[modelName] = [];
      }
      views[modelName].push(...modelViews);
    }
  }

  return views;
}

function parseViewsFromXml(content: string): Record<string, OdooView[]> {
  const views: Record<string, OdooView[]> = {};

  const recordRegex = /<record[^>]+model="ir\.ui\.view"[^>]*>([\s\S]*?)<\/record>/g;
  let match;

  while ((match = recordRegex.exec(content)) !== null) {
    const recordContent = match[1];

    const modelMatch = recordContent.match(/<field[^>]+name="model"[^>]*>([^<]+)<\/field>/);
    const archMatch = recordContent.match(/<field[^>]+name="arch"[^>]*type="xml"[^>]*>([\s\S]*?)<\/field>/);

    if (!modelMatch || !archMatch) continue;

    const modelName = modelMatch[1];
    const arch = archMatch[1];

    const treeMatch = arch.match(/<tree[^>]*>([\s\S]*?)<\/tree>/);
    const formMatch = arch.match(/<form[^>]*>([\s\S]*?)<\/form>/);
    const kanbanMatch = arch.match(/<kanban[^>]*>([\s\S]*?)<\/kanban>/);
    const searchMatch = arch.match(/<search[^>]*>([\s\S]*?)<\/search>/);

    if (!views[modelName]) {
      views[modelName] = [];
    }

    if (treeMatch) {
      const fields = extractFieldsFromArch(treeMatch[1]);
      views[modelName].push({
        model: modelName,
        type: 'tree',
        arch: treeMatch[0],
        fields
      });
    }

    if (formMatch) {
      const fields = extractFieldsFromArch(formMatch[1]);
      views[modelName].push({
        model: modelName,
        type: 'form',
        arch: formMatch[0],
        fields
      });
    }

    if (kanbanMatch) {
      const fields = extractFieldsFromArch(kanbanMatch[1]);
      views[modelName].push({
        model: modelName,
        type: 'kanban',
        arch: kanbanMatch[0],
        fields
      });
    }

    if (searchMatch) {
      const fields = extractFieldsFromArch(searchMatch[1]);
      views[modelName].push({
        model: modelName,
        type: 'search',
        arch: searchMatch[0],
        fields
      });
    }
  }

  return views;
}

function extractFieldsFromArch(arch: string): string[] {
  const fields: string[] = [];
  const fieldRegex = /<field[^>]+name="([^"]+)"[^>]*\/?>/g;
  let match;

  while ((match = fieldRegex.exec(arch)) !== null) {
    const fieldName = match[1];
    if (!fields.includes(fieldName)) {
      fields.push(fieldName);
    }
  }

  return fields;
}
