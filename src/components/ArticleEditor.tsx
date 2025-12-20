import React, { useState, useEffect } from 'react';
import { Save, X, Eye, FileText, Tag, Star, Calendar, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { KnowledgeArticle, KnowledgeCategory, KnowledgeTag } from '../types/knowledge';
import { generateSlug } from '../utils/knowledgeSearch';
import { articleTemplates, ArticleTemplate } from '../utils/articleTemplates';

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
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-slate-900">
              {article ? 'Modifier l\'article' : 'Nouvel article'}
            </h1>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <Eye className="w-4 h-4" />
                {showPreview ? 'Éditeur' : 'Aperçu'}
              </button>
              <button
                onClick={onCancel}
                className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
                Annuler
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
            <AlertCircle className="w-5 h-5" />
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg border border-slate-200 p-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">Titre</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Titre de l'article"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="bg-white rounded-lg border border-slate-200 p-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">Slug (URL)</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="slug-de-larticle"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="bg-white rounded-lg border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-slate-700">Contenu (Markdown)</label>
                <button
                  onClick={() => setShowTemplates(!showTemplates)}
                  className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <FileText className="w-4 h-4" />
                  Templates
                </button>
              </div>

              {showTemplates && (
                <div className="mb-4 p-4 bg-slate-50 rounded-lg">
                  <h3 className="text-sm font-medium text-slate-700 mb-2">Choisir un template</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {articleTemplates.map((template) => (
                      <button
                        key={template.id}
                        onClick={() => applyTemplate(template)}
                        className="p-3 text-left bg-white border border-slate-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
                      >
                        <div className="font-medium text-slate-900 text-sm">{template.name}</div>
                        <div className="text-xs text-slate-600">{template.description}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {showPreview ? (
                <div className="prose max-w-none p-4 bg-slate-50 rounded-lg min-h-96">
                  <div dangerouslySetInnerHTML={{ __html: content.replace(/\n/g, '<br>') }} />
                </div>
              ) : (
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Écrivez votre article en Markdown..."
                  rows={20}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                />
              )}
            </div>

            <div className="bg-white rounded-lg border border-slate-200 p-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Extrait (optionnel)
              </label>
              <textarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Courte description de l'article"
                rows={3}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-lg border border-slate-200 p-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">Statut</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="draft">Brouillon</option>
                <option value="published">Publié</option>
                <option value="archived">Archivé</option>
              </select>
            </div>

            <div className="bg-white rounded-lg border border-slate-200 p-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">Catégorie</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Aucune catégorie</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-white rounded-lg border border-slate-200 p-6">
              <label className="block text-sm font-medium text-slate-700 mb-3">Tags</label>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <button
                    key={tag.id}
                    onClick={() => toggleTag(tag.id)}
                    className={`px-3 py-1 rounded-full text-sm transition-colors ${
                      selectedTags.includes(tag.id)
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {tag.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg border border-slate-200 p-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <Star className="w-4 h-4 text-yellow-500" />
                <span className="text-sm font-medium text-slate-700">Article en vedette</span>
              </label>
            </div>

            {article && (
              <div className="bg-slate-50 rounded-lg p-4 text-sm text-slate-600">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-4 h-4" />
                  <span className="font-medium">Informations</span>
                </div>
                <div className="space-y-1">
                  <div>Créé: {new Date(article.created_at).toLocaleDateString('fr-FR')}</div>
                  <div>Modifié: {new Date(article.updated_at).toLocaleDateString('fr-FR')}</div>
                  <div>Vues: {article.view_count}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
