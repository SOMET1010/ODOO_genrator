import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { OdooModuleSpec, GeneratedFile } from '../types/odoo';

interface ModuleContextState {
  currentSpec: OdooModuleSpec | null;
  generatedFiles: GeneratedFile[] | null;
  extractedSpec: OdooModuleSpec | null;
  customFiles: Map<string, string>;
  isEditMode: boolean;
  importWarnings: string[];
}

interface ModuleContextActions {
  setCurrentSpec: (spec: OdooModuleSpec | null) => void;
  updateCurrentSpec: (updates: Partial<OdooModuleSpec>) => void;
  setGeneratedFiles: (files: GeneratedFile[] | null) => void;
  setExtractedSpec: (spec: OdooModuleSpec | null) => void;
  setCustomFiles: (files: Map<string, string>) => void;
  updateCustomFile: (path: string, content: string) => void;
  deleteCustomFile: (path: string) => void;
  setIsEditMode: (isEdit: boolean) => void;
  setImportWarnings: (warnings: string[]) => void;
  clearModule: () => void;
  resetToExtracted: () => void;
}

type ModuleContextValue = ModuleContextState & ModuleContextActions;

const ModuleContext = createContext<ModuleContextValue | undefined>(undefined);

export function ModuleProvider({ children }: { children: ReactNode }) {
  const [currentSpec, setCurrentSpecState] = useState<OdooModuleSpec | null>(null);
  const [generatedFiles, setGeneratedFiles] = useState<GeneratedFile[] | null>(null);
  const [extractedSpec, setExtractedSpec] = useState<OdooModuleSpec | null>(null);
  const [customFiles, setCustomFilesState] = useState<Map<string, string>>(new Map());
  const [isEditMode, setIsEditMode] = useState(false);
  const [importWarnings, setImportWarnings] = useState<string[]>([]);

  const setCurrentSpec = useCallback((spec: OdooModuleSpec | null) => {
    setCurrentSpecState(spec);
  }, []);

  const updateCurrentSpec = useCallback((updates: Partial<OdooModuleSpec>) => {
    setCurrentSpecState(prev => {
      if (!prev) return null;
      return { ...prev, ...updates };
    });
  }, []);

  const updateCustomFile = useCallback((path: string, content: string) => {
    setCustomFilesState(prev => {
      const newMap = new Map(prev);
      newMap.set(path, content);
      return newMap;
    });
  }, []);

  const deleteCustomFile = useCallback((path: string) => {
    setCustomFilesState(prev => {
      const newMap = new Map(prev);
      newMap.delete(path);
      return newMap;
    });
  }, []);

  const setCustomFiles = useCallback((files: Map<string, string>) => {
    setCustomFilesState(files);
  }, []);

  const clearModule = useCallback(() => {
    setCurrentSpecState(null);
    setGeneratedFiles(null);
    setExtractedSpec(null);
    setCustomFilesState(new Map());
    setIsEditMode(false);
    setImportWarnings([]);
  }, []);

  const resetToExtracted = useCallback(() => {
    if (extractedSpec) {
      setCurrentSpecState(extractedSpec);
      setGeneratedFiles(null);
      setCustomFilesState(new Map());
      setIsEditMode(false);
    }
  }, [extractedSpec]);

  const value: ModuleContextValue = {
    currentSpec,
    generatedFiles,
    extractedSpec,
    customFiles,
    isEditMode,
    importWarnings,
    setCurrentSpec,
    updateCurrentSpec,
    setGeneratedFiles,
    setExtractedSpec,
    setCustomFiles,
    updateCustomFile,
    deleteCustomFile,
    setIsEditMode,
    setImportWarnings,
    clearModule,
    resetToExtracted,
  };

  return (
    <ModuleContext.Provider value={value}>
      {children}
    </ModuleContext.Provider>
  );
}

export function useModule(): ModuleContextValue {
  const context = useContext(ModuleContext);
  if (!context) {
    throw new Error('useModule must be used within a ModuleProvider');
  }
  return context;
}

export default ModuleContext;
