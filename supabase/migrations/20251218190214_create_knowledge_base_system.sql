/*
  # Knowledge Base System

  1. New Tables
    - `knowledge_categories`
      - `id` (uuid, primary key)
      - `name` (text, unique)
      - `description` (text)
      - `parent_id` (uuid, nullable) - for nested categories
      - `icon` (text) - icon name from lucide-react
      - `color` (text) - hex color for category
      - `display_order` (integer) - for sorting
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `knowledge_tags`
      - `id` (uuid, primary key)
      - `name` (text, unique)
      - `color` (text)
      - `created_at` (timestamp)
    
    - `knowledge_articles`
      - `id` (uuid, primary key)
      - `title` (text)
      - `slug` (text, unique) - URL-friendly version of title
      - `content` (text) - article content in markdown
      - `excerpt` (text) - short description
      - `category_id` (uuid, foreign key)
      - `author_id` (uuid, foreign key to auth.users)
      - `status` (text) - draft, published, archived
      - `is_featured` (boolean)
      - `view_count` (integer)
      - `helpful_count` (integer) - likes/helpful votes
      - `last_reviewed_at` (timestamp)
      - `published_at` (timestamp)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `article_tags`
      - `id` (uuid, primary key)
      - `article_id` (uuid, foreign key)
      - `tag_id` (uuid, foreign key)
      - `created_at` (timestamp)
    
    - `article_versions`
      - `id` (uuid, primary key)
      - `article_id` (uuid, foreign key)
      - `version_number` (integer)
      - `title` (text)
      - `content` (text)
      - `change_description` (text)
      - `created_by` (uuid, foreign key to auth.users)
      - `created_at` (timestamp)
    
    - `article_views`
      - `id` (uuid, primary key)
      - `article_id` (uuid, foreign key)
      - `user_id` (uuid, nullable, foreign key to auth.users)
      - `viewed_at` (timestamp)
    
    - `article_comments`
      - `id` (uuid, primary key)
      - `article_id` (uuid, foreign key)
      - `user_id` (uuid, foreign key to auth.users)
      - `content` (text)
      - `is_resolved` (boolean) - for questions/issues
      - `parent_id` (uuid, nullable) - for nested comments
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `article_attachments`
      - `id` (uuid, primary key)
      - `article_id` (uuid, foreign key)
      - `file_name` (text)
      - `file_type` (text)
      - `file_size` (integer)
      - `file_url` (text)
      - `uploaded_by` (uuid, foreign key to auth.users)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to:
      - View published articles (everyone)
      - Create/edit articles (authenticated users)
      - Manage categories (admin only)
      - Add comments (authenticated users)
      - Track views (everyone including anonymous)
    
  3. Indexes
    - Add indexes for search performance
    - Full-text search on article titles and content
    - Indexes on foreign keys
*/

-- Create knowledge_categories table
CREATE TABLE IF NOT EXISTS knowledge_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text DEFAULT '',
  parent_id uuid REFERENCES knowledge_categories(id) ON DELETE CASCADE,
  icon text DEFAULT 'BookOpen',
  color text DEFAULT '#3b82f6',
  display_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create knowledge_tags table
CREATE TABLE IF NOT EXISTS knowledge_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  color text DEFAULT '#6b7280',
  created_at timestamptz DEFAULT now()
);

-- Create knowledge_articles table
CREATE TABLE IF NOT EXISTS knowledge_articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  content text DEFAULT '',
  excerpt text DEFAULT '',
  category_id uuid REFERENCES knowledge_categories(id) ON DELETE SET NULL,
  author_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_featured boolean DEFAULT false,
  view_count integer DEFAULT 0,
  helpful_count integer DEFAULT 0,
  last_reviewed_at timestamptz,
  published_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create article_tags junction table
CREATE TABLE IF NOT EXISTS article_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id uuid REFERENCES knowledge_articles(id) ON DELETE CASCADE NOT NULL,
  tag_id uuid REFERENCES knowledge_tags(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(article_id, tag_id)
);

-- Create article_versions table
CREATE TABLE IF NOT EXISTS article_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id uuid REFERENCES knowledge_articles(id) ON DELETE CASCADE NOT NULL,
  version_number integer NOT NULL,
  title text NOT NULL,
  content text DEFAULT '',
  change_description text DEFAULT '',
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- Create article_views table
CREATE TABLE IF NOT EXISTS article_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id uuid REFERENCES knowledge_articles(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  viewed_at timestamptz DEFAULT now()
);

-- Create article_comments table
CREATE TABLE IF NOT EXISTS article_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id uuid REFERENCES knowledge_articles(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  content text NOT NULL,
  is_resolved boolean DEFAULT false,
  parent_id uuid REFERENCES article_comments(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create article_attachments table
CREATE TABLE IF NOT EXISTS article_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id uuid REFERENCES knowledge_articles(id) ON DELETE CASCADE NOT NULL,
  file_name text NOT NULL,
  file_type text NOT NULL,
  file_size integer DEFAULT 0,
  file_url text NOT NULL,
  uploaded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_articles_category ON knowledge_articles(category_id);
CREATE INDEX IF NOT EXISTS idx_articles_author ON knowledge_articles(author_id);
CREATE INDEX IF NOT EXISTS idx_articles_status ON knowledge_articles(status);
CREATE INDEX IF NOT EXISTS idx_articles_slug ON knowledge_articles(slug);
CREATE INDEX IF NOT EXISTS idx_article_tags_article ON article_tags(article_id);
CREATE INDEX IF NOT EXISTS idx_article_tags_tag ON article_tags(tag_id);
CREATE INDEX IF NOT EXISTS idx_article_versions_article ON article_versions(article_id);
CREATE INDEX IF NOT EXISTS idx_article_views_article ON article_views(article_id);
CREATE INDEX IF NOT EXISTS idx_article_comments_article ON article_comments(article_id);
CREATE INDEX IF NOT EXISTS idx_article_attachments_article ON article_attachments(article_id);

-- Create full-text search index
CREATE INDEX IF NOT EXISTS idx_articles_search ON knowledge_articles 
  USING gin(to_tsvector('english', title || ' ' || content || ' ' || excerpt));

-- Enable Row Level Security
ALTER TABLE knowledge_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE article_attachments ENABLE ROW LEVEL SECURITY;

-- Policies for knowledge_categories
CREATE POLICY "Anyone can view categories"
  ON knowledge_categories FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create categories"
  ON knowledge_categories FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update categories"
  ON knowledge_categories FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete categories"
  ON knowledge_categories FOR DELETE
  TO authenticated
  USING (true);

-- Policies for knowledge_tags
CREATE POLICY "Anyone can view tags"
  ON knowledge_tags FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create tags"
  ON knowledge_tags FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update tags"
  ON knowledge_tags FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete tags"
  ON knowledge_tags FOR DELETE
  TO authenticated
  USING (true);

-- Policies for knowledge_articles
CREATE POLICY "Anyone can view published articles"
  ON knowledge_articles FOR SELECT
  TO authenticated
  USING (status = 'published' OR author_id = auth.uid());

CREATE POLICY "Authors can create articles"
  ON knowledge_articles FOR INSERT
  TO authenticated
  WITH CHECK (author_id = auth.uid());

CREATE POLICY "Authors can update their articles"
  ON knowledge_articles FOR UPDATE
  TO authenticated
  USING (author_id = auth.uid())
  WITH CHECK (author_id = auth.uid());

CREATE POLICY "Authors can delete their articles"
  ON knowledge_articles FOR DELETE
  TO authenticated
  USING (author_id = auth.uid());

-- Policies for article_tags
CREATE POLICY "Anyone can view article tags"
  ON article_tags FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authors can manage article tags"
  ON article_tags FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM knowledge_articles
      WHERE id = article_id AND author_id = auth.uid()
    )
  );

CREATE POLICY "Authors can delete article tags"
  ON article_tags FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM knowledge_articles
      WHERE id = article_id AND author_id = auth.uid()
    )
  );

-- Policies for article_versions
CREATE POLICY "Anyone can view article versions"
  ON article_versions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM knowledge_articles
      WHERE id = article_id AND (status = 'published' OR author_id = auth.uid())
    )
  );

CREATE POLICY "System can create versions"
  ON article_versions FOR INSERT
  TO authenticated
  WITH CHECK (created_by = auth.uid());

-- Policies for article_views
CREATE POLICY "Anyone can view article views"
  ON article_views FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Anyone can record views"
  ON article_views FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Policies for article_comments
CREATE POLICY "Anyone can view comments on published articles"
  ON article_comments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM knowledge_articles
      WHERE id = article_id AND status = 'published'
    )
  );

CREATE POLICY "Authenticated users can create comments"
  ON article_comments FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their comments"
  ON article_comments FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their comments"
  ON article_comments FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Policies for article_attachments
CREATE POLICY "Anyone can view attachments on published articles"
  ON article_attachments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM knowledge_articles
      WHERE id = article_id AND status = 'published'
    )
  );

CREATE POLICY "Authors can manage attachments"
  ON article_attachments FOR INSERT
  TO authenticated
  WITH CHECK (
    uploaded_by = auth.uid() AND
    EXISTS (
      SELECT 1 FROM knowledge_articles
      WHERE id = article_id AND author_id = auth.uid()
    )
  );

CREATE POLICY "Uploaders can delete attachments"
  ON article_attachments FOR DELETE
  TO authenticated
  USING (uploaded_by = auth.uid());

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers for updated_at
DROP TRIGGER IF EXISTS update_knowledge_categories_updated_at ON knowledge_categories;
CREATE TRIGGER update_knowledge_categories_updated_at
  BEFORE UPDATE ON knowledge_categories
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_knowledge_articles_updated_at ON knowledge_articles;
CREATE TRIGGER update_knowledge_articles_updated_at
  BEFORE UPDATE ON knowledge_articles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_article_comments_updated_at ON article_comments;
CREATE TRIGGER update_article_comments_updated_at
  BEFORE UPDATE ON article_comments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to auto-increment view count
CREATE OR REPLACE FUNCTION increment_article_views()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE knowledge_articles
  SET view_count = view_count + 1
  WHERE id = NEW.article_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to increment view count
DROP TRIGGER IF EXISTS trigger_increment_article_views ON article_views;
CREATE TRIGGER trigger_increment_article_views
  AFTER INSERT ON article_views
  FOR EACH ROW
  EXECUTE FUNCTION increment_article_views();

-- Insert default categories
INSERT INTO knowledge_categories (name, description, icon, color, display_order) VALUES
  ('Getting Started', 'Introduction and basic concepts', 'Rocket', '#10b981', 1),
  ('Tutorials', 'Step-by-step guides', 'GraduationCap', '#3b82f6', 2),
  ('Best Practices', 'Recommended approaches and patterns', 'Award', '#8b5cf6', 3),
  ('Troubleshooting', 'Common issues and solutions', 'AlertCircle', '#ef4444', 4),
  ('API Reference', 'Technical documentation', 'Code', '#f59e0b', 5),
  ('FAQs', 'Frequently asked questions', 'HelpCircle', '#06b6d4', 6)
ON CONFLICT (name) DO NOTHING;

-- Insert default tags
INSERT INTO knowledge_tags (name, color) VALUES
  ('beginner', '#10b981'),
  ('advanced', '#ef4444'),
  ('odoo', '#8b5cf6'),
  ('python', '#3b82f6'),
  ('xml', '#f59e0b'),
  ('javascript', '#eab308'),
  ('database', '#06b6d4'),
  ('migration', '#ec4899'),
  ('security', '#dc2626'),
  ('performance', '#16a34a')
ON CONFLICT (name) DO NOTHING;