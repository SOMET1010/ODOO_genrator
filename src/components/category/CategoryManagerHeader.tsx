import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface CategoryManagerHeaderProps {
  onBack: () => void;
}

export default function CategoryManagerHeader({ onBack }: CategoryManagerHeaderProps) {
  return (
    <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-4 py-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-700 hover:text-slate-900"
        >
          <ArrowLeft className="w-5 h-5" />
          Retour à la base de connaissances
        </button>
      </div>
    </div>
  );
}
