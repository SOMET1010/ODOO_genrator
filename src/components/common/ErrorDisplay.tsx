import React from 'react';
import { AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { ValidationIssue } from '../../types/errors';

interface ErrorDisplayProps {
  message: string;
  severity?: 'error' | 'warning' | 'info';
  onDismiss?: () => void;
  details?: string;
  issues?: ValidationIssue[];
}

export function ErrorDisplay({
  message,
  severity = 'error',
  onDismiss,
  details,
  issues,
}: ErrorDisplayProps) {
  const severityConfig = {
    error: {
      icon: AlertCircle,
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      iconColor: 'text-red-600',
      textColor: 'text-red-900',
      detailColor: 'text-red-700',
    },
    warning: {
      icon: AlertTriangle,
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
      iconColor: 'text-yellow-600',
      textColor: 'text-yellow-900',
      detailColor: 'text-yellow-700',
    },
    info: {
      icon: Info,
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      iconColor: 'text-blue-600',
      textColor: 'text-blue-900',
      detailColor: 'text-blue-700',
    },
  };

  const config = severityConfig[severity];
  const Icon = config.icon;

  return (
    <div className={`${config.bgColor} ${config.borderColor} border rounded-lg p-4 relative`}>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className={`absolute top-2 right-2 ${config.iconColor} hover:opacity-70 transition-opacity`}
          aria-label="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      <div className="flex items-start gap-3">
        <Icon className={`w-5 h-5 ${config.iconColor} flex-shrink-0 mt-0.5`} />
        <div className="flex-1">
          <p className={`font-semibold ${config.textColor}`}>{message}</p>

          {details && (
            <p className={`text-sm ${config.detailColor} mt-1`}>{details}</p>
          )}

          {issues && issues.length > 0 && (
            <ul className={`text-sm ${config.detailColor} mt-2 space-y-1`}>
              {issues.map((issue, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-xs mt-0.5">•</span>
                  <div className="flex-1">
                    {issue.field && (
                      <span className="font-semibold">{issue.field}: </span>
                    )}
                    {issue.message}
                    {issue.suggestion && (
                      <div className="text-xs italic mt-0.5">
                        Suggestion: {issue.suggestion}
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

interface ErrorListProps {
  errors: Array<{
    id: string;
    message: string;
    severity?: 'error' | 'warning' | 'info';
    details?: string;
    issues?: ValidationIssue[];
  }>;
  onDismiss?: (id: string) => void;
}

export function ErrorList({ errors, onDismiss }: ErrorListProps) {
  if (errors.length === 0) return null;

  return (
    <div className="space-y-3">
      {errors.map((error) => (
        <ErrorDisplay
          key={error.id}
          message={error.message}
          severity={error.severity}
          details={error.details}
          issues={error.issues}
          onDismiss={onDismiss ? () => onDismiss(error.id) : undefined}
        />
      ))}
    </div>
  );
}

export default ErrorDisplay;
