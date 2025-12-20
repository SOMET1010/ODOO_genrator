import { useState, useCallback } from 'react';
import { OdooModuleSpec, GeneratedFile } from '../types/odoo';
import { useModule } from '../contexts/ModuleContext';
import { handleError, getUserFriendlyMessage } from '../utils/errors/errorHandler';
import { GenerationError } from '../types/errors';

interface UseModuleGenerationResult {
  generating: boolean;
  error: string | null;
  generate: (spec: OdooModuleSpec) => Promise<GeneratedFile[] | null>;
  generateWithPreservation: (spec: OdooModuleSpec, customFiles: Map<string, string>) => Promise<GeneratedFile[] | null>;
  clearError: () => void;
}

export function useModuleGeneration(): UseModuleGenerationResult {
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setGeneratedFiles, isEditMode, customFiles } = useModule();

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const generate = useCallback(async (spec: OdooModuleSpec): Promise<GeneratedFile[] | null> => {
    setGenerating(true);
    setError(null);

    try {
      const { generateAllFiles } = await import('../utils/odooGenerators');
      const files = await generateAllFiles(spec);

      setGeneratedFiles(files);
      return files;
    } catch (err) {
      const generationError = new GenerationError(
        'Failed to generate module files',
        { spec: spec.name }
      );

      await handleError(generationError, {
        context: {
          operation: 'module_generation',
          additionalData: { moduleName: spec.name },
        },
      });

      const friendlyMessage = getUserFriendlyMessage(generationError);
      setError(friendlyMessage);
      return null;
    } finally {
      setGenerating(false);
    }
  }, [setGeneratedFiles]);

  const generateWithPreservation = useCallback(async (
    spec: OdooModuleSpec,
    customFilesMap: Map<string, string>
  ): Promise<GeneratedFile[] | null> => {
    setGenerating(true);
    setError(null);

    try {
      const { generateModuleWithPreservation } = await import('../utils/codePreservation');
      const JSZip = (await import('jszip')).default;

      const result = await generateModuleWithPreservation(spec, {
        customFiles: customFilesMap,
        preserveComments: true,
        preserveCustomCode: true,
      });

      const zipData = await JSZip.loadAsync(result.zipBlob);
      const files: GeneratedFile[] = [];

      for (const [path, file] of Object.entries(zipData.files)) {
        if (!file.dir) {
          const content = await file.async('string');
          const type = path.endsWith('.py')
            ? 'python'
            : path.endsWith('.xml')
            ? 'xml'
            : path.endsWith('.csv')
            ? 'csv'
            : 'other';

          files.push({ path, content, type });
        }
      }

      setGeneratedFiles(files);
      return files;
    } catch (err) {
      const generationError = new GenerationError(
        'Failed to generate module with preservation',
        { spec: spec.name, hasCustomFiles: customFilesMap.size > 0 }
      );

      await handleError(generationError, {
        context: {
          operation: 'module_generation_with_preservation',
          additionalData: {
            moduleName: spec.name,
            customFilesCount: customFilesMap.size,
          },
        },
      });

      const friendlyMessage = getUserFriendlyMessage(generationError);
      setError(friendlyMessage);
      return null;
    } finally {
      setGenerating(false);
    }
  }, [setGeneratedFiles]);

  return {
    generating,
    error,
    generate,
    generateWithPreservation,
    clearError,
  };
}

export default useModuleGeneration;
