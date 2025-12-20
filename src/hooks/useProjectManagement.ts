import { useState, useCallback } from 'react';
import { OdooModuleSpec } from '../types/odoo';
import { useProject, Project } from '../contexts/ProjectContext';
import { useModule } from '../contexts/ModuleContext';
import { useAuth } from '../contexts/AuthContext';
import { handleError, getUserFriendlyMessage } from '../utils/errors/errorHandler';
import { DatabaseError } from '../types/errors';
import {
  supabaseSelect,
  supabaseInsert,
  supabaseUpdate,
  supabaseDelete,
} from '../utils/network/supabaseWithRetry';

interface UseProjectManagementResult {
  loading: boolean;
  error: string | null;
  loadProjects: () => Promise<void>;
  loadProject: (projectId: string) => Promise<void>;
  saveProject: (spec: OdooModuleSpec, customFiles?: Map<string, string>) => Promise<string | null>;
  updateProject: (projectId: string, spec: OdooModuleSpec, customFiles?: Map<string, string>) => Promise<boolean>;
  deleteProject: (projectId: string) => Promise<boolean>;
  createNewProject: () => void;
  clearError: () => void;
}

export function useProjectManagement(): UseProjectManagementResult {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const {
    setCurrentProjectId,
    setCurrentVersionNumber,
    setProjects,
    deleteProject: removeProjectFromContext,
    currentProjectId,
  } = useProject();
  const {
    setCurrentSpec,
    setGeneratedFiles,
    setCustomFiles,
    setIsEditMode,
    clearModule,
  } = useModule();

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const loadProjects = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      const { data, error: selectError } = await supabaseSelect<Project[]>('projects', {
        select: '*',
        filter: { user_id: user.id },
        order: { column: 'updated_at', ascending: false },
      });

      if (selectError) {
        throw new DatabaseError('Failed to load projects', 'read', selectError as any);
      }

      setProjects(data as Project[] || []);
    } catch (err) {
      await handleError(err as Error, {
        context: {
          operation: 'load_projects',
          userId: user.id,
        },
      });

      const friendlyMessage = getUserFriendlyMessage(err as Error);
      setError(friendlyMessage);
    } finally {
      setLoading(false);
    }
  }, [user, setProjects]);

  const loadProject = useCallback(async (projectId: string) => {
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      const { data, error: selectError } = await supabaseSelect<Project>('projects', {
        select: '*',
        filter: { id: projectId, user_id: user.id },
        maybeSingle: true,
      });

      if (selectError) {
        throw new DatabaseError('Failed to load project', 'read', selectError as any);
      }

      if (!data) {
        throw new DatabaseError('Project not found', 'read');
      }

      const project = data as Project;

      setCurrentProjectId(project.id);
      setCurrentVersionNumber(project.version_number);
      setCurrentSpec(project.spec);

      if (project.custom_files) {
        const filesMap = new Map(Object.entries(project.custom_files));
        setCustomFiles(filesMap);
        setIsEditMode(filesMap.size > 0);
      }

      setGeneratedFiles(null);
    } catch (err) {
      await handleError(err as Error, {
        context: {
          operation: 'load_project',
          userId: user.id,
          projectId,
        },
      });

      const friendlyMessage = getUserFriendlyMessage(err as Error);
      setError(friendlyMessage);
    } finally {
      setLoading(false);
    }
  }, [user, setCurrentProjectId, setCurrentVersionNumber, setCurrentSpec, setCustomFiles, setIsEditMode, setGeneratedFiles]);

  const saveProject = useCallback(async (
    spec: OdooModuleSpec,
    customFiles?: Map<string, string>
  ): Promise<string | null> => {
    if (!user) {
      setError('You must be logged in to save projects');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const customFilesObj = customFiles ? Object.fromEntries(customFiles) : undefined;

      const { data, error: insertError } = await supabaseInsert<Project>('projects', {
        name: spec.name,
        spec,
        custom_files: customFilesObj,
        version_number: 1,
        user_id: user.id,
      }, {
        select: '*',
      });

      if (insertError) {
        throw new DatabaseError('Failed to save project', 'write', insertError as any);
      }

      if (!data) {
        throw new DatabaseError('No data returned after saving project', 'write');
      }

      const project = Array.isArray(data) ? data[0] : data;
      setCurrentProjectId(project.id);
      setCurrentVersionNumber(1);

      return project.id;
    } catch (err) {
      await handleError(err as Error, {
        context: {
          operation: 'save_project',
          userId: user.id,
          additionalData: { projectName: spec.name },
        },
      });

      const friendlyMessage = getUserFriendlyMessage(err as Error);
      setError(friendlyMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, [user, setCurrentProjectId, setCurrentVersionNumber]);

  const updateProject = useCallback(async (
    projectId: string,
    spec: OdooModuleSpec,
    customFiles?: Map<string, string>
  ): Promise<boolean> => {
    if (!user) {
      setError('You must be logged in to update projects');
      return false;
    }

    setLoading(true);
    setError(null);

    try {
      const customFilesObj = customFiles ? Object.fromEntries(customFiles) : undefined;

      const { error: updateError } = await supabaseUpdate('projects', {
        name: spec.name,
        spec,
        custom_files: customFilesObj,
        updated_at: new Date().toISOString(),
      }, {
        id: projectId,
        user_id: user.id,
      });

      if (updateError) {
        throw new DatabaseError('Failed to update project', 'update', updateError as any);
      }

      return true;
    } catch (err) {
      await handleError(err as Error, {
        context: {
          operation: 'update_project',
          userId: user.id,
          projectId,
        },
      });

      const friendlyMessage = getUserFriendlyMessage(err as Error);
      setError(friendlyMessage);
      return false;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const deleteProject = useCallback(async (projectId: string): Promise<boolean> => {
    if (!user) {
      setError('You must be logged in to delete projects');
      return false;
    }

    setLoading(true);
    setError(null);

    try {
      const { error: deleteError } = await supabaseDelete('projects', {
        id: projectId,
        user_id: user.id,
      });

      if (deleteError) {
        throw new DatabaseError('Failed to delete project', 'delete', deleteError as any);
      }

      removeProjectFromContext(projectId);
      return true;
    } catch (err) {
      await handleError(err as Error, {
        context: {
          operation: 'delete_project',
          userId: user.id,
          projectId,
        },
      });

      const friendlyMessage = getUserFriendlyMessage(err as Error);
      setError(friendlyMessage);
      return false;
    } finally {
      setLoading(false);
    }
  }, [user, removeProjectFromContext]);

  const createNewProject = useCallback(() => {
    clearModule();
    setCurrentProjectId(undefined);
    setCurrentVersionNumber(0);
  }, [clearModule, setCurrentProjectId, setCurrentVersionNumber]);

  return {
    loading,
    error,
    loadProjects,
    loadProject,
    saveProject,
    updateProject,
    deleteProject,
    createNewProject,
    clearError,
  };
}

export default useProjectManagement;
