import React from 'react';
import { Calendar } from 'lucide-react';
import { KnowledgeArticle } from '../../types/knowledge';

interface ArticleMetaInfoProps {
  article: KnowledgeArticle;
}

export default function ArticleMetaInfo({ article }: ArticleMetaInfoProps) {
  return (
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
  );
}
