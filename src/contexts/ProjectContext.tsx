import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

export interface Project {
  id: string;
  name: string;
  spec: any;
  custom_files?: Record<string, string>;
  version_number: number;
  created_at: string;
  updated_at: string;
  user_id: string;
}

interface ProjectContextState {
  currentProjectId: string | undefined;
  currentVersionNumber: number;
  projects: Project[];
  loading: boolean;
  saving: boolean;
}

interface ProjectContextActions {
  setCurrentProjectId: (id: string | undefined) => void;
  setCurrentVersionNumber: (version: number) => void;
  setProjects: (projects: Project[]) => void;
  addProject: (project: Project) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setSaving: (saving: boolean) => void;
  clearProject: () => void;
}

type ProjectContextValue = ProjectContextState & ProjectContextActions;

const ProjectContext = createContext<ProjectContextValue | undefined>(undefined);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [currentProjectId, setCurrentProjectId] = useState<string | undefined>(undefined);
  const [currentVersionNumber, setCurrentVersionNumber] = useState(0);
  const [projects, setProjectsState] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const setProjects = useCallback((newProjects: Project[]) => {
    setProjectsState(newProjects);
  }, []);

  const addProject = useCallback((project: Project) => {
    setProjectsState(prev => [...prev, project]);
  }, []);

  const updateProject = useCallback((id: string, updates: Partial<Project>) => {
    setProjectsState(prev =>
      prev.map(project =>
        project.id === id ? { ...project, ...updates } : project
      )
    );
  }, []);

  const deleteProject = useCallback((id: string) => {
    setProjectsState(prev => prev.filter(project => project.id !== id));
    if (currentProjectId === id) {
      setCurrentProjectId(undefined);
      setCurrentVersionNumber(0);
    }
  }, [currentProjectId]);

  const clearProject = useCallback(() => {
    setCurrentProjectId(undefined);
    setCurrentVersionNumber(0);
  }, []);

  const value: ProjectContextValue = {
    currentProjectId,
    currentVersionNumber,
    projects,
    loading,
    saving,
    setCurrentProjectId,
    setCurrentVersionNumber,
    setProjects,
    addProject,
    updateProject,
    deleteProject,
    setLoading,
    setSaving,
    clearProject,
  };

  return (
    <ProjectContext.Provider value={value}>
      {children}
    </ProjectContext.Provider>
  );
}

export function useProject(): ProjectContextValue {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
}

export default ProjectContext;
