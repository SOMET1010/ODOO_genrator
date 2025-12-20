import React, { ReactNode } from 'react';
import { AuthProvider } from './AuthContext';
import { ModuleProvider } from './ModuleContext';
import { ProjectProvider } from './ProjectContext';
import { UIProvider } from './UIContext';
import ErrorBoundary from '../components/ErrorBoundary';

interface AppProviderProps {
  children: ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <UIProvider>
          <ProjectProvider>
            <ModuleProvider>
              {children}
            </ModuleProvider>
          </ProjectProvider>
        </UIProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default AppProvider;
