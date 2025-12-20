import { useCallback } from 'react';
import { GeneratedFile } from '../types/odoo';
import { useModule } from '../contexts/ModuleContext';

interface UseFilePreservationResult {
  updateFileContent: (path: string, content: string) => void;
  deleteFile: (path: string) => void;
  resetFile: (path: string) => void;
  getFileContent: (path: string) => string | undefined;
  hasCustomChanges: (path: string) => boolean;
  getAllCustomFiles: () => Map<string, string>;
}

export function useFilePreservation(): UseFilePreservationResult {
  const { customFiles, updateCustomFile, deleteCustomFile, generatedFiles } = useModule();

  const updateFileContent = useCallback((path: string, content: string) => {
    updateCustomFile(path, content);
  }, [updateCustomFile]);

  const deleteFile = useCallback((path: string) => {
    deleteCustomFile(path);
  }, [deleteCustomFile]);

  const resetFile = useCallback((path: string) => {
    const originalFile = generatedFiles?.find(f => f.path === path);
    if (originalFile) {
      updateCustomFile(path, originalFile.content);
    } else {
      deleteCustomFile(path);
    }
  }, [generatedFiles, updateCustomFile, deleteCustomFile]);

  const getFileContent = useCallback((path: string): string | undefined => {
    if (customFiles.has(path)) {
      return customFiles.get(path);
    }

    const generatedFile = generatedFiles?.find(f => f.path === path);
    return generatedFile?.content;
  }, [customFiles, generatedFiles]);

  const hasCustomChanges = useCallback((path: string): boolean => {
    if (!customFiles.has(path)) {
      return false;
    }

    const customContent = customFiles.get(path);
    const originalFile = generatedFiles?.find(f => f.path === path);

    if (!originalFile) {
      return true;
    }

    return customContent !== originalFile.content;
  }, [customFiles, generatedFiles]);

  const getAllCustomFiles = useCallback((): Map<string, string> => {
    return new Map(customFiles);
  }, [customFiles]);

  return {
    updateFileContent,
    deleteFile,
    resetFile,
    getFileContent,
    hasCustomChanges,
    getAllCustomFiles,
  };
}

export default useFilePreservation;
