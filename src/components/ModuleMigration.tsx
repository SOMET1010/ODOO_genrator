import React, { useState } from 'react';
import { Upload, Download, AlertCircle, CheckCircle, Loader, FileCode, ArrowRight, Info } from 'lucide-react';
import { parseOdooModule } from '../utils/odooParser';
import { migrateModule } from '../utils/migrationEngine';
import { validateGeneratedCode, generateQualityReport } from '../utils/codeValidator';
import { OdooVersion, MigrationReport } from '../types/migration';
import { GeneratedFile } from '../types/odoo';
import JSZip from 'jszip';

export default function ModuleMigration() {
  const [sourceVersion, setSourceVersion] = useState<OdooVersion>('12.0');
  const [targetVersion, setTargetVersion] = useState<OdooVersion>('19.0');
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [migrationReport, setMigrationReport] = useState<MigrationReport | null>(null);
  const [migratedFiles, setMigratedFiles] = useState<GeneratedFile[] | null>(null);
  const [qualityReport, setQualityReport] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const odooVersions: OdooVersion[] = ['8.0', '9.0', '10.0', '11.0', '12.0', '13.0', '14.0', '15.0', '16.0', '17.0', '18.0', '19.0'];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setProcessing(false);
    setError(null);
    setMigrationReport(null);
    setMigratedFiles(null);
    setQualityReport(null);

    try {
      const parsedModule = await parseOdooModule(file);

      setProcessing(true);
      setUploading(false);

      const { report, migratedFiles: files } = migrateModule(
        parsedModule,
        sourceVersion,
        targetVersion
      );

      const validationIssues = validateGeneratedCode(files);
      report.issues.push(...validationIssues);

      report.summary.criticalIssues = report.issues.filter(i => i.severity === 'critical').length;
      report.summary.warnings = report.issues.filter(i => i.type === 'warning').length;

      setMigrationReport(report);
      setMigratedFiles(files);

      const quality = generateQualityReport(report.issues);
      setQualityReport(quality);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du traitement du module');
      console.error(err);
    } finally {
      setUploading(false);
      setProcessing(false);
    }
  };

  const downloadMigratedModule = async () => {
    if (!migratedFiles || !migrationReport) return;

    try {
      const zip = new JSZip();
      const moduleName = migrationReport.moduleName.toLowerCase().replace(/\s+/g, '_');
      const moduleFolder = zip.folder(moduleName);

      if (!moduleFolder) {
        throw new Error('Failed to create module folder');
      }

      migratedFiles.forEach(file => {
        moduleFolder.file(file.path, file.content);
      });

      if (qualityReport) {
        moduleFolder.file('MIGRATION_REPORT.md', qualityReport);
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${moduleName}_v${targetVersion}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error creating ZIP:', error);
      alert('Erreur lors de la création du fichier ZIP');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
            <ArrowRight className="text-white" size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Migration de Module Odoo
            </h2>
            <p className="text-gray-600 text-sm">
              Convertissez automatiquement vos modules vers Odoo v19
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Version Source
            </label>
            <select
              value={sourceVersion}
              onChange={(e) => setSourceVersion(e.target.value as OdooVersion)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {odooVersions.map(version => (
                <option key={version} value={version}>Odoo {version}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Version Cible
            </label>
            <select
              value={targetVersion}
              onChange={(e) => setTargetVersion(e.target.value as OdooVersion)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {odooVersions.filter(v => parseFloat(v) >= parseFloat(sourceVersion)).map(version => (
                <option key={version} value={version}>Odoo {version}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center bg-gray-50 hover:border-blue-400 hover:bg-blue-50 transition-all cursor-pointer">
          <input
            type="file"
            accept=".zip"
            onChange={handleFileUpload}
            className="hidden"
            id="module-upload"
            disabled={uploading || processing}
          />
          <label htmlFor="module-upload" className="cursor-pointer">
            {uploading || processing ? (
              <>
                <Loader className="w-16 h-16 text-blue-600 animate-spin mx-auto mb-4" />
                <p className="text-lg font-semibold text-gray-900">
                  {uploading ? 'Analyse du module...' : 'Migration en cours...'}
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  Veuillez patienter
                </p>
              </>
            ) : (
              <>
                <Upload className="w-16 h-16 text-blue-600 mx-auto mb-4" />
                <p className="text-lg font-semibold text-gray-900">
                  Importez votre module Odoo (ZIP)
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  Cliquez pour sélectionner ou glissez-déposez
                </p>
              </>
            )}
          </label>
        </div>

        {error && (
          <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
            <div>
              <p className="text-sm font-medium text-red-900">Erreur</p>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
          </div>
        )}

        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Info className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
            <div className="text-sm text-blue-900">
              <p className="font-semibold mb-2">Instructions:</p>
              <ol className="list-decimal list-inside space-y-1 text-blue-800">
                <li>Compressez votre module Odoo existant en fichier ZIP</li>
                <li>Sélectionnez la version source de votre module</li>
                <li>Choisissez la version cible (Odoo 19 recommandé)</li>
                <li>Uploadez le fichier ZIP de votre module</li>
                <li>Vérifiez le rapport de migration généré</li>
                <li>Téléchargez le module migré et testez-le</li>
              </ol>
            </div>
          </div>
        </div>
      </div>

      {migrationReport && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  Rapport de Migration
                </h3>
                <p className="text-gray-600 text-sm">
                  {migrationReport.moduleName} ({migrationReport.sourceVersion} → {migrationReport.targetVersion})
                </p>
              </div>
              <button
                onClick={downloadMigratedModule}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium flex items-center gap-2 transition-colors shadow-lg"
              >
                <Download size={18} />
                Télécharger Module Migré
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <div className="text-2xl font-bold text-blue-600">{migrationReport.summary.totalFiles}</div>
                <div className="text-sm text-blue-700">Fichiers Total</div>
              </div>
              <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
                <div className="text-2xl font-bold text-amber-600">{migrationReport.summary.modifiedFiles}</div>
                <div className="text-sm text-amber-700">Fichiers Modifiés</div>
              </div>
              <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                <div className="text-2xl font-bold text-red-600">{migrationReport.summary.criticalIssues}</div>
                <div className="text-sm text-red-700">Problèmes Critiques</div>
              </div>
              <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                <div className="text-2xl font-bold text-green-600">{migrationReport.summary.autoFixed}</div>
                <div className="text-sm text-green-700">Auto-Corrigés</div>
              </div>
            </div>

            {migrationReport.summary.criticalIssues === 0 ? (
              <div className="bg-green-50 border-2 border-green-300 rounded-lg p-6">
                <div className="flex items-center gap-3">
                  <CheckCircle className="text-green-600" size={32} />
                  <div>
                    <h4 className="text-lg font-bold text-green-900">
                      ✅ Module Prêt pour la Production!
                    </h4>
                    <p className="text-green-700 mt-1">
                      Aucun problème critique détecté. Le module respecte les standards Odoo v{targetVersion}.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-red-50 border-2 border-red-300 rounded-lg p-6">
                <div className="flex items-center gap-3">
                  <AlertCircle className="text-red-600" size={32} />
                  <div>
                    <h4 className="text-lg font-bold text-red-900">
                      ⚠️ Corrections Requises
                    </h4>
                    <p className="text-red-700 mt-1">
                      {migrationReport.summary.criticalIssues} problèmes critiques nécessitent votre attention avant le déploiement.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">
                Changements Appliqués ({migrationReport.changes.length})
              </h4>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {migrationReport.changes.map((change, index) => (
                  <div key={index} className="flex items-start gap-3 bg-gray-50 p-3 rounded-lg border border-gray-200">
                    <FileCode className="text-blue-600 flex-shrink-0 mt-0.5" size={16} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">{change.file}</p>
                      <p className="text-xs text-gray-600 mt-1">{change.description}</p>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded ${
                      change.type === 'modified' ? 'bg-blue-100 text-blue-700' :
                      change.type === 'added' ? 'bg-green-100 text-green-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {change.type === 'modified' ? 'Modifié' :
                       change.type === 'added' ? 'Ajouté' : 'Supprimé'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {migrationReport.issues.length > 0 && (
              <div className="mt-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">
                  Problèmes Détectés ({migrationReport.issues.length})
                </h4>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {migrationReport.issues.map((issue, index) => (
                    <div key={index} className={`p-4 rounded-lg border ${
                      issue.severity === 'critical' ? 'bg-red-50 border-red-200' :
                      issue.severity === 'high' ? 'bg-orange-50 border-orange-200' :
                      issue.severity === 'medium' ? 'bg-amber-50 border-amber-200' :
                      'bg-blue-50 border-blue-200'
                    }`}>
                      <div className="flex items-start gap-3">
                        <AlertCircle className={`flex-shrink-0 mt-0.5 ${
                          issue.severity === 'critical' ? 'text-red-600' :
                          issue.severity === 'high' ? 'text-orange-600' :
                          issue.severity === 'medium' ? 'text-amber-600' :
                          'text-blue-600'
                        }`} size={18} />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-medium text-gray-900">{issue.file}</span>
                            {issue.line && (
                              <span className="text-xs text-gray-500">ligne {issue.line}</span>
                            )}
                            <span className={`px-2 py-0.5 text-xs rounded ${
                              issue.autoFixable ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                            }`}>
                              {issue.autoFixable ? 'Auto-corrigé' : 'Manuel'}
                            </span>
                          </div>
                          <p className="text-sm text-gray-700">{issue.message}</p>
                          {issue.suggestion && (
                            <p className="text-xs text-gray-600 mt-2">
                              💡 {issue.suggestion}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
