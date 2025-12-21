import React from 'react';
import { Code } from 'lucide-react';

interface FileTreeProps {
  files: Record<string, string>;
  selectedFile: string | null;
  onFileSelect: (file: string) => void;
}

export default function FileTree({ files, selectedFile, onFileSelect }: FileTreeProps) {
  const filesList = Object.keys(files).sort();
  const filesByDirectory = filesList.reduce((acc, file) => {
    const parts = file.split('/');
    const dir = parts.length > 1 ? parts[1] : 'root';
    if (!acc[dir]) acc[dir] = [];
    acc[dir].push(file);
    return acc;
  }, {} as Record<string, string[]>);

  const getFileIcon = (filename: string) => {
    if (filename.endsWith('.py')) return '🐍';
    if (filename.endsWith('.xml')) return '📄';
    if (filename.endsWith('.csv')) return '📊';
    if (filename.endsWith('.js')) return '📜';
    if (filename.endsWith('.css') || filename.endsWith('.scss')) return '🎨';
    return '📄';
  };

  return (
    <div className="w-80 bg-gray-50 border-r border-gray-200 overflow-y-auto p-4">
      <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
        <Code size={18} />
        Fichiers ({filesList.length})
      </h3>
      {Object.entries(filesByDirectory).map(([dir, dirFiles]) => (
        <div key={dir} className="mb-4">
          {dir !== 'root' && (
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              📁 {dir}/
            </div>
          )}
          <div className="space-y-1 ml-4">
            {dirFiles.map((file) => (
              <button
                key={file}
                onClick={() => onFileSelect(file)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors ${
                  selectedFile === file
                    ? 'bg-purple-100 text-purple-700 font-medium'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span>{getFileIcon(file)}</span>
                <span className="truncate">
                  {file.split('/').pop()}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
