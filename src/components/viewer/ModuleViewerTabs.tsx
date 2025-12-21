import React from 'react';
import { Eye, Code, Database, Shield, FileText, Bug } from 'lucide-react';

export type TabType = 'preview' | 'structure' | 'models' | 'security' | 'documentation' | 'debugger';

interface ModuleViewerTabsProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export default function ModuleViewerTabs({ activeTab, onTabChange }: ModuleViewerTabsProps) {
  const tabs = [
    { id: 'preview' as TabType, label: 'Aperçu Visuel', icon: Eye },
    { id: 'structure' as TabType, label: 'Structure & Code', icon: Code },
    { id: 'models' as TabType, label: 'Modèles', icon: Database },
    { id: 'security' as TabType, label: 'Sécurité', icon: Shield },
    { id: 'documentation' as TabType, label: 'Documentation', icon: FileText },
    { id: 'debugger' as TabType, label: 'Debugger & IA', icon: Bug }
  ];

  return (
    <div className="border-b border-gray-200 bg-gray-50">
      <div className="flex px-6">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            className={`px-4 py-3 flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === id
                ? 'border-purple-600 text-purple-600 font-medium'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
