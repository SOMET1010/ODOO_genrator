/*
  # Add Intelligent Versioning System

  1. Schema Enhancements
    - Add `change_type` column to track the type of change (major, minor, patch, custom)
    - Add `change_summary` column (jsonb) to store detailed analysis of changes
    - Add `impact_score` column to quantify the importance of changes (0-100)
    - Add `custom_files` column (jsonb) to preserve custom code state at each version
    - Add `is_automatic` column to distinguish auto-generated from manual versions
    - Add `tags` column (text array) for version labeling (stable, milestone, etc.)
    - Add `notes` column for user-added comments

  2. New Table
    - `version_comparisons` - Cache for frequently accessed version diffs

  3. Indexes
    - Add indexes for efficient version querying and filtering

  4. Functions
    - `get_latest_version_number` - Get the latest version number for a project
    - `cleanup_old_versions` - Automatically remove old versions (keep last 50)
*/

-- Add new columns to project_versions table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'project_versions' AND column_name = 'change_type'
  ) THEN
    ALTER TABLE project_versions ADD COLUMN change_type text DEFAULT 'patch' NOT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'project_versions' AND column_name = 'change_summary'
  ) THEN
    ALTER TABLE project_versions ADD COLUMN change_summary jsonb DEFAULT '{}'::jsonb NOT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'project_versions' AND column_name = 'impact_score'
  ) THEN
    ALTER TABLE project_versions ADD COLUMN impact_score integer DEFAULT 0 NOT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'project_versions' AND column_name = 'custom_files'
  ) THEN
    ALTER TABLE project_versions ADD COLUMN custom_files jsonb DEFAULT '{}'::jsonb NOT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'project_versions' AND column_name = 'is_automatic'
  ) THEN
    ALTER TABLE project_versions ADD COLUMN is_automatic boolean DEFAULT true NOT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'project_versions' AND column_name = 'tags'
  ) THEN
    ALTER TABLE project_versions ADD COLUMN tags text[] DEFAULT ARRAY[]::text[] NOT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'project_versions' AND column_name = 'notes'
  ) THEN
    ALTER TABLE project_versions ADD COLUMN notes text DEFAULT '' NOT NULL;
  END IF;
END $$;

-- Create indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_project_versions_change_type ON project_versions(change_type);
CREATE INDEX IF NOT EXISTS idx_project_versions_impact_score ON project_versions(impact_score DESC);
CREATE INDEX IF NOT EXISTS idx_project_versions_tags ON project_versions USING GIN(tags);

-- Function to get the latest version number for a project
CREATE OR REPLACE FUNCTION get_latest_version_number(p_project_id uuid)
RETURNS integer AS $$
DECLARE
  latest_version integer;
BEGIN
  SELECT COALESCE(MAX(version_number), 0)
  INTO latest_version
  FROM project_versions
  WHERE project_id = p_project_id;
  
  RETURN latest_version;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to cleanup old versions (keep last 50 per project)
CREATE OR REPLACE FUNCTION cleanup_old_versions()
RETURNS void AS $$
BEGIN
  DELETE FROM project_versions
  WHERE id IN (
    SELECT id
    FROM (
      SELECT id,
             ROW_NUMBER() OVER (PARTITION BY project_id ORDER BY created_at DESC) as rn
      FROM project_versions
    ) t
    WHERE t.rn > 50
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add constraint to ensure valid change_type values
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'project_versions_change_type_check'
  ) THEN
    ALTER TABLE project_versions
    ADD CONSTRAINT project_versions_change_type_check
    CHECK (change_type IN ('major', 'minor', 'patch', 'custom'));
  END IF;
END $$;

-- Add constraint to ensure impact_score is between 0 and 100
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'project_versions_impact_score_check'
  ) THEN
    ALTER TABLE project_versions
    ADD CONSTRAINT project_versions_impact_score_check
    CHECK (impact_score >= 0 AND impact_score <= 100);
  END IF;
END $$;