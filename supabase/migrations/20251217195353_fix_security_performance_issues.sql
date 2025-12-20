/*
  # Fix Security and Performance Issues

  ## Changes Made

  1. **Foreign Key Indexing**
     - Add index on `design_templates.created_by` to improve foreign key query performance

  2. **RLS Policy Optimization**
     - Update all RLS policies to use `(select auth.uid())` instead of `auth.uid()`
     - This prevents re-evaluation of auth functions for each row, significantly improving query performance at scale
     - Affected tables: projects, project_versions, module_bundles, design_templates

  3. **Function Security**
     - Fix `update_updated_at_column` function to have immutable search_path
     - Prevents potential security issues from search_path manipulation

  ## Tables Affected
  - `projects` - 4 policies optimized
  - `project_versions` - 3 policies optimized
  - `module_bundles` - 4 policies optimized
  - `design_templates` - 4 policies optimized

  ## Performance Impact
  - Queries on tables with RLS will be significantly faster at scale
  - Foreign key lookups on design_templates will be more efficient
*/

-- ============================================================================
-- 1. Add Missing Index for Foreign Key
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_design_templates_created_by 
  ON design_templates(created_by);

-- ============================================================================
-- 2. Fix update_updated_at_column Function - Add Immutable Search Path
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql
SET search_path = pg_catalog, public;

-- ============================================================================
-- 3. Optimize RLS Policies - Projects Table
-- ============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own projects" ON projects;
DROP POLICY IF EXISTS "Users can insert own projects" ON projects;
DROP POLICY IF EXISTS "Users can update own projects" ON projects;
DROP POLICY IF EXISTS "Users can delete own projects" ON projects;

-- Recreate with optimized auth function calls
CREATE POLICY "Users can view own projects"
  ON projects FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert own projects"
  ON projects FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own projects"
  ON projects FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own projects"
  ON projects FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- ============================================================================
-- 4. Optimize RLS Policies - Project Versions Table
-- ============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view versions of own projects" ON project_versions;
DROP POLICY IF EXISTS "Users can insert versions for own projects" ON project_versions;
DROP POLICY IF EXISTS "Users can delete versions of own projects" ON project_versions;

-- Recreate with optimized auth function calls
CREATE POLICY "Users can view versions of own projects"
  ON project_versions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_versions.project_id
      AND projects.user_id = (select auth.uid())
    )
  );

CREATE POLICY "Users can insert versions for own projects"
  ON project_versions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_versions.project_id
      AND projects.user_id = (select auth.uid())
    )
  );

CREATE POLICY "Users can delete versions of own projects"
  ON project_versions FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_versions.project_id
      AND projects.user_id = (select auth.uid())
    )
  );

-- ============================================================================
-- 5. Optimize RLS Policies - Module Bundles Table
-- ============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own bundles" ON module_bundles;
DROP POLICY IF EXISTS "Users can create own bundles" ON module_bundles;
DROP POLICY IF EXISTS "Users can update own bundles" ON module_bundles;
DROP POLICY IF EXISTS "Users can delete own bundles" ON module_bundles;

-- Recreate with optimized auth function calls
CREATE POLICY "Users can view own bundles"
  ON module_bundles FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can create own bundles"
  ON module_bundles FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can update own bundles"
  ON module_bundles FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete own bundles"
  ON module_bundles FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- ============================================================================
-- 6. Optimize RLS Policies - Design Templates Table
-- ============================================================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view public templates" ON design_templates;
DROP POLICY IF EXISTS "Users can create own templates" ON design_templates;
DROP POLICY IF EXISTS "Users can update own templates" ON design_templates;
DROP POLICY IF EXISTS "Users can delete own templates" ON design_templates;

-- Recreate with optimized auth function calls
CREATE POLICY "Users can view public templates"
  ON design_templates FOR SELECT
  TO authenticated
  USING (is_public = true OR created_by = (select auth.uid()));

CREATE POLICY "Users can create own templates"
  ON design_templates FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = created_by);

CREATE POLICY "Users can update own templates"
  ON design_templates FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = created_by)
  WITH CHECK ((select auth.uid()) = created_by);

CREATE POLICY "Users can delete own templates"
  ON design_templates FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = created_by);
