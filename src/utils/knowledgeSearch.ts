import { supabase } from '../lib/supabase';
import { KnowledgeArticle, SearchFilters } from '../types/knowledge';

export async function searchArticles(filters: SearchFilters): Promise<KnowledgeArticle[]> {
  let query = supabase
    .from('knowledge_articles')
    .select(`
      *,
      category:knowledge_categories(*),
      author:user_profiles!knowledge_articles_author_id_fkey(id, full_name, avatar_url)
    `)
    .eq('status', 'published');

  if (filters.query) {
    query = query.or(`title.ilike.%${filters.query}%,content.ilike.%${filters.query}%,excerpt.ilike.%${filters.query}%`);
  }

  if (filters.categoryId) {
    query = query.eq('category_id', filters.categoryId);
  }

  if (filters.status) {
    query = query.eq('status', filters.status);
  }

  if (filters.authorId) {
    query = query.eq('author_id', filters.authorId);
  }

  query = query.order('created_at', { ascending: false });

  const { data, error } = await query;

  if (error) {
    console.error('Error searching articles:', error);
    return [];
  }

  if (filters.tags && filters.tags.length > 0) {
    const articlesWithTags = await Promise.all(
      (data || []).map(async (article) => {
        const { data: articleTags } = await supabase
          .from('article_tags')
          .select('tag_id, knowledge_tags(id, name, color)')
          .eq('article_id', article.id);

        const tags = articleTags?.map((at: any) => at.knowledge_tags).filter(Boolean) || [];
        const hasMatchingTag = tags.some((tag: any) =>
          filters.tags!.includes(tag.id)
        );

        return hasMatchingTag ? { ...article, tags } : null;
      })
    );

    return articlesWithTags.filter(Boolean) as KnowledgeArticle[];
  }

  return data || [];
}

export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function recordArticleView(articleId: string, userId: string | null): Promise<void> {
  await supabase
    .from('article_views')
    .insert({
      article_id: articleId,
      user_id: userId,
      viewed_at: new Date().toISOString()
    });
}

export async function markArticleHelpful(articleId: string): Promise<void> {
  const { data: article } = await supabase
    .from('knowledge_articles')
    .select('helpful_count')
    .eq('id', articleId)
    .single();

  if (article) {
    await supabase
      .from('knowledge_articles')
      .update({ helpful_count: article.helpful_count + 1 })
      .eq('id', articleId);
  }
}

export async function getRelatedArticles(
  articleId: string,
  categoryId: string | null,
  limit: number = 5
): Promise<KnowledgeArticle[]> {
  if (!categoryId) return [];

  const { data } = await supabase
    .from('knowledge_articles')
    .select(`
      *,
      category:knowledge_categories(*),
      author:user_profiles!knowledge_articles_author_id_fkey(id, full_name, avatar_url)
    `)
    .eq('category_id', categoryId)
    .eq('status', 'published')
    .neq('id', articleId)
    .order('view_count', { ascending: false })
    .limit(limit);

  return data || [];
}

export async function getPopularArticles(limit: number = 10): Promise<KnowledgeArticle[]> {
  const { data } = await supabase
    .from('knowledge_articles')
    .select(`
      *,
      category:knowledge_categories(*),
      author:user_profiles!knowledge_articles_author_id_fkey(id, full_name, avatar_url)
    `)
    .eq('status', 'published')
    .order('view_count', { ascending: false })
    .limit(limit);

  return data || [];
}

export async function getFeaturedArticles(): Promise<KnowledgeArticle[]> {
  const { data } = await supabase
    .from('knowledge_articles')
    .select(`
      *,
      category:knowledge_categories(*),
      author:user_profiles!knowledge_articles_author_id_fkey(id, full_name, avatar_url)
    `)
    .eq('status', 'published')
    .eq('is_featured', true)
    .order('published_at', { ascending: false });

  return data || [];
}
