import React from 'react';
import { CheckCircle } from 'lucide-react';
import { DebugReport } from '../../../utils/debugger';
import IssueCard from '../IssueCard';

interface IssuesTabProps {
  debugReport: DebugReport;
  expandedIssues: Set<number>;
  onToggleIssue: (index: number) => void;
}

export default function IssuesTab({
  debugReport,
  expandedIssues,
  onToggleIssue
}: IssuesTabProps) {
  const allIssues = [
    ...debugReport.criticalIssues,
    ...debugReport.errors,
    ...debugReport.warnings
  ];

  if (allIssues.length === 0) {
    return (
      <div className="text-center py-12">
        <CheckCircle size={48} className="mx-auto mb-3 text-green-600" />
        <p className="text-gray-600">Aucun problème détecté !</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {allIssues.map((issue, index) => (
        <IssueCard
          key={index}
          issue={issue}
          isExpanded={expandedIssues.has(index)}
          onToggle={() => onToggleIssue(index)}
        />
      ))}
    </div>
  );
}
