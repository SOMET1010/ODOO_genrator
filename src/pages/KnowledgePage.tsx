import React from 'react';
import { ArrowLeft } from 'lucide-react';
import KnowledgeBase from '../components/KnowledgeBase';
import { useUI } from '../contexts/UIContext';

export function KnowledgePage() {
  const { setAppMode } = useUI();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => setAppMode('home')}
            className="flex items-center gap-2 px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-all backdrop-blur-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>

          <h1 className="text-3xl font-bold text-white">
            Odoo Knowledge Base
          </h1>

          <div className="w-32" />
        </div>

        <KnowledgeBase />
      </div>
    </div>
  );
}

export default KnowledgePage;
