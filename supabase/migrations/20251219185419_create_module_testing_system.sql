/*
  # Create Module Testing System

  1. New Tables
    - `module_test_sessions`
      - `id` (uuid, primary key) - Unique identifier for test session
      - `user_id` (uuid, foreign key) - User who ran the test
      - `project_id` (uuid, foreign key) - Project being tested
      - `module_name` (text) - Name of the module tested
      - `detected_version` (text) - Detected Odoo version
      - `version_confidence` (numeric) - Confidence level of version detection
      - `total_issues` (integer) - Total number of issues found
      - `critical_issues` (integer) - Number of critical issues
      - `auto_fixable_issues` (integer) - Number of auto-fixable issues
      - `test_duration` (integer) - Duration in milliseconds
      - `analysis_data` (jsonb) - Full analysis results
      - `created_at` (timestamptz) - When test was created
    
    - `module_test_issues`
      - `id` (uuid, primary key) - Unique identifier for issue
      - `session_id` (uuid, foreign key) - Reference to test session
      - `category` (text) - Issue category
      - `severity` (text) - Issue severity level
      - `message` (text) - Issue description
      - `file_path` (text) - File where issue was found
      - `line_number` (integer) - Line number in file
      - `column_number` (integer) - Column number in file
      - `code_snippet` (text) - Code snippet showing the issue
      - `suggestion` (text) - Suggestion for fixing
      - `auto_fix_available` (boolean) - Whether auto-fix is available
      - `auto_fix_data` (jsonb) - Auto-fix details
      - `created_at` (timestamptz) - When issue was detected

  2. Security
    - Enable RLS on both tables
    - Users can only access their own test sessions
    - Users can only access issues from their test sessions

  3. Performance
    - Index on user_id for fast user queries
    - Index on project_id for fast project queries
    - Index on session_id for fast issue lookups
    - Index on created_at for time-based queries
*/

CREATE TABLE IF NOT EXISTS module_test_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  module_name text NOT NULL,
  detected_version text NOT NULL,
  version_confidence numeric NOT NULL DEFAULT 0,
  total_issues integer NOT NULL DEFAULT 0,
  critical_issues integer NOT NULL DEFAULT 0,
  auto_fixable_issues integer NOT NULL DEFAULT 0,
  test_duration integer NOT NULL DEFAULT 0,
  analysis_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS module_test_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES module_test_sessions(id) ON DELETE CASCADE NOT NULL,
  category text NOT NULL,
  severity text NOT NULL,
  message text NOT NULL,
  file_path text NOT NULL,
  line_number integer,
  column_number integer,
  code_snippet text,
  suggestion text,
  auto_fix_available boolean NOT NULL DEFAULT false,
  auto_fix_data jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE module_test_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE module_test_issues ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own test sessions"
  ON module_test_sessions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own test sessions"
  ON module_test_sessions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own test sessions"
  ON module_test_sessions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own test sessions"
  ON module_test_sessions FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view issues from own sessions"
  ON module_test_issues FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM module_test_sessions
      WHERE module_test_sessions.id = module_test_issues.session_id
      AND module_test_sessions.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create issues for own sessions"
  ON module_test_issues FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM module_test_sessions
      WHERE module_test_sessions.id = module_test_issues.session_id
      AND module_test_sessions.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update issues from own sessions"
  ON module_test_issues FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM module_test_sessions
      WHERE module_test_sessions.id = module_test_issues.session_id
      AND module_test_sessions.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM module_test_sessions
      WHERE module_test_sessions.id = module_test_issues.session_id
      AND module_test_sessions.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete issues from own sessions"
  ON module_test_issues FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM module_test_sessions
      WHERE module_test_sessions.id = module_test_issues.session_id
      AND module_test_sessions.user_id = auth.uid()
    )
  );

CREATE INDEX IF NOT EXISTS idx_test_sessions_user_id ON module_test_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_test_sessions_project_id ON module_test_sessions(project_id);
CREATE INDEX IF NOT EXISTS idx_test_sessions_created_at ON module_test_sessions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_test_issues_session_id ON module_test_issues(session_id);
CREATE INDEX IF NOT EXISTS idx_test_issues_severity ON module_test_issues(severity);
CREATE INDEX IF NOT EXISTS idx_test_issues_category ON module_test_issues(category);
