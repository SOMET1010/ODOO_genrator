export interface KnowledgeCategory {
  id: string;
  name: string;
  description: string;
  parent_id: string | null;
  icon: string;
  color: string;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface KnowledgeTag {
  id: string;
  name: string;
  color: string;
  created_at: string;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  category_id: string | null;
  author_id: string;
  status: 'draft' | 'published' | 'archived';
  is_featured: boolean;
  view_count: number;
  helpful_count: number;
  last_reviewed_at: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  category?: KnowledgeCategory;
  tags?: KnowledgeTag[];
  author?: {
    id: string;
    full_name: string;
    avatar_url: string;
  };
}

export interface ArticleTag {
  id: string;
  article_id: string;
  tag_id: string;
  created_at: string;
}

export interface ArticleVersion {
  id: string;
  article_id: string;
  version_number: number;
  title: string;
  content: string;
  change_description: string;
  created_by: string | null;
  created_at: string;
}

export interface ArticleView {
  id: string;
  article_id: string;
  user_id: string | null;
  viewed_at: string;
}

export interface ArticleComment {
  id: string;
  article_id: string;
  user_id: string;
  content: string;
  is_resolved: boolean;
  parent_id: string | null;
  created_at: string;
  updated_at: string;
  user?: {
    id: string;
    full_name: string;
    avatar_url: string;
  };
  replies?: ArticleComment[];
}

export interface ArticleAttachment {
  id: string;
  article_id: string;
  file_name: string;
  file_type: string;
  file_size: number;
  file_url: string;
  uploaded_by: string | null;
  created_at: string;
}

export interface SearchFilters {
  query: string;
  categoryId?: string;
  tags?: string[];
  status?: 'draft' | 'published' | 'archived';
  authorId?: string;
}

export interface ArticleStats {
  totalArticles: number;
  publishedArticles: number;
  draftArticles: number;
  totalViews: number;
  totalComments: number;
  featuredArticles: number;
}
