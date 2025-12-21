import React from 'react';
import { Code, Copy } from 'lucide-react';

interface CodeViewerProps {
  selectedFile: string | null;
  fileContent: string;
  onCopy: () => void;
}

export default function CodeViewer({ selectedFile, fileContent, onCopy }: CodeViewerProps) {
  if (!selectedFile) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500">
        <div className="text-center">
          <Code size={48} className="mx-auto mb-3 text-gray-400" />
          <p>Sélectionnez un fichier pour voir son contenu</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="bg-gray-100 border-b border-gray-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Code size={18} className="text-gray-600" />
          <span className="font-medium text-gray-900">{selectedFile}</span>
        </div>
        <button
          onClick={onCopy}
          className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-sm flex items-center gap-2 transition-colors"
        >
          <Copy size={14} />
          Copier
        </button>
      </div>
      <div className="flex-1 overflow-auto p-6 bg-gray-900">
        <pre className="text-sm text-gray-100 font-mono whitespace-pre-wrap">
          <code>{fileContent}</code>
        </pre>
      </div>
    </div>
  );
}
