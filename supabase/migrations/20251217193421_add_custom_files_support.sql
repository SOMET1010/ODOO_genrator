/*
  # Add Custom Files Support for Module Editing

  1. Schema Changes
    - Add `custom_files` column to `projects` table to store preserved files
    - Add `is_imported` column to track if project was imported from existing module
    - Add `original_zip_url` column to optionally store reference to original module
    - Add `last_edit_mode` column to track if last operation was an edit or create

  2. Update existing data
    - Set default values for new columns

  3. Notes
    - `custom_files` is a JSONB object where keys are file paths and values are file contents
    - This enables intelligent merging when regenerating modules
*/

-- Add custom files support to projects table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'custom_files'
  ) THEN
    ALTER TABLE projects ADD COLUMN custom_files jsonb DEFAULT '{}'::jsonb;
  END IF;
END $$;

-- Add is_imported flag
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'is_imported'
  ) THEN
    ALTER TABLE projects ADD COLUMN is_imported boolean DEFAULT false NOT NULL;
  END IF;
END $$;

-- Add original_zip_url for reference
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'original_zip_url'
  ) THEN
    ALTER TABLE projects ADD COLUMN original_zip_url text;
  END IF;
END $$;

-- Add last_edit_mode to track operation type
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'last_edit_mode'
  ) THEN
    ALTER TABLE projects ADD COLUMN last_edit_mode text DEFAULT 'create' NOT NULL;
  END IF;
END $$;

-- Add custom_files to project_versions for historical tracking
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'project_versions' AND column_name = 'custom_files'
  ) THEN
    ALTER TABLE project_versions ADD COLUMN custom_files jsonb DEFAULT '{}'::jsonb;
  END IF;
END $$;

-- Create index for faster queries on imported projects
CREATE INDEX IF NOT EXISTS idx_projects_is_imported ON projects(is_imported);

-- Create index for custom files JSONB queries
CREATE INDEX IF NOT EXISTS idx_projects_custom_files ON projects USING gin(custom_files);
CREATE INDEX IF NOT EXISTS idx_project_versions_custom_files ON project_versions USING gin(custom_files);
