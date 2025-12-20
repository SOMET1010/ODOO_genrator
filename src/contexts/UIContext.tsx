import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

export type AppMode =
  | 'home'
  | 'generator'
  | 'viewer'
  | 'migration'
  | 'simulator'
  | 'mobile'
  | 'cdc'
  | 'knowledge';

export type TabMode = 'upload' | 'form' | 'preview';

interface UIContextState {
  appMode: AppMode;
  activeTab: TabMode;
  authModalOpen: boolean;
  projectsModalOpen: boolean;
  templatesModalOpen: boolean;
  importModalOpen: boolean;
  libraryModalOpen: boolean;
  cdcModalOpen: boolean;
  profileModalOpen: boolean;
  roleManagementModalOpen: boolean;
  versionHistoryOpen: boolean;
  versionComparisonOpen: boolean;
  showUserMenu: boolean;
  compareVersions: { v1: number; v2: number } | null;
}

interface UIContextActions {
  setAppMode: (mode: AppMode) => void;
  setActiveTab: (tab: TabMode) => void;
  setAuthModalOpen: (open: boolean) => void;
  setProjectsModalOpen: (open: boolean) => void;
  setTemplatesModalOpen: (open: boolean) => void;
  setImportModalOpen: (open: boolean) => void;
  setLibraryModalOpen: (open: boolean) => void;
  setCdcModalOpen: (open: boolean) => void;
  setProfileModalOpen: (open: boolean) => void;
  setRoleManagementModalOpen: (open: boolean) => void;
  setVersionHistoryOpen: (open: boolean) => void;
  setVersionComparisonOpen: (open: boolean) => void;
  setShowUserMenu: (show: boolean) => void;
  setCompareVersions: (versions: { v1: number; v2: number } | null) => void;
  closeAllModals: () => void;
  toggleUserMenu: () => void;
}

type UIContextValue = UIContextState & UIContextActions;

const UIContext = createContext<UIContextValue | undefined>(undefined);

export function UIProvider({ children }: { children: ReactNode }) {
  const [appMode, setAppMode] = useState<AppMode>('home');
  const [activeTab, setActiveTab] = useState<TabMode>('upload');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [projectsModalOpen, setProjectsModalOpen] = useState(false);
  const [templatesModalOpen, setTemplatesModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [libraryModalOpen, setLibraryModalOpen] = useState(false);
  const [cdcModalOpen, setCdcModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [roleManagementModalOpen, setRoleManagementModalOpen] = useState(false);
  const [versionHistoryOpen, setVersionHistoryOpen] = useState(false);
  const [versionComparisonOpen, setVersionComparisonOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [compareVersions, setCompareVersions] = useState<{ v1: number; v2: number } | null>(null);

  const closeAllModals = useCallback(() => {
    setAuthModalOpen(false);
    setProjectsModalOpen(false);
    setTemplatesModalOpen(false);
    setImportModalOpen(false);
    setLibraryModalOpen(false);
    setCdcModalOpen(false);
    setProfileModalOpen(false);
    setRoleManagementModalOpen(false);
    setVersionHistoryOpen(false);
    setVersionComparisonOpen(false);
    setShowUserMenu(false);
  }, []);

  const toggleUserMenu = useCallback(() => {
    setShowUserMenu(prev => !prev);
  }, []);

  const value: UIContextValue = {
    appMode,
    activeTab,
    authModalOpen,
    projectsModalOpen,
    templatesModalOpen,
    importModalOpen,
    libraryModalOpen,
    cdcModalOpen,
    profileModalOpen,
    roleManagementModalOpen,
    versionHistoryOpen,
    versionComparisonOpen,
    showUserMenu,
    compareVersions,
    setAppMode,
    setActiveTab,
    setAuthModalOpen,
    setProjectsModalOpen,
    setTemplatesModalOpen,
    setImportModalOpen,
    setLibraryModalOpen,
    setCdcModalOpen,
    setProfileModalOpen,
    setRoleManagementModalOpen,
    setVersionHistoryOpen,
    setVersionComparisonOpen,
    setShowUserMenu,
    setCompareVersions,
    closeAllModals,
    toggleUserMenu,
  };

  return (
    <UIContext.Provider value={value}>
      {children}
    </UIContext.Provider>
  );
}

export function useUI(): UIContextValue {
  const context = useContext(UIContext);
  if (!context) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return context;
}

export default UIContext;
