/*
  # Create Imported Modules Library System

  ## Overview
  This migration creates a comprehensive system for storing and managing imported Odoo modules,
  enabling users to build a personal library of modules they can visualize, edit, and export.

  ## New Tables

  ### `imported_modules`
  Central table for storing imported Odoo modules with complete metadata and specifications.
  
  Columns:
  - `id` (uuid, primary key): Unique identifier for each imported module
  - `user_id` (uuid, foreign key): Owner of the module, references auth.users
  - `name` (text): Display name of the module
  - `technical_name` (text): Technical identifier (e.g., sale_management)
  - `version` (text): Module version (e.g., 1.0.0)
  - `odoo_version` (text): Target Odoo version (17.0, 18.0, 19.0)
  - `category` (text): Module category (Sales, Inventory, etc.)
  - `summary` (text): Short description
  - `description` (text): Full description
  - `author` (text): Module author
  - `website` (text): Author/module website
  - `license` (text): License type (LGPL-3, etc.)
  - `spec` (jsonb): Complete module specification (models, views, menus, etc.)
  - `custom_files` (jsonb): Map of custom files preserved from original module
  - `import_warnings` (jsonb): Array of warnings from import process
  - `tags` (text[]): User-defined tags for organization
  - `is_favorite` (boolean): User favorite flag
  - `file_count` (integer): Number of files in the module
  - `model_count` (integer): Number of models defined
  - `created_at` (timestamptz): Import timestamp
  - `updated_at` (timestamptz): Last modification timestamp

  ## Security
  - RLS enabled on all tables
  - Users can only access their own modules
  - Separate policies for select, insert, update, delete operations

  ## Indexes
  - Index on user_id for fast user module lookups
  - Index on technical_name for unique module identification
  - GIN index on tags for fast tag-based filtering
  - GIN index on spec for JSON queries
*/

-- Create imported_modules table
CREATE TABLE IF NOT EXISTS imported_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  technical_name text NOT NULL,
  version text NOT NULL DEFAULT '1.0.0',
  odoo_version text NOT NULL DEFAULT '19.0',
  category text NOT NULL DEFAULT 'Uncategorized',
  summary text DEFAULT '',
  description text DEFAULT '',
  author text DEFAULT '',
  website text DEFAULT '',
  license text DEFAULT 'LGPL-3',
  spec jsonb NOT NULL DEFAULT '{}',
  custom_files jsonb DEFAULT '{}',
  import_warnings jsonb DEFAULT '[]',
  tags text[] DEFAULT '{}',
  is_favorite boolean DEFAULT false,
  file_count integer DEFAULT 0,
  model_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_imported_modules_user_id 
  ON imported_modules(user_id);

CREATE INDEX IF NOT EXISTS idx_imported_modules_technical_name 
  ON imported_modules(technical_name);

CREATE INDEX IF NOT EXISTS idx_imported_modules_tags 
  ON imported_modules USING GIN(tags);

CREATE INDEX IF NOT EXISTS idx_imported_modules_spec 
  ON imported_modules USING GIN(spec);

CREATE INDEX IF NOT EXISTS idx_imported_modules_created_at 
  ON imported_modules(created_at DESC);

-- Enable Row Level Security
ALTER TABLE imported_modules ENABLE ROW LEVEL SECURITY;

-- RLS Policies for imported_modules

-- Users can view their own modules
CREATE POLICY "Users can view own imported modules"
  ON imported_modules
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Users can insert their own modules
CREATE POLICY "Users can insert own imported modules"
  ON imported_modules
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own modules
CREATE POLICY "Users can update own imported modules"
  ON imported_modules
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own modules
CREATE POLICY "Users can delete own imported modules"
  ON imported_modules
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_imported_modules_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic timestamp updates
DROP TRIGGER IF EXISTS trigger_update_imported_modules_updated_at ON imported_modules;
CREATE TRIGGER trigger_update_imported_modules_updated_at
  BEFORE UPDATE ON imported_modules
  FOR EACH ROW
  EXECUTE FUNCTION update_imported_modules_updated_at();

-- Create helper function to get module statistics
CREATE OR REPLACE FUNCTION get_user_module_stats(target_user_id uuid)
RETURNS TABLE (
  total_modules bigint,
  favorite_modules bigint,
  total_models bigint,
  total_files bigint,
  categories jsonb
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*)::bigint as total_modules,
    COUNT(*) FILTER (WHERE is_favorite = true)::bigint as favorite_modules,
    COALESCE(SUM(model_count), 0)::bigint as total_models,
    COALESCE(SUM(file_count), 0)::bigint as total_files,
    jsonb_object_agg(category, cnt) as categories
  FROM (
    SELECT 
      category,
      COUNT(*) as cnt,
      is_favorite,
      model_count,
      file_count
    FROM imported_modules
    WHERE user_id = target_user_id
    GROUP BY category, is_favorite, model_count, file_count
  ) sub
  WHERE user_id = target_user_id OR target_user_id IS NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
