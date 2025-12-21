import React from 'react';
import { Download } from 'lucide-react';
import { CDCData } from '../../types/cdc';
import { generateCDCMarkdown, downloadMarkdown, slugify } from '../../utils/cdcGenerator';

interface CDCPreviewModalProps {
  formData: CDCData;
  onClose: () => void;
}

export default function CDCPreviewModal({ formData, onClose }: CDCPreviewModalProps) {
  const handleExport = () => {
    const markdown = generateCDCMarkdown(formData);
    const filename = `cdc_odoo19_${slugify(formData.project_name)}.md`;
    downloadMarkdown(markdown, filename);
  };

  const markdown = generateCDCMarkdown(formData);

  return (
    <div className="fixed inset-0 bg-white z-50 overflow-auto">
      <div className="max-w-5xl mx-auto p-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Aperçu du Cahier des Charges</h2>
          <div className="flex gap-2">
            <button
              onClick={handleExport}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Télécharger .md
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              Fermer
            </button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-8">
          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
            {markdown}
          </pre>
        </div>
      </div>
    </div>
  );
}
