import { useState, useCallback } from 'react';
import { OdooModuleSpec } from '../types/odoo';
import { useProject } from '../contexts/ProjectContext';
import { useAuth } from '../contexts/AuthContext';
import { handleError, getUserFriendlyMessage } from '../utils/errors/errorHandler';
import { DatabaseError } from '../types/errors';
import { supabaseSelect, supabaseInsert } from '../utils/network/supabaseWithRetry';

export interface ProjectVersion {
  id: string;
  project_id: string;
  version_number: number;
  spec: OdooModuleSpec;
  custom_files?: Record<string, string>;
  change_description?: string;
  created_at: string;
  created_by: string;
}

interface UseVersioningResult {
  loading: boolean;
  error: string | null;
  versions: ProjectVersion[];
  loadVersions: (projectId: string) => Promise<void>;
  createVersion: (projectId: string, spec: OdooModuleSpec, customFiles?: Map<string, string>, description?: string) => Promise<boolean>;
  loadVersion: (versionId: string) => Promise<ProjectVersion | null>;
  compareVersions: (v1Id: string, v2Id: string) => Promise<{ v1: ProjectVersion; v2: ProjectVersion } | null>;
  clearError: () => void;
}

export function useVersioning(): UseVersioningResult {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [versions, setVersions] = useState<ProjectVersion[]>([]);
  const { user } = useAuth();
  const { setCurrentVersionNumber } = useProject();

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const loadVersions = useCallback(async (projectId: string) => {
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      const { data, error: selectError } = await supabaseSelect<ProjectVersion[]>('project_versions', {
        select: '*',
        filter: { project_id: projectId },
        order: { column: 'version_number', ascending: false },
      });

      if (selectError) {
        throw new DatabaseError('Failed to load versions', 'read', selectError as any);
      }

      setVersions(data as ProjectVersion[] || []);
    } catch (err) {
      await handleError(err as Error, {
        context: {
          operation: 'load_versions',
          userId: user.id,
          projectId,
        },
      });

      const friendlyMessage = getUserFriendlyMessage(err as Error);
      setError(friendlyMessage);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const createVersion = useCallback(async (
    projectId: string,
    spec: OdooModuleSpec,
    customFiles?: Map<string, string>,
    description?: string
  ): Promise<boolean> => {
    if (!user) {
      setError('You must be logged in to create versions');
      return false;
    }

    setLoading(true);
    setError(null);

    try {
      const { data: existingVersions } = await supabaseSelect<ProjectVersion[]>('project_versions', {
        select: 'version_number',
        filter: { project_id: projectId },
        order: { column: 'version_number', ascending: false },
        limit: 1,
      });

      const nextVersionNumber = existingVersions && existingVersions.length > 0
        ? (existingVersions[0] as any).version_number + 1
        : 1;

      const customFilesObj = customFiles ? Object.fromEntries(customFiles) : undefined;

      const { error: insertError } = await supabaseInsert('project_versions', {
        project_id: projectId,
        version_number: nextVersionNumber,
        spec,
        custom_files: customFilesObj,
        change_description: description,
        created_by: user.id,
      });

      if (insertError) {
        throw new DatabaseError('Failed to create version', 'write', insertError as any);
      }

      setCurrentVersionNumber(nextVersionNumber);
      await loadVersions(projectId);

      return true;
    } catch (err) {
      await handleError(err as Error, {
        context: {
          operation: 'create_version',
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
  }, [user, setCurrentVersionNumber, loadVersions]);

  const loadVersion = useCallback(async (versionId: string): Promise<ProjectVersion | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const { data, error: selectError } = await supabaseSelect<ProjectVersion>('project_versions', {
        select: '*',
        filter: { id: versionId },
        maybeSingle: true,
      });

      if (selectError) {
        throw new DatabaseError('Failed to load version', 'read', selectError as any);
      }

      return data as ProjectVersion || null;
    } catch (err) {
      await handleError(err as Error, {
        context: {
          operation: 'load_version',
          userId: user.id,
          additionalData: { versionId },
        },
      });

      const friendlyMessage = getUserFriendlyMessage(err as Error);
      setError(friendlyMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const compareVersions = useCallback(async (
    v1Id: string,
    v2Id: string
  ): Promise<{ v1: ProjectVersion; v2: ProjectVersion } | null> => {
    if (!user) return null;

    setLoading(true);
    setError(null);

    try {
      const [v1, v2] = await Promise.all([
        loadVersion(v1Id),
        loadVersion(v2Id),
      ]);

      if (!v1 || !v2) {
        throw new DatabaseError('One or both versions not found', 'read');
      }

      return { v1, v2 };
    } catch (err) {
      await handleError(err as Error, {
        context: {
          operation: 'compare_versions',
          userId: user.id,
          additionalData: { v1Id, v2Id },
        },
      });

      const friendlyMessage = getUserFriendlyMessage(err as Error);
      setError(friendlyMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, [user, loadVersion]);

  return {
    loading,
    error,
    versions,
    loadVersions,
    createVersion,
    loadVersion,
    compareVersions,
    clearError,
  };
}

export default useVersioning;
