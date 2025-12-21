import React, { useState } from 'react';
import { OdooModuleSpec } from '../types/odoo';
import { MobileAppSpec, MobileFramework, DEFAULT_MOBILE_FEATURES, DEFAULT_MOBILE_THEME, MobileFile } from '../types/mobile';
import { generateMobileApp } from '../utils/mobile';
import JSZip from 'jszip';
import MobileAppHeader from './mobile/MobileAppHeader';
import StepNavigation from './mobile/StepNavigation';
import ConfigStep from './mobile/ConfigStep';
import FeaturesStep from './mobile/FeaturesStep';
import ThemeStep from './mobile/ThemeStep';
import PreviewStep from './mobile/PreviewStep';
import FooterActions from './mobile/FooterActions';

type Step = 'config' | 'features' | 'theme' | 'preview';

interface MobileAppGeneratorProps {
  moduleSpec: OdooModuleSpec;
  onClose: () => void;
}

const STEPS: Step[] = ['config', 'features', 'theme', 'preview'];

export default function MobileAppGenerator({ moduleSpec, onClose }: MobileAppGeneratorProps) {
  const [step, setStep] = useState<Step>('config');
  const [framework, setFramework] = useState<MobileFramework>('react-native');
  const [appName, setAppName] = useState(moduleSpec.name + ' Mobile');
  const [packageName, setPackageName] = useState(`com.${moduleSpec.name.toLowerCase().replace(/\s+/g, '')}`);
  const [odooUrl, setOdooUrl] = useState('https://your-odoo-instance.com');
  const [odooDatabase, setOdooDatabase] = useState('your_database');
  const [features, setFeatures] = useState(DEFAULT_MOBILE_FEATURES);
  const [theme, setTheme] = useState(DEFAULT_MOBILE_THEME);
  const [generating, setGenerating] = useState(false);
  const [generatedFiles, setGeneratedFiles] = useState<MobileFile[]>([]);

  const toggleFeature = (featureId: string) => {
    setFeatures(features.map(f =>
      f.id === featureId ? { ...f, enabled: !f.enabled } : f
    ));
  };

  const handleGenerate = async () => {
    setGenerating(true);

    const spec: MobileAppSpec = {
      name: appName,
      packageName,
      framework,
      odooUrl,
      odooDatabase,
      models: moduleSpec.models,
      screens: [],
      features: features.filter(f => f.enabled),
      theme
    };

    const files = generateMobileApp(spec);
    setGeneratedFiles(files);
    setGenerating(false);
    setStep('preview');
  };

  const handleDownload = async () => {
    const zip = new JSZip();
    const folder = zip.folder(packageName);

    if (!folder) return;

    generatedFiles.forEach(file => {
      folder.file(file.path, file.content);
    });

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${packageName}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrevious = () => {
    const currentIndex = STEPS.indexOf(step);
    if (currentIndex > 0) {
      setStep(STEPS[currentIndex - 1]);
    }
  };

  const handleNext = () => {
    const currentIndex = STEPS.indexOf(step);
    if (currentIndex < STEPS.length - 1) {
      setStep(STEPS[currentIndex + 1]);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <MobileAppHeader onClose={onClose} />

        <StepNavigation
          currentStep={step}
          onStepChange={setStep}
          canAccessPreview={generatedFiles.length > 0}
        />

        <div className="flex-1 overflow-y-auto p-6">
          {step === 'config' && (
            <ConfigStep
              framework={framework}
              appName={appName}
              packageName={packageName}
              odooUrl={odooUrl}
              odooDatabase={odooDatabase}
              models={moduleSpec.models}
              onFrameworkChange={setFramework}
              onAppNameChange={setAppName}
              onPackageNameChange={setPackageName}
              onOdooUrlChange={setOdooUrl}
              onOdooDatabaseChange={setOdooDatabase}
            />
          )}

          {step === 'features' && (
            <FeaturesStep
              features={features}
              onToggleFeature={toggleFeature}
            />
          )}

          {step === 'theme' && (
            <ThemeStep
              theme={theme}
              onThemeChange={setTheme}
            />
          )}

          {step === 'preview' && (
            <PreviewStep
              files={generatedFiles}
              framework={framework}
            />
          )}
        </div>

        <FooterActions
          currentStep={step}
          generating={generating}
          onClose={onClose}
          onPrevious={handlePrevious}
          onNext={handleNext}
          onGenerate={handleGenerate}
          onDownload={handleDownload}
        />
      </div>
    </div>
  );
}
