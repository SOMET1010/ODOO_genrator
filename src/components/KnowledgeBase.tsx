import React, { useState, useEffect } from 'react';
import { Search, Plus, BookOpen, Tag, Star, TrendingUp, Filter, X, Edit, Eye } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { KnowledgeArticle, KnowledgeCategory, KnowledgeTag } from '../types/knowledge';
import { searchArticles, getFeaturedArticles, getPopularArticles } from '../utils/knowledgeSearch';
import ArticleEditor from './ArticleEditor';
import ArticleViewer from './ArticleViewer';
import CategoryManager from './CategoryManager';

type ViewMode = 'browse' | 'editor' | 'viewer' | 'categories';

export default function KnowledgeBase() {
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState<ViewMode>('browse');
  const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
  const [featuredArticles, setFeaturedArticles] = useState<KnowledgeArticle[]>([]);
  const [popularArticles, setPopularArticles] = useState<KnowledgeArticle[]>([]);
  const [categories, setCategories] = useState<KnowledgeCategory[]>([]);
  const [tags, setTags] = useState<KnowledgeTag[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<KnowledgeArticle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    handleSearch();
  }, [searchQuery, selectedCategory, selectedTags]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [categoriesData, tagsData, featured, popular] = await Promise.all([
        supabase.from('knowledge_categories').select('*').order('display_order'),
        supabase.from('knowledge_tags').select('*').order('name'),
        getFeaturedArticles(),
        getPopularArticles()
      ]);

      setCategories(categoriesData.data || []);
      setTags(tagsData.data || []);
      setFeaturedArticles(featured);
      setPopularArticles(popular);

      await handleSearch();
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    const results = await searchArticles({
      query: searchQuery,
      categoryId: selectedCategory || undefined,
      tags: selectedTags.length > 0 ? selectedTags : undefined
    });
    setArticles(results);
  };

  const toggleTag = (tagId: string) => {
    setSelectedTags(prev =>
      prev.includes(tagId) ? prev.filter(id => id !== tagId) : [...prev, tagId]
    );
  };

  const clearFilters = () => {
    setSelectedCategory(null);
    setSelectedTags([]);
    setSearchQuery('');
  };

  const openArticle = (article: KnowledgeArticle) => {
    setSelectedArticle(article);
    setViewMode('viewer');
  };

  const editArticle = (article: KnowledgeArticle) => {
    setSelectedArticle(article);
    setViewMode('editor');
  };

  const createNewArticle = () => {
    setSelectedArticle(null);
    setViewMode('editor');
  };

  const handleArticleSaved = () => {
    setViewMode('browse');
    loadData();
  };

  const handleBackToBrowse = () => {
    setViewMode('browse');
    setSelectedArticle(null);
  };

  if (viewMode === 'editor') {
    return (
      <ArticleEditor
        article={selectedArticle}
        onSave={handleArticleSaved}
        onCancel={handleBackToBrowse}
      />
    );
  }

  if (viewMode === 'viewer' && selectedArticle) {
    return (
      <ArticleViewer
        article={selectedArticle}
        onEdit={() => editArticle(selectedArticle)}
        onBack={handleBackToBrowse}
      />
    );
  }

  if (viewMode === 'categories') {
    return (
      <CategoryManager onBack={handleBackToBrowse} />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <BookOpen className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-3xl font-bold text-slate-900">Base de Connaissances</h1>
                <p className="text-slate-600">Documentation, tutoriels et guides</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('categories')}
                className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
              >
                <Filter className="w-4 h-4" />
                Gérer les catégories
              </button>
              {user && (
                <button
                  onClick={createNewArticle}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Nouvel article
                </button>
              )}
            </div>
          </div>

          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher dans la base de connaissances..."
              className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex items-center gap-2 mb-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors text-sm"
            >
              <Filter className="w-4 h-4" />
              Filtres
            </button>
            {(selectedCategory || selectedTags.length > 0) && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-2 px-3 py-1.5 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors text-sm"
              >
                <X className="w-4 h-4" />
                Effacer les filtres
              </button>
            )}
          </div>

          {showFilters && (
            <div className="bg-slate-50 rounded-lg p-4 mb-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Catégorie</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id === selectedCategory ? null : category.id)}
                      className={`px-3 py-2 rounded-lg text-sm transition-colors ${
                        selectedCategory === category.id
                          ? 'bg-blue-600 text-white'
                          : 'bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {category.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Tags</label>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <button
                      key={tag.id}
                      onClick={() => toggleTag(tag.id)}
                      className={`px-3 py-1 rounded-full text-sm transition-colors ${
                        selectedTags.includes(tag.id)
                          ? 'bg-blue-600 text-white'
                          : 'bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                      style={{
                        backgroundColor: selectedTags.includes(tag.id) ? tag.color : undefined
                      }}
                    >
                      {tag.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {featuredArticles.length > 0 && !searchQuery && !selectedCategory && selectedTags.length === 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Star className="w-5 h-5 text-yellow-500" />
              <h2 className="text-xl font-semibold text-slate-900">Articles en vedette</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {featuredArticles.map((article) => (
                <div
                  key={article.id}
                  className="bg-white rounded-lg border-2 border-yellow-200 p-6 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => openArticle(article)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-slate-900 mb-2">{article.title}</h3>
                      <p className="text-slate-600 text-sm line-clamp-2">{article.excerpt}</p>
                    </div>
                    <Star className="w-5 h-5 text-yellow-500 fill-yellow-500 flex-shrink-0 ml-2" />
                  </div>
                  <div className="flex items-center gap-4 text-sm text-slate-500">
                    <div className="flex items-center gap-1">
                      <Eye className="w-4 h-4" />
                      {article.view_count}
                    </div>
                    {article.category && (
                      <span className="px-2 py-1 bg-slate-100 rounded text-xs">
                        {article.category.name}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {popularArticles.length > 0 && !searchQuery && !selectedCategory && selectedTags.length === 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <h2 className="text-xl font-semibold text-slate-900">Articles populaires</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {popularArticles.slice(0, 6).map((article) => (
                <div
                  key={article.id}
                  className="bg-white rounded-lg border border-slate-200 p-4 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => openArticle(article)}
                >
                  <h3 className="text-base font-semibold text-slate-900 mb-2 line-clamp-2">{article.title}</h3>
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Eye className="w-4 h-4" />
                    {article.view_count} vues
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <h2 className="text-xl font-semibold text-slate-900 mb-4">
            {searchQuery || selectedCategory || selectedTags.length > 0 ? 'Résultats' : 'Tous les articles'}
          </h2>
          {loading ? (
            <div className="text-center py-12 text-slate-600">Chargement...</div>
          ) : articles.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-600">Aucun article trouvé</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {articles.map((article) => (
                <div
                  key={article.id}
                  className="bg-white rounded-lg border border-slate-200 p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 cursor-pointer" onClick={() => openArticle(article)}>
                      <h3 className="text-xl font-semibold text-slate-900 mb-2">{article.title}</h3>
                      <p className="text-slate-600 mb-4 line-clamp-2">{article.excerpt}</p>
                      <div className="flex items-center gap-4 text-sm text-slate-500">
                        <div className="flex items-center gap-1">
                          <Eye className="w-4 h-4" />
                          {article.view_count}
                        </div>
                        {article.category && (
                          <span className="px-2 py-1 bg-slate-100 rounded">
                            {article.category.name}
                          </span>
                        )}
                        {article.author && (
                          <span>Par {article.author.full_name || 'Anonymous'}</span>
                        )}
                      </div>
                    </div>
                    {user && article.author_id === user.id && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          editArticle(article);
                        }}
                        className="ml-4 p-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
