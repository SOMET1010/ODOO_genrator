import React from 'react';
import { Target, Bug, Sparkles, TrendingUp, Shield } from 'lucide-react';

export type DebuggerTabType = 'overview' | 'issues' | 'ai' | 'metrics' | 'quality';

interface DebuggerTabsProps {
  activeTab: DebuggerTabType;
  onTabChange: (tab: DebuggerTabType) => void;
  issuesCount: number;
  suggestionsCount: number;
}

export default function DebuggerTabs({
  activeTab,
  onTabChange,
  issuesCount,
  suggestionsCount
}: DebuggerTabsProps) {
  const tabs = [
    { id: 'overview' as DebuggerTabType, label: "Vue d'ensemble", icon: Target },
    { id: 'issues' as DebuggerTabType, label: `Problèmes (${issuesCount})`, icon: Bug },
    { id: 'ai' as DebuggerTabType, label: `Suggestions IA (${suggestionsCount})`, icon: Sparkles },
    { id: 'metrics' as DebuggerTabType, label: 'Métriques', icon: TrendingUp },
    { id: 'quality' as DebuggerTabType, label: 'Qualité du code', icon: Shield }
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
