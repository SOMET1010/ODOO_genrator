import React from 'react';
import AppProvider from './contexts/AppProvider';
import AppHeader from './components/layout/AppHeader';
import AuthModal from './components/AuthModal';
import UserProfile from './components/UserProfile';
import RoleManagement from './components/RoleManagement';
import HomePage from './pages/HomePage';
import GeneratorPage from './pages/GeneratorPage';
import MigrationPage from './pages/MigrationPage';
import SimulatorPage from './pages/SimulatorPage';
import CDCPage from './pages/CDCPage';
import KnowledgePage from './pages/KnowledgePage';
import { useUI } from './contexts/UIContext';

function AppContent() {
  const {
    appMode,
    authModalOpen,
    profileModalOpen,
    roleManagementModalOpen,
    setAuthModalOpen,
    setProfileModalOpen,
    setRoleManagementModalOpen,
  } = useUI();

  const renderPage = () => {
    switch (appMode) {
      case 'home':
        return <HomePage />;
      case 'generator':
        return <GeneratorPage />;
      case 'migration':
        return <MigrationPage />;
      case 'simulator':
        return <SimulatorPage />;
      case 'cdc':
        return <CDCPage />;
      case 'knowledge':
        return <KnowledgePage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {appMode !== 'home' && <AppHeader />}
      {renderPage()}

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />

      <UserProfile
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
      />

      <RoleManagement
        isOpen={roleManagementModalOpen}
        onClose={() => setRoleManagementModalOpen(false)}
      />
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
