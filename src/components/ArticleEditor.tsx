import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { KnowledgeArticle, KnowledgeCategory, KnowledgeTag } from '../types/knowledge';
import { generateSlug } from '../utils/knowledgeSearch';
import { articleTemplates, ArticleTemplate } from '../utils/articleTemplates';
import EditorHeader from './editor/EditorHeader';
import ErrorAlert from './editor/ErrorAlert';
import TitleSlugFields from './editor/TitleSlugFields';
import ContentEditor from './editor/ContentEditor';
import ExcerptField from './editor/ExcerptField';
import EditorSidebar from './editor/EditorSidebar';

interface ArticleEditorProps {
  article: KnowledgeArticle | null;
  onSave: () => void;
  onCancel: () => void;
}

export default function ArticleEditor({ article, onSave, onCancel }: ArticleEditorProps) {
  const { user } = useAuth();
  const [title, setTitle] = useState(article?.title || '');
  const [slug, setSlug] = useState(article?.slug || '');
  const [content, setContent] = useState(article?.content || '');
  const [excerpt, setExcerpt] = useState(article?.excerpt || '');
  const [categoryId, setCategoryId] = useState<string>(article?.category_id || '');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [status, setStatus] = useState<'draft' | 'published' | 'archived'>(article?.status || 'draft');
  const [isFeatured, setIsFeatured] = useState(article?.is_featured || false);
  const [categories, setCategories] = useState<KnowledgeCategory[]>([]);
  const [tags, setTags] = useState<KnowledgeTag[]>([]);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
    if (article) {
      loadArticleTags();
    }
  }, [article]);

  useEffect(() => {
    if (!article && title) {
      setSlug(generateSlug(title));
    }
  }, [title, article]);

  const loadData = async () => {
    const [categoriesData, tagsData] = await Promise.all([
      supabase.from('knowledge_categories').select('*').order('display_order'),
      supabase.from('knowledge_tags').select('*').order('name')
    ]);

    setCategories(categoriesData.data || []);
    setTags(tagsData.data || []);
  };

  const loadArticleTags = async () => {
    if (!article) return;

    const { data } = await supabase
      .from('article_tags')
      .select('tag_id')
      .eq('article_id', article.id);

    if (data) {
      setSelectedTags(data.map((at) => at.tag_id));
    }
  };

  const toggleTag = (tagId: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  const applyTemplate = (template: ArticleTemplate) => {
    setContent(template.content);
    setTitle(template.name);
    const category = categories.find((c) => c.name === template.category);
    if (category) setCategoryId(category.id);
    setShowTemplates(false);
  };

  const handleSave = async () => {
    if (!user) {
      setError('Vous devez être connecté pour enregistrer un article');
      return;
    }

    if (!title.trim()) {
      setError('Le titre est requis');
      return;
    }

    if (!content.trim()) {
      setError('Le contenu est requis');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const articleData = {
        title: title.trim(),
        slug: slug || generateSlug(title),
        content: content.trim(),
        excerpt: excerpt.trim() || content.substring(0, 200).trim(),
        category_id: categoryId || null,
        author_id: user.id,
        status,
        is_featured: isFeatured,
        published_at: status === 'published' && !article?.published_at ? new Date().toISOString() : article?.published_at,
        updated_at: new Date().toISOString()
      };

      let articleId = article?.id;

      if (article) {
        const { error: updateError } = await supabase
          .from('knowledge_articles')
          .update(articleData)
          .eq('id', article.id);

        if (updateError) throw updateError;

        const versionNumber = await getNextVersionNumber(article.id);
        await supabase.from('article_versions').insert({
          article_id: article.id,
          version_number: versionNumber,
          title: article.title,
          content: article.content,
          change_description: 'Article mis à jour',
          created_by: user.id
        });
      } else {
        const { data: newArticle, error: insertError } = await supabase
          .from('knowledge_articles')
          .insert(articleData)
          .select()
          .single();

        if (insertError) throw insertError;
        articleId = newArticle.id;

        await supabase.from('article_versions').insert({
          article_id: articleId,
          version_number: 1,
          title: title,
          content: content,
          change_description: 'Version initiale',
          created_by: user.id
        });
      }

      await supabase.from('article_tags').delete().eq('article_id', articleId);

      if (selectedTags.length > 0) {
        await supabase.from('article_tags').insert(
          selectedTags.map((tagId) => ({
            article_id: articleId,
            tag_id: tagId
          }))
        );
      }

      onSave();
    } catch (err: any) {
      setError(err.message || 'Erreur lors de l\'enregistrement');
      console.error('Error saving article:', err);
    } finally {
      setSaving(false);
    }
  };

  const getNextVersionNumber = async (articleId: string): Promise<number> => {
    const { data } = await supabase
      .from('article_versions')
      .select('version_number')
      .eq('article_id', articleId)
      .order('version_number', { ascending: false })
      .limit(1)
      .single();

    return (data?.version_number || 0) + 1;
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <EditorHeader
        isEditing={!!article}
        showPreview={showPreview}
        saving={saving}
        onTogglePreview={() => setShowPreview(!showPreview)}
        onCancel={onCancel}
        onSave={handleSave}
      />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <ErrorAlert message={error} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <TitleSlugFields
              title={title}
              slug={slug}
              onTitleChange={setTitle}
              onSlugChange={setSlug}
            />

            <ContentEditor
              content={content}
              showPreview={showPreview}
              showTemplates={showTemplates}
              templates={articleTemplates}
              onContentChange={setContent}
              onToggleTemplates={() => setShowTemplates(!showTemplates)}
              onSelectTemplate={applyTemplate}
            />

            <ExcerptField
              excerpt={excerpt}
              onExcerptChange={setExcerpt}
            />
          </div>

          <EditorSidebar
            article={article}
            status={status}
            categoryId={categoryId}
            categories={categories}
            tags={tags}
            selectedTags={selectedTags}
            isFeatured={isFeatured}
            onStatusChange={setStatus}
            onCategoryChange={setCategoryId}
            onToggleTag={toggleTag}
            onFeaturedChange={setIsFeatured}
          />
        </div>
      </div>
    </div>
  );
}
