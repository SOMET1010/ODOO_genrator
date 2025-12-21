import React from 'react';
import { ArticleTemplate } from '../../utils/articleTemplates';

interface TemplateSelectorProps {
  templates: ArticleTemplate[];
  onSelectTemplate: (template: ArticleTemplate) => void;
}

export default function TemplateSelector({ templates, onSelectTemplate }: TemplateSelectorProps) {
  return (
    <div className="mb-4 p-4 bg-slate-50 rounded-lg">
      <h3 className="text-sm font-medium text-slate-700 mb-2">Choisir un template</h3>
      <div className="grid grid-cols-2 gap-2">
        {templates.map((template) => (
          <button
            key={template.id}
            onClick={() => onSelectTemplate(template)}
            className="p-3 text-left bg-white border border-slate-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
          >
            <div className="font-medium text-slate-900 text-sm">{template.name}</div>
            <div className="text-xs text-slate-600">{template.description}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
