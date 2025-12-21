import React from 'react';
import { Star } from 'lucide-react';
import { KnowledgeArticle, KnowledgeCategory, KnowledgeTag } from '../../types/knowledge';
import ArticleMetaInfo from './ArticleMetaInfo';

interface EditorSidebarProps {
  article: KnowledgeArticle | null;
  status: 'draft' | 'published' | 'archived';
  categoryId: string;
  categories: KnowledgeCategory[];
  tags: KnowledgeTag[];
  selectedTags: string[];
  isFeatured: boolean;
  onStatusChange: (status: 'draft' | 'published' | 'archived') => void;
  onCategoryChange: (categoryId: string) => void;
  onToggleTag: (tagId: string) => void;
  onFeaturedChange: (featured: boolean) => void;
}

export default function EditorSidebar({
  article,
  status,
  categoryId,
  categories,
  tags,
  selectedTags,
  isFeatured,
  onStatusChange,
  onCategoryChange,
  onToggleTag,
  onFeaturedChange
}: EditorSidebarProps) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-slate-200 p-6">
        <label className="block text-sm font-medium text-slate-700 mb-2">Statut</label>
        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value as 'draft' | 'published' | 'archived')}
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
          onChange={(e) => onCategoryChange(e.target.value)}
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
              onClick={() => onToggleTag(tag.id)}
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
            onChange={(e) => onFeaturedChange(e.target.checked)}
            className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
          />
          <Star className="w-4 h-4 text-yellow-500" />
          <span className="text-sm font-medium text-slate-700">Article en vedette</span>
        </label>
      </div>

      {article && <ArticleMetaInfo article={article} />}
    </div>
  );
}
