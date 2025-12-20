import { supabase } from '../lib/supabase';
import { OdooModuleSpec } from '../types/odoo';

export interface ImportedModule {
  id: string;
  user_id: string;
  name: string;
  technical_name: string;
  version: string;
  odoo_version: string;
  category: string;
  summary: string;
  description: string;
  author: string;
  website: string;
  license: string;
  spec: OdooModuleSpec;
  custom_files: Record<string, string>;
  import_warnings: string[];
  tags: string[];
  is_favorite: boolean;
  file_count: number;
  model_count: number;
  created_at: string;
  updated_at: string;
}

export interface ModuleStats {
  total_modules: number;
  favorite_modules: number;
  total_models: number;
  total_files: number;
  categories: Record<string, number>;
}

export async function saveImportedModule(
  spec: OdooModuleSpec,
  customFiles: Map<string, string>,
  warnings: string[] = []
): Promise<{ data: ImportedModule | null; error: Error | null }> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: new Error('User not authenticated') };
    }

    const customFilesObj: Record<string, string> = {};
    customFiles.forEach((content, path) => {
      customFilesObj[path] = content;
    });

    const moduleData = {
      user_id: user.id,
      name: spec.name,
      technical_name: spec.technicalName,
      version: spec.version,
      odoo_version: spec.odooVersion,
      category: spec.category,
      summary: spec.summary,
      description: spec.description,
      author: spec.author,
      website: spec.website,
      license: spec.license,
      spec: spec,
      custom_files: customFilesObj,
      import_warnings: warnings,
      file_count: Object.keys(customFilesObj).length,
      model_count: spec.models.length,
      tags: [spec.category],
      is_favorite: false,
    };

    const { data, error } = await supabase
      .from('imported_modules')
      .insert(moduleData)
      .select()
      .maybeSingle();

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: data as ImportedModule, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Unknown error')
    };
  }
}

export async function getAllUserModules(): Promise<{
  data: ImportedModule[] | null;
  error: Error | null
}> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: new Error('User not authenticated') };
    }

    const { data, error } = await supabase
      .from('imported_modules')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: data as ImportedModule[], error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Unknown error')
    };
  }
}

export async function getModuleById(
  moduleId: string
): Promise<{ data: ImportedModule | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('imported_modules')
      .select('*')
      .eq('id', moduleId)
      .maybeSingle();

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: data as ImportedModule, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Unknown error')
    };
  }
}

export async function updateModule(
  moduleId: string,
  updates: Partial<ImportedModule>
): Promise<{ data: ImportedModule | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('imported_modules')
      .update(updates)
      .eq('id', moduleId)
      .select()
      .maybeSingle();

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: data as ImportedModule, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Unknown error')
    };
  }
}

export async function deleteModule(
  moduleId: string
): Promise<{ error: Error | null }> {
  try {
    const { error } = await supabase
      .from('imported_modules')
      .delete()
      .eq('id', moduleId);

    if (error) {
      return { error: new Error(error.message) };
    }

    return { error: null };
  } catch (error) {
    return {
      error: error instanceof Error ? error : new Error('Unknown error')
    };
  }
}

export async function toggleFavorite(
  moduleId: string,
  isFavorite: boolean
): Promise<{ error: Error | null }> {
  try {
    const { error } = await supabase
      .from('imported_modules')
      .update({ is_favorite: isFavorite })
      .eq('id', moduleId);

    if (error) {
      return { error: new Error(error.message) };
    }

    return { error: null };
  } catch (error) {
    return {
      error: error instanceof Error ? error : new Error('Unknown error')
    };
  }
}

export async function updateModuleTags(
  moduleId: string,
  tags: string[]
): Promise<{ error: Error | null }> {
  try {
    const { error } = await supabase
      .from('imported_modules')
      .update({ tags })
      .eq('id', moduleId);

    if (error) {
      return { error: new Error(error.message) };
    }

    return { error: null };
  } catch (error) {
    return {
      error: error instanceof Error ? error : new Error('Unknown error')
    };
  }
}

export async function searchModules(
  query: string
): Promise<{ data: ImportedModule[] | null; error: Error | null }> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: new Error('User not authenticated') };
    }

    const { data, error } = await supabase
      .from('imported_modules')
      .select('*')
      .eq('user_id', user.id)
      .or(`name.ilike.%${query}%,technical_name.ilike.%${query}%,summary.ilike.%${query}%`)
      .order('created_at', { ascending: false });

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: data as ImportedModule[], error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Unknown error')
    };
  }
}

export async function getModulesByCategory(
  category: string
): Promise<{ data: ImportedModule[] | null; error: Error | null }> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: new Error('User not authenticated') };
    }

    const { data, error } = await supabase
      .from('imported_modules')
      .select('*')
      .eq('user_id', user.id)
      .eq('category', category)
      .order('created_at', { ascending: false });

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: data as ImportedModule[], error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Unknown error')
    };
  }
}

export async function getFavoriteModules(): Promise<{
  data: ImportedModule[] | null;
  error: Error | null
}> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: new Error('User not authenticated') };
    }

    const { data, error } = await supabase
      .from('imported_modules')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_favorite', true)
      .order('created_at', { ascending: false });

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: data as ImportedModule[], error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Unknown error')
    };
  }
}

export async function duplicateModule(
  moduleId: string,
  newName?: string
): Promise<{ data: ImportedModule | null; error: Error | null }> {
  try {
    const { data: original, error: fetchError } = await getModuleById(moduleId);

    if (fetchError || !original) {
      return { data: null, error: fetchError || new Error('Module not found') };
    }

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { data: null, error: new Error('User not authenticated') };
    }

    const duplicateData = {
      user_id: user.id,
      name: newName || `${original.name} (Copy)`,
      technical_name: `${original.technical_name}_copy_${Date.now()}`,
      version: original.version,
      odoo_version: original.odoo_version,
      category: original.category,
      summary: original.summary,
      description: original.description,
      author: original.author,
      website: original.website,
      license: original.license,
      spec: original.spec,
      custom_files: original.custom_files,
      import_warnings: original.import_warnings,
      file_count: original.file_count,
      model_count: original.model_count,
      tags: original.tags,
      is_favorite: false,
    };

    const { data, error } = await supabase
      .from('imported_modules')
      .insert(duplicateData)
      .select()
      .maybeSingle();

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: data as ImportedModule, error: null };
  } catch (error) {
    return {
      data: null,
      error: error instanceof Error ? error : new Error('Unknown error')
    };
  }
}
