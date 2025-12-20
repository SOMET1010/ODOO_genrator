import React, { useState, useEffect } from 'react';
import { ArrowLeft, Edit, ThumbsUp, Eye, Calendar, User, Tag, MessageCircle, Send, Star } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { KnowledgeArticle, ArticleComment, KnowledgeTag } from '../types/knowledge';
import { recordArticleView, markArticleHelpful, getRelatedArticles } from '../utils/knowledgeSearch';

interface ArticleViewerProps {
  article: KnowledgeArticle;
  onEdit: () => void;
  onBack: () => void;
}

export default function ArticleViewer({ article, onEdit, onBack }: ArticleViewerProps) {
  const { user } = useAuth();
  const [comments, setComments] = useState<ArticleComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [tags, setTags] = useState<KnowledgeTag[]>([]);
  const [relatedArticles, setRelatedArticles] = useState<KnowledgeArticle[]>([]);
  const [hasVoted, setHasVoted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    recordView();
  }, [article.id]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [commentsData, tagsData, related] = await Promise.all([
        supabase
          .from('article_comments')
          .select(`
            *,
            user:user_profiles!article_comments_user_id_fkey(id, full_name, avatar_url)
          `)
          .eq('article_id', article.id)
          .is('parent_id', null)
          .order('created_at', { ascending: false }),
        supabase
          .from('article_tags')
          .select('knowledge_tags(id, name, color)')
          .eq('article_id', article.id),
        getRelatedArticles(article.id, article.category_id, 5)
      ]);

      setComments(commentsData.data || []);
      setTags(tagsData.data?.map((t: any) => t.knowledge_tags).filter(Boolean) || []);
      setRelatedArticles(related);
    } finally {
      setLoading(false);
    }
  };

  const recordView = async () => {
    await recordArticleView(article.id, user?.id || null);
  };

  const handleVoteHelpful = async () => {
    if (hasVoted) return;
    await markArticleHelpful(article.id);
    setHasVoted(true);
  };

  const handleAddComment = async () => {
    if (!user || !newComment.trim()) return;

    const { error } = await supabase.from('article_comments').insert({
      article_id: article.id,
      user_id: user.id,
      content: newComment.trim()
    });

    if (!error) {
      setNewComment('');
      loadData();
    }
  };

  const formatContent = (content: string) => {
    return content
      .replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre class="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto my-4"><code>$2</code></pre>')
      .replace(/`([^`]+)`/g, '<code class="bg-slate-100 text-slate-900 px-2 py-1 rounded">$1</code>')
      .replace(/^### (.*$)/gim, '<h3 class="text-xl font-semibold text-slate-900 mt-6 mb-3">$1</h3>')
      .replace(/^## (.*$)/gim, '<h2 class="text-2xl font-bold text-slate-900 mt-8 mb-4">$1</h2>')
      .replace(/^# (.*$)/gim, '<h1 class="text-3xl font-bold text-slate-900 mt-8 mb-4">$1</h1>')
      .replace(/^\* (.*$)/gim, '<li class="ml-6">$1</li>')
      .replace(/^\d+\. (.*$)/gim, '<li class="ml-6 list-decimal">$1</li>')
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
      .replace(/\n\n/g, '</p><p class="mb-4">')
      .replace(/\n/g, '<br>');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-slate-700 hover:text-slate-900"
            >
              <ArrowLeft className="w-5 h-5" />
              Retour
            </button>
            {user && article.author_id === user.id && (
              <button
                onClick={onEdit}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Edit className="w-4 h-4" />
                Modifier
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <article className="bg-white rounded-lg border border-slate-200 overflow-hidden mb-6">
          <div className="p-8">
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <h1 className="text-4xl font-bold text-slate-900 mb-4">{article.title}</h1>
                {article.excerpt && (
                  <p className="text-xl text-slate-600 mb-6">{article.excerpt}</p>
                )}
              </div>
              {article.is_featured && (
                <Star className="w-8 h-8 text-yellow-500 fill-yellow-500 flex-shrink-0 ml-4" />
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600 mb-8 pb-8 border-b border-slate-200">
              {article.author && (
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  {article.author.full_name || 'Anonymous'}
                </div>
              )}
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {new Date(article.created_at).toLocaleDateString('fr-FR', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </div>
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4" />
                {article.view_count} vues
              </div>
              <div className="flex items-center gap-2">
                <ThumbsUp className="w-4 h-4" />
                {article.helpful_count} utiles
              </div>
              {article.category && (
                <span className="px-3 py-1 bg-slate-100 rounded-full">
                  {article.category.name}
                </span>
              )}
            </div>

            {tags.length > 0 && (
              <div className="flex items-center gap-2 mb-8">
                <Tag className="w-4 h-4 text-slate-500" />
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag.id}
                      className="px-3 py-1 rounded-full text-sm text-white"
                      style={{ backgroundColor: tag.color }}
                    >
                      {tag.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div
              className="prose prose-slate max-w-none"
              dangerouslySetInnerHTML={{ __html: '<p class="mb-4">' + formatContent(article.content) + '</p>' }}
            />

            <div className="mt-8 pt-8 border-t border-slate-200">
              <button
                onClick={handleVoteHelpful}
                disabled={hasVoted}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-colors ${
                  hasVoted
                    ? 'bg-green-100 text-green-700 cursor-not-allowed'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <ThumbsUp className={`w-5 h-5 ${hasVoted ? 'fill-green-700' : ''}`} />
                {hasVoted ? 'Merci pour votre retour!' : 'Cet article est utile'}
              </button>
            </div>
          </div>
        </article>

        {relatedArticles.length > 0 && (
          <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
            <h2 className="text-xl font-semibold text-slate-900 mb-4">Articles connexes</h2>
            <div className="space-y-3">
              {relatedArticles.map((related) => (
                <div
                  key={related.id}
                  className="p-4 border border-slate-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors cursor-pointer"
                  onClick={() => window.location.reload()}
                >
                  <h3 className="font-medium text-slate-900 mb-1">{related.title}</h3>
                  <p className="text-sm text-slate-600 line-clamp-2">{related.excerpt}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <div className="flex items-center gap-2 mb-6">
            <MessageCircle className="w-5 h-5 text-slate-600" />
            <h2 className="text-xl font-semibold text-slate-900">
              Commentaires ({comments.length})
            </h2>
          </div>

          {user && (
            <div className="mb-6">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Ajouter un commentaire..."
                rows={3}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-2"
              />
              <button
                onClick={handleAddComment}
                disabled={!newComment.trim()}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
                Publier
              </button>
            </div>
          )}

          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-8 text-slate-600">Chargement des commentaires...</div>
            ) : comments.length === 0 ? (
              <div className="text-center py-8 text-slate-600">
                Aucun commentaire. Soyez le premier à commenter!
              </div>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="p-4 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-medium">
                      {comment.user?.full_name?.[0] || 'A'}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-slate-900">
                        {comment.user?.full_name || 'Anonymous'}
                      </div>
                      <div className="text-xs text-slate-500">
                        {new Date(comment.created_at).toLocaleDateString('fr-FR', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                    </div>
                  </div>
                  <p className="text-slate-700">{comment.content}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
