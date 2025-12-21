import React from 'react';

interface ExcerptFieldProps {
  excerpt: string;
  onExcerptChange: (excerpt: string) => void;
}

export default function ExcerptField({ excerpt, onExcerptChange }: ExcerptFieldProps) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6">
      <label className="block text-sm font-medium text-slate-700 mb-2">
        Extrait (optionnel)
      </label>
      <textarea
        value={excerpt}
        onChange={(e) => onExcerptChange(e.target.value)}
        placeholder="Courte description de l'article"
        rows={3}
        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />
    </div>
  );
}
