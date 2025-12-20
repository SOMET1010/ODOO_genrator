/*
  # Create Specifications Documents Table

  1. New Tables
    - `specifications_docs`
      - `id` (uuid, primary key) - Unique identifier for each CDC document
      - `user_id` (uuid, foreign key) - Reference to auth.users
      - `project_name` (text) - Name of the Odoo project
      - `client_name` (text) - Client/organization name
      - `owner_direction` (text) - Owner direction
      - `version` (text) - Document version (e.g., "1.0", "1.1")
      - `status` (text) - Document status: 'draft', 'review', 'validated'
      - `data` (jsonb) - Complete CDC data as JSON
      - `created_at` (timestamptz) - Creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp

  2. Security
    - Enable RLS on `specifications_docs` table
    - Add policies for authenticated users to manage their own documents
    - Add policy for users to read validated documents from their organization

  3. Indexes
    - Index on user_id for faster queries
    - Index on status for filtering
    - Index on project_name for search
*/

CREATE TABLE IF NOT EXISTS specifications_docs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  project_name text NOT NULL,
  client_name text NOT NULL,
  owner_direction text DEFAULT '',
  version text DEFAULT '1.0',
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'validated')),
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_specifications_docs_user_id ON specifications_docs(user_id);
CREATE INDEX IF NOT EXISTS idx_specifications_docs_status ON specifications_docs(status);
CREATE INDEX IF NOT EXISTS idx_specifications_docs_project_name ON specifications_docs(project_name);
CREATE INDEX IF NOT EXISTS idx_specifications_docs_created_at ON specifications_docs(created_at DESC);

-- Enable Row Level Security
ALTER TABLE specifications_docs ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own specifications documents
CREATE POLICY "Users can view own specifications docs"
  ON specifications_docs
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own specifications documents
CREATE POLICY "Users can insert own specifications docs"
  ON specifications_docs
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own specifications documents
CREATE POLICY "Users can update own specifications docs"
  ON specifications_docs
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own specifications documents
CREATE POLICY "Users can delete own specifications docs"
  ON specifications_docs
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create a function to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_specifications_docs_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create a trigger to call the function
CREATE TRIGGER update_specifications_docs_updated_at_trigger
  BEFORE UPDATE ON specifications_docs
  FOR EACH ROW
  EXECUTE FUNCTION update_specifications_docs_updated_at();
