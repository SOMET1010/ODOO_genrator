/*
  # Create Error Logs Table

  1. New Tables
    - `error_logs`
      - `id` (text, primary key) - Unique identifier for the error log
      - `error_name` (text) - Name of the error class
      - `error_message` (text) - Error message
      - `error_stack` (text, nullable) - Stack trace
      - `user_id` (uuid, nullable) - User who encountered the error
      - `project_id` (text, nullable) - Associated project ID
      - `operation` (text, nullable) - Operation being performed
      - `context_data` (jsonb, nullable) - Additional context data
      - `user_agent` (text, nullable) - Browser user agent
      - `timestamp` (timestamptz) - When the error occurred
      - `created_at` (timestamptz) - When the log was created

  2. Security
    - Enable RLS on `error_logs` table
    - Add policy for authenticated users to insert their own errors
    - Add policy for admins to read all error logs
    - Add policy for users to read their own error logs

  3. Indexes
    - Index on user_id for faster user error lookups
    - Index on timestamp for time-based queries
    - Index on error_name for error type filtering
*/

CREATE TABLE IF NOT EXISTS error_logs (
  id text PRIMARY KEY,
  error_name text NOT NULL,
  error_message text NOT NULL,
  error_stack text,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  project_id text,
  operation text,
  context_data jsonb,
  user_agent text,
  timestamp timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE error_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert their own error logs"
  ON error_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Admins can read all error logs"
  ON error_logs
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      JOIN roles ON user_roles.role_id = roles.id
      WHERE user_roles.user_id = auth.uid()
      AND roles.name = 'admin'
    )
  );

CREATE POLICY "Users can read their own error logs"
  ON error_logs
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_error_logs_user_id ON error_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_error_logs_timestamp ON error_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_error_logs_error_name ON error_logs(error_name);
CREATE INDEX IF NOT EXISTS idx_error_logs_project_id ON error_logs(project_id);