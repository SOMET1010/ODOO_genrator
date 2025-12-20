import JSZip from 'jszip';
import { ParsedOdooModule } from '../types/migration';

export async function parseOdooModule(zipFile: File): Promise<ParsedOdooModule> {
  const zip = await JSZip.loadAsync(zipFile);

  const manifestFile = await findManifest(zip);
  if (!manifestFile) {
    throw new Error('Manifest file (__manifest__.py or __openerp__.py) not found');
  }

  const manifestContent = await manifestFile.async('string');
  const manifest = parseManifest(manifestContent);

  const pythonFiles = await parsePythonFiles(zip);
  const xmlFiles = await parseXmlFiles(zip);
  const csvFiles = await parseCsvFiles(zip);

  return {
    manifest,
    pythonFiles,
    xmlFiles,
    csvFiles
  };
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
    console.error('Error parsing manifest:', error);
    return {
      name: 'Unknown Module',
      version: '1.0',
      category: 'Uncategorized',
      depends: ['base'],
      data: []
    };
  }
}

async function parsePythonFiles(zip: JSZip): Promise<any[]> {
  const pythonFiles = [];

  for (const [filename, file] of Object.entries(zip.files)) {
    if (filename.endsWith('.py') && !file.dir) {
      const content = await file.async('string');
      pythonFiles.push({
        path: filename,
        content,
        imports: extractPythonImports(content),
        classes: extractPythonClasses(content),
        functions: extractPythonFunctions(content)
      });
    }
  }

  return pythonFiles;
}

async function parseXmlFiles(zip: JSZip): Promise<any[]> {
  const xmlFiles = [];

  for (const [filename, file] of Object.entries(zip.files)) {
    if (filename.endsWith('.xml') && !file.dir) {
      const content = await file.async('string');
      xmlFiles.push({
        path: filename,
        content,
        recordIds: extractXmlRecordIds(content),
        models: extractXmlModels(content)
      });
    }
  }

  return xmlFiles;
}

async function parseCsvFiles(zip: JSZip): Promise<any[]> {
  const csvFiles = [];

  for (const [filename, file] of Object.entries(zip.files)) {
    if (filename.endsWith('.csv') && !file.dir) {
      const content = await file.async('string');
      csvFiles.push({
        path: filename,
        content
      });
    }
  }

  return csvFiles;
}

function extractPythonImports(content: string): string[] {
  const imports: string[] = [];
  const importRegex = /(?:from\s+([\w.]+)\s+)?import\s+([\w\s,]+)/g;

  let match;
  while ((match = importRegex.exec(content)) !== null) {
    if (match[1]) {
      imports.push(`from ${match[1]} import ${match[2]}`);
    } else {
      imports.push(`import ${match[2]}`);
    }
  }

  return imports;
}

function extractPythonClasses(content: string): string[] {
  const classes: string[] = [];
  const classRegex = /class\s+(\w+)/g;

  let match;
  while ((match = classRegex.exec(content)) !== null) {
    classes.push(match[1]);
  }

  return classes;
}

function extractPythonFunctions(content: string): string[] {
  const functions: string[] = [];
  const functionRegex = /def\s+(\w+)/g;

  let match;
  while ((match = functionRegex.exec(content)) !== null) {
    functions.push(match[1]);
  }

  return functions;
}

function extractXmlRecordIds(content: string): string[] {
  const ids: string[] = [];
  const idRegex = /<record[^>]+id="([^"]+)"/g;

  let match;
  while ((match = idRegex.exec(content)) !== null) {
    ids.push(match[1]);
  }

  return ids;
}

function extractXmlModels(content: string): string[] {
  const models: string[] = [];
  const modelRegex = /<record[^>]+model="([^"]+)"/g;

  let match;
  while ((match = modelRegex.exec(content)) !== null) {
    if (!models.includes(match[1])) {
      models.push(match[1]);
    }
  }

  return models;
}
