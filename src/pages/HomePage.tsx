import React from 'react';
import {
  Package,
  Upload,
  FileText,
  GitBranch,
  Smartphone,
  BookOpen,
  TestTube,
  ArrowRight,
} from 'lucide-react';
import { useUI } from '../contexts/UIContext';

export function HomePage() {
  const { setAppMode } = useUI();

  const features = [
    {
      icon: Package,
      title: 'Create Module',
      description: 'Generate complete Odoo modules from specifications',
      mode: 'generator' as const,
      gradient: 'from-blue-500 to-cyan-500',
    },
    {
      icon: GitBranch,
      title: 'Migration Tool',
      description: 'Migrate modules between Odoo versions',
      mode: 'migration' as const,
      gradient: 'from-purple-500 to-pink-500',
    },
    {
      icon: TestTube,
      title: 'Module Simulator',
      description: 'Test and validate your modules',
      mode: 'simulator' as const,
      gradient: 'from-green-500 to-emerald-500',
    },
    {
      icon: FileText,
      title: 'CDC Generator',
      description: 'Generate technical specifications',
      mode: 'cdc' as const,
      gradient: 'from-orange-500 to-amber-500',
    },
    {
      icon: BookOpen,
      title: 'Knowledge Base',
      description: 'Browse Odoo documentation and resources',
      mode: 'knowledge' as const,
      gradient: 'from-indigo-500 to-blue-500',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-white mb-4">
            Welcome to Odoo Module Generator
          </h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Create, migrate, and manage Odoo modules with AI-powered tools.
            Support for Odoo 17.0, 18.0, and 19.0.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {features.map((feature) => (
            <button
              key={feature.mode}
              onClick={() => setAppMode(feature.mode)}
              className="group relative bg-white rounded-xl p-8 shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-1"
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 rounded-xl transition-opacity`}
              />
              <div className="relative">
                <div
                  className={`w-16 h-16 bg-gradient-to-br ${feature.gradient} rounded-lg flex items-center justify-center mb-4`}
                >
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 mb-4">{feature.description}</p>
                <div className="flex items-center text-blue-600 font-semibold">
                  Get Started
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="bg-white rounded-xl p-8 shadow-xl">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Key Features
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Package className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  AI-Powered Generation
                </h3>
                <p className="text-gray-600 text-sm">
                  Extract module specifications from documents and generate
                  complete code
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <GitBranch className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  Version Control
                </h3>
                <p className="text-gray-600 text-sm">
                  Track changes, compare versions, and manage module evolution
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <TestTube className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  Validation & Testing
                </h3>
                <p className="text-gray-600 text-sm">
                  Comprehensive validation with auto-fix suggestions
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <BookOpen className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">
                  Knowledge Base
                </h3>
                <p className="text-gray-600 text-sm">
                  Access comprehensive Odoo documentation and best practices
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
