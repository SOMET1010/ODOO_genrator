import React, { useState, useEffect } from 'react';
import { Play, RefreshCw, Save, History, Download } from 'lucide-react';
import type { OdooModuleSpec } from '../types/odoo';
import type { TestResult } from '../types/simulator';
import { generateCompatibilityReport } from '../utils/compatibilityMatrix';
import { batchApplyFixes } from '../utils/autoFixGenerator';
import SimulatorResults from './SimulatorResults';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface ModuleTestSimulatorProps {
  projectId?: string;
  spec: OdooModuleSpec;
  onSpecUpdate?: (spec: OdooModuleSpec) => void;
}

export default function ModuleTestSimulator({ projectId, spec, onSpecUpdate }: ModuleTestSimulatorProps) {
  const { user } = useAuth();
  const [isRunning, setIsRunning] = useState(false);
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [testHistory, setTestHistory] = useState<TestResult[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (projectId) {
      loadTestHistory();
    }
  }, [projectId]);

  const loadTestHistory = async () => {
    if (!user || !projectId) return;

    try {
      const { data, error } = await supabase
        .from('module_test_sessions')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;

      const history = data.map(session => ({
        id: session.id,
        timestamp: new Date(session.created_at),
        moduleId: session.project_id,
        moduleName: session.module_name,
        analysis: session.analysis_data.analysis,
        compatibility: session.analysis_data.compatibility,
        totalIssues: session.total_issues,
        criticalIssues: session.critical_issues,
        autoFixableIssues: session.auto_fixable_issues,
        duration: session.test_duration,
      }));

      setTestHistory(history);
    } catch (error) {
      console.error('Error loading test history:', error);
    }
  };

  const runTest = async () => {
    setIsRunning(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      const result = generateCompatibilityReport(
        spec,
        projectId || `temp_${Date.now()}`,
        spec.name || 'Unnamed Module'
      );

      setTestResult(result);

      if (user && projectId) {
        await saveTestResult(result);
      }
    } catch (error) {
      console.error('Error running test:', error);
    } finally {
      setIsRunning(false);
    }
  };

  const saveTestResult = async (result: TestResult) => {
    if (!user || !projectId) return;

    setIsSaving(true);

    try {
      const { data: sessionData, error: sessionError } = await supabase
        .from('module_test_sessions')
        .insert({
          user_id: user.id,
          project_id: projectId,
          module_name: result.moduleName,
          detected_version: result.analysis.detectedVersion,
          version_confidence: result.analysis.confidence,
          total_issues: result.totalIssues,
          critical_issues: result.criticalIssues,
          auto_fixable_issues: result.autoFixableIssues,
          test_duration: result.duration,
          analysis_data: {
            analysis: result.analysis,
            compatibility: result.compatibility,
          },
        })
        .select()
        .single();

      if (sessionError) throw sessionError;

      const issuesData = result.compatibility.flatMap(compat =>
        compat.issues.map(issue => ({
          session_id: sessionData.id,
          category: issue.category,
          severity: issue.severity,
          message: issue.message,
          file_path: issue.file,
          line_number: issue.line || null,
          column_number: issue.column || null,
          code_snippet: issue.code || null,
          suggestion: issue.suggestion || null,
          auto_fix_available: issue.autoFixAvailable,
          auto_fix_data: issue.autoFix || null,
        }))
      );

      if (issuesData.length > 0) {
        const { error: issuesError } = await supabase
          .from('module_test_issues')
          .insert(issuesData);

        if (issuesError) throw issuesError;
      }

      await loadTestHistory();
    } catch (error) {
      console.error('Error saving test result:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const applyFixes = async (issueIds: string[]) => {
    if (!testResult) return;

    const allIssues = testResult.compatibility.flatMap(c => c.issues);
    const updatedSpec = batchApplyFixes(spec, issueIds, allIssues);

    if (onSpecUpdate) {
      onSpecUpdate(updatedSpec);
    }

    await runTest();
  };

  const exportReport = () => {
    if (!testResult) return;

    const report = {
      module: testResult.moduleName,
      timestamp: testResult.timestamp.toISOString(),
      detectedVersion: testResult.analysis.detectedVersion,
      confidence: testResult.analysis.confidence,
      compatibility: testResult.compatibility.map(compat => ({
        version: compat.version,
        compatible: compat.compatible,
        score: compat.score,
        issues: compat.issues.map(issue => ({
          category: issue.category,
          severity: issue.severity,
          message: issue.message,
          file: issue.file,
          line: issue.line,
          suggestion: issue.suggestion,
        })),
      })),
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${testResult.moduleName}_test_report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const loadHistoryResult = (result: TestResult) => {
    setTestResult(result);
    setShowHistory(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Module Test Simulator</h1>
          <p className="text-gray-600">
            Test your Odoo module for compatibility across different versions and get intelligent fix suggestions
          </p>
          {!projectId && (
            <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> This module is not saved. Test results will not be saved to history. Save your project first to enable result persistence.
              </p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex gap-3">
              <button
                onClick={runTest}
                disabled={isRunning}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isRunning ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    Running Tests...
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5" />
                    Run Tests
                  </>
                )}
              </button>

              {testResult && (
                <>
                  <button
                    onClick={exportReport}
                    className="flex items-center gap-2 px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    <Download className="w-5 h-5" />
                    Export Report
                  </button>

                  {isSaving && (
                    <div className="flex items-center gap-2 px-4 py-3 text-gray-600">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Saving...
                    </div>
                  )}
                </>
              )}
            </div>

            {testHistory.length > 0 && (
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="flex items-center gap-2 px-4 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                <History className="w-5 h-5" />
                History ({testHistory.length})
              </button>
            )}
          </div>

          {showHistory && (
            <div className="mt-6 border-t border-gray-200 pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Test History</h3>
              <div className="space-y-2">
                {testHistory.map((result, index) => (
                  <button
                    key={result.id}
                    onClick={() => loadHistoryResult(result)}
                    className="w-full text-left p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900">
                          {result.moduleName} - {result.analysis.detectedVersion}
                        </div>
                        <div className="text-sm text-gray-600">
                          {new Date(result.timestamp).toLocaleString()} - {result.totalIssues} issues found
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-red-600 font-medium">
                          {result.criticalIssues} critical
                        </div>
                        <div className="text-sm text-green-600">
                          {result.autoFixableIssues} fixable
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {testResult && (
          <SimulatorResults
            result={testResult}
            onApplyFix={applyFixes}
          />
        )}

        {!testResult && !isRunning && (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <Play className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Ready to Test Your Module
            </h3>
            <p className="text-gray-600 mb-6">
              Click "Run Tests" to analyze your module for compatibility issues across different Odoo versions
            </p>
            <ul className="text-left max-w-md mx-auto space-y-2 text-gray-700">
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-1">•</span>
                Automatic version detection
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-1">•</span>
                Intelligent static code analysis
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-1">•</span>
                Compatibility checks for Odoo 15.0 - 19.0
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-1">•</span>
                Auto-fix suggestions for common issues
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 mt-1">•</span>
                Detailed migration path recommendations
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
