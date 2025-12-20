import React, { useState } from 'react';
import { ArrowLeft, FileText } from 'lucide-react';
import CDCGenerator from '../components/CDCGenerator';
import CDCListModal from '../components/CDCListModal';
import { useUI } from '../contexts/UIContext';

export function CDCPage() {
  const { setAppMode, cdcModalOpen, setCdcModalOpen } = useUI();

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
            Technical Specification Generator
          </h1>

          <button
            onClick={() => setCdcModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 rounded-lg hover:bg-gray-100 transition-all shadow-lg"
          >
            <FileText className="w-4 h-4" />
            My Specifications
          </button>
        </div>

        <CDCGenerator />
      </div>

      {cdcModalOpen && (
        <CDCListModal onClose={() => setCdcModalOpen(false)} />
      )}
    </div>
  );
}

export default CDCPage;
