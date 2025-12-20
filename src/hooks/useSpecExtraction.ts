import { useState, useCallback } from 'react';
import { OdooModuleSpec } from '../types/odoo';
import { useModule } from '../contexts/ModuleContext';
import { handleError, getUserFriendlyMessage } from '../utils/errors/errorHandler';
import { FileProcessingError } from '../types/errors';

interface UseSpecExtractionResult {
  extracting: boolean;
  error: string | null;
  extractFromFile: (file: File) => Promise<OdooModuleSpec | null>;
  clearError: () => void;
}

export function useSpecExtraction(): UseSpecExtractionResult {
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setExtractedSpec, setCurrentSpec } = useModule();

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const extractFromFile = useCallback(async (file: File): Promise<OdooModuleSpec | null> => {
    setExtracting(true);
    setError(null);

    try {
      const fileType = file.type;
      const fileName = file.name;

      let extractedText: string;

      if (fileType === 'application/pdf' || fileName.endsWith('.pdf')) {
        const { parsePDF } = await import('../utils/documentParser');
        extractedText = await parsePDF(file);
      } else if (
        fileType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        fileName.endsWith('.docx')
      ) {
        const { parseDocx } = await import('../utils/documentParser');
        extractedText = await parseDocx(file);
      } else if (fileType === 'text/plain' || fileName.endsWith('.txt')) {
        extractedText = await file.text();
      } else {
        throw new FileProcessingError(
          'Unsupported file type. Please upload a PDF, DOCX, or TXT file.',
          fileName,
          fileType
        );
      }

      const { analyzeSpecification } = await import('../utils/specificationAnalyzer');
      const spec = await analyzeSpecification(extractedText);

      setExtractedSpec(spec);
      setCurrentSpec(spec);

      return spec;
    } catch (err) {
      const processingError =
        err instanceof FileProcessingError
          ? err
          : new FileProcessingError(
              'Failed to extract specification from file',
              file.name,
              file.type
            );

      await handleError(processingError, {
        context: {
          operation: 'spec_extraction',
          additionalData: {
            fileName: file.name,
            fileType: file.type,
            fileSize: file.size,
          },
        },
      });

      const friendlyMessage = getUserFriendlyMessage(processingError);
      setError(friendlyMessage);
      return null;
    } finally {
      setExtracting(false);
    }
  }, [setExtractedSpec, setCurrentSpec]);

  return {
    extracting,
    error,
    extractFromFile,
    clearError,
  };
}

export default useSpecExtraction;
