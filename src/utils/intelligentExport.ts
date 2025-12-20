import JSZip from 'jszip';
import { OdooModuleSpec, GeneratedFile } from '../types/odoo';
import { generateAllFiles } from './odooGenerators';
import { mergeGeneratedWithCustomCode, PreservationConfig, MergeResult } from './codePreservation';

export interface ExportOptions {
  preserveCustomCode: boolean;
  customFiles?: Map<string, string>;
}

export interface ExportResult {
  zipBlob: Blob;
  warnings: string[];
  filesCount: number;
  preservedFilesCount: number;
}

export async function generateModuleWithPreservation(
  spec: OdooModuleSpec,
  options: ExportOptions = { preserveCustomCode: false }
): Promise<ExportResult> {
  const generatedFiles = generateAllFiles(spec);

  let finalFiles: GeneratedFile[];
  let warnings: string[] = [];
  let preservedFilesCount = 0;

  if (options.preserveCustomCode && options.customFiles && options.customFiles.size > 0) {
    const preservationConfig: PreservationConfig = {
      customFiles: options.customFiles,
      preserveAllFiles: false,
    };

    const mergeResult: MergeResult = mergeGeneratedWithCustomCode(
      generatedFiles,
      preservationConfig
    );

    finalFiles = mergeResult.files;
    warnings = mergeResult.warnings;

    preservedFilesCount = Array.from(options.customFiles.keys()).filter(customPath => {
      return finalFiles.some(f => f.path === customPath);
    }).length;
  } else {
    finalFiles = generatedFiles;
  }

  const zipBlob = await createZipFromFiles(spec.technicalName, finalFiles);

  return {
    zipBlob,
    warnings,
    filesCount: finalFiles.length,
    preservedFilesCount,
  };
}

async function createZipFromFiles(
  moduleName: string,
  files: GeneratedFile[]
): Promise<Blob> {
  const zip = new JSZip();
  const moduleFolder = zip.folder(moduleName);

  if (!moduleFolder) {
    throw new Error('Failed to create module folder in ZIP');
  }

  for (const file of files) {
    moduleFolder.file(file.path, file.content);
  }

  return await zip.generateAsync({ type: 'blob' });
}

export async function exportModuleAsZip(
  spec: OdooModuleSpec,
  options: ExportOptions = { preserveCustomCode: false }
): Promise<void> {
  const result = await generateModuleWithPreservation(spec, options);

  const link = document.createElement('a');
  link.href = URL.createObjectURL(result.zipBlob);
  link.download = `${spec.technicalName}.zip`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);

  if (result.warnings.length > 0) {
    console.warn('Export warnings:', result.warnings);
  }
}

export function getExportSummary(result: ExportResult): string {
  const summary: string[] = [];

  summary.push(`Successfully generated ${result.filesCount} files`);

  if (result.preservedFilesCount > 0) {
    summary.push(`Preserved ${result.preservedFilesCount} custom files`);
  }

  if (result.warnings.length > 0) {
    summary.push(`${result.warnings.length} warning(s) during merge`);
  }

  return summary.join('\n');
}
