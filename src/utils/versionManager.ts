import { supabase } from '../lib/supabase';
import { OdooModuleSpec } from '../types/odoo';
import { compareSpecs, VersionDiff } from './versionDiff';

export interface ProjectVersion {
  id: string;
  project_id: string;
  spec: OdooModuleSpec;
  version_number: number;
  change_description: string | null;
  change_type: 'major' | 'minor' | 'patch' | 'custom';
  change_summary: VersionDiff['summary'];
  impact_score: number;
  custom_files: Record<string, string>;
  is_automatic: boolean;
  tags: string[];
  notes: string;
  created_at: string;
}

export async function createVersion(
  projectId: string,
  newSpec: OdooModuleSpec,
  customFiles: Record<string, string> = {},
  isAutomatic: boolean = true,
  manualDescription?: string
): Promise<ProjectVersion | null> {
  try {
    const latestVersion = await getLatestVersion(projectId);
    const oldSpec = latestVersion?.spec || null;

    const diff = compareSpecs(oldSpec, newSpec);

    if (isAutomatic && diff.impactScore === 0 && latestVersion) {
      return null;
    }

    const { data: versionNumberData } = await supabase.rpc('get_latest_version_number', {
      p_project_id: projectId,
    });

    const newVersionNumber = (versionNumberData || 0) + 1;

    const { data, error } = await supabase
      .from('project_versions')
      .insert({
        project_id: projectId,
        spec: newSpec,
        version_number: newVersionNumber,
        change_description: manualDescription || diff.description,
        change_type: diff.changeType,
        change_summary: diff.summary,
        impact_score: diff.impactScore,
        custom_files: customFiles,
        is_automatic: isAutomatic,
        tags: [],
        notes: '',
      })
      .select()
      .single();

    if (error) throw error;

    await cleanupOldVersions(projectId);

    return data as ProjectVersion;
  } catch (error) {
    console.error('Error creating version:', error);
    return null;
  }
}

export async function getVersionHistory(projectId: string): Promise<ProjectVersion[]> {
  try {
    const { data, error } = await supabase
      .from('project_versions')
      .select('*')
      .eq('project_id', projectId)
      .order('version_number', { ascending: false });

    if (error) throw error;

    return (data || []) as ProjectVersion[];
  } catch (error) {
    console.error('Error fetching version history:', error);
    return [];
  }
}

export async function getLatestVersion(projectId: string): Promise<ProjectVersion | null> {
  try {
    const { data, error } = await supabase
      .from('project_versions')
      .select('*')
      .eq('project_id', projectId)
      .order('version_number', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw error;

    return data as ProjectVersion | null;
  } catch (error) {
    console.error('Error fetching latest version:', error);
    return null;
  }
}

export async function getVersionById(versionId: string): Promise<ProjectVersion | null> {
  try {
    const { data, error } = await supabase
      .from('project_versions')
      .select('*')
      .eq('id', versionId)
      .maybeSingle();

    if (error) throw error;

    return data as ProjectVersion | null;
  } catch (error) {
    console.error('Error fetching version:', error);
    return null;
  }
}

export async function compareVersions(versionId1: string, versionId2: string): Promise<VersionDiff | null> {
  try {
    const [version1, version2] = await Promise.all([
      getVersionById(versionId1),
      getVersionById(versionId2),
    ]);

    if (!version1 || !version2) {
      throw new Error('One or both versions not found');
    }

    return compareSpecs(version1.spec, version2.spec);
  } catch (error) {
    console.error('Error comparing versions:', error);
    return null;
  }
}

export async function addVersionTag(versionId: string, tag: string): Promise<boolean> {
  try {
    const version = await getVersionById(versionId);
    if (!version) return false;

    const tags = [...new Set([...version.tags, tag])];

    const { error } = await supabase
      .from('project_versions')
      .update({ tags })
      .eq('id', versionId);

    if (error) throw error;

    return true;
  } catch (error) {
    console.error('Error adding version tag:', error);
    return false;
  }
}

export async function removeVersionTag(versionId: string, tag: string): Promise<boolean> {
  try {
    const version = await getVersionById(versionId);
    if (!version) return false;

    const tags = version.tags.filter(t => t !== tag);

    const { error } = await supabase
      .from('project_versions')
      .update({ tags })
      .eq('id', versionId);

    if (error) throw error;

    return true;
  } catch (error) {
    console.error('Error removing version tag:', error);
    return false;
  }
}

export async function updateVersionNotes(versionId: string, notes: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('project_versions')
      .update({ notes })
      .eq('id', versionId);

    if (error) throw error;

    return true;
  } catch (error) {
    console.error('Error updating version notes:', error);
    return false;
  }
}

export async function restoreVersion(projectId: string, versionId: string): Promise<boolean> {
  try {
    const version = await getVersionById(versionId);
    if (!version) return false;

    await createVersion(
      projectId,
      version.spec,
      version.custom_files,
      false,
      `Restored from version ${version.version_number}`
    );

    const { error } = await supabase
      .from('projects')
      .update({
        spec: version.spec,
        custom_files: version.custom_files,
        updated_at: new Date().toISOString(),
      })
      .eq('id', projectId);

    if (error) throw error;

    return true;
  } catch (error) {
    console.error('Error restoring version:', error);
    return false;
  }
}

async function cleanupOldVersions(projectId: string): Promise<void> {
  try {
    const versions = await getVersionHistory(projectId);

    if (versions.length > 50) {
      const versionsToDelete = versions.slice(50);
      const idsToDelete = versionsToDelete.map(v => v.id);

      await supabase
        .from('project_versions')
        .delete()
        .in('id', idsToDelete);
    }
  } catch (error) {
    console.error('Error cleaning up old versions:', error);
  }
}

export function getVersionBadgeColor(changeType: string): string {
  switch (changeType) {
    case 'major':
      return 'bg-red-100 text-red-800';
    case 'minor':
      return 'bg-blue-100 text-blue-800';
    case 'patch':
      return 'bg-green-100 text-green-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

export function getImpactScoreColor(score: number): string {
  if (score >= 70) return 'text-red-600';
  if (score >= 40) return 'text-orange-600';
  if (score >= 20) return 'text-yellow-600';
  return 'text-green-600';
}

export function formatVersionNumber(version: number): string {
  return `v${version}`;
}

export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 30) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

  return date.toLocaleDateString();
}
