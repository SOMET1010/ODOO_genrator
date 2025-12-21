import React from 'react';
import { FileText } from 'lucide-react';
import TemplateSelector from './TemplateSelector';
import { ArticleTemplate } from '../../utils/articleTemplates';

interface ContentEditorProps {
  content: string;
  showPreview: boolean;
  showTemplates: boolean;
  templates: ArticleTemplate[];
  onContentChange: (content: string) => void;
  onToggleTemplates: () => void;
  onSelectTemplate: (template: ArticleTemplate) => void;
}

export default function ContentEditor({
  content,
  showPreview,
  showTemplates,
  templates,
  onContentChange,
  onToggleTemplates,
  onSelectTemplate
}: ContentEditorProps) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-2">
        <label className="block text-sm font-medium text-slate-700">Contenu (Markdown)</label>
        <button
          onClick={onToggleTemplates}
          className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
        >
          <FileText className="w-4 h-4" />
          Templates
        </button>
      </div>

      {showTemplates && (
        <TemplateSelector
          templates={templates}
          onSelectTemplate={onSelectTemplate}
        />
      )}

      {showPreview ? (
        <div className="prose max-w-none p-4 bg-slate-50 rounded-lg min-h-96">
          <div dangerouslySetInnerHTML={{ __html: content.replace(/\n/g, '<br>') }} />
        </div>
      ) : (
        <textarea
          value={content}
          onChange={(e) => onContentChange(e.target.value)}
          placeholder="Écrivez votre article en Markdown..."
          rows={20}
          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
        />
      )}
    </div>
  );
}
