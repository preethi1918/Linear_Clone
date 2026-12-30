import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { TrinexProvider, useTrinex } from './context/TrinexContext';
import { AppShell } from './components/layout/AppShell';
import { CommandPalette } from './components/layout/CommandPalette';
import { CreateIssueModal } from './components/issues/CreateIssueModal';
import { IssueDetailDrawer } from './components/issues/IssueDetailDrawer';
import { LoginPage, SignupPage, ForgotPasswordPage } from './pages/AuthPages';
import { OverviewPage } from './pages/OverviewPage';
import { MyIssuesPage } from './pages/MyIssuesPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ViewsPage } from './pages/ViewsPage';
import { CyclesPage } from './pages/CyclesPage';
import { TeamPage } from './pages/TeamPage';
import { SettingsPage } from './pages/SettingsPage';

function ProtectedWorkspace() {
  const { currentUser, authReady } = useTrinex();

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] dark:bg-[#0B1120]">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" />
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<OverviewPage />} />
        <Route path="/my-issues" element={<MyIssuesPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:projectId" element={<ProjectDetailPage />} />
        <Route path="/views" element={<ViewsPage />} />
        <Route path="/cycles" element={<CyclesPage />} />
        <Route path="/team" element={<TeamPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <CreateIssueModal />
      <IssueDetailDrawer />
      <CommandPalette />
    </AppShell>
  );
}

function PublicOnly({ children }: { children: React.ReactNode }) {
  const { currentUser, authReady } = useTrinex();
  if (!authReady) return null;
  if (currentUser) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <TrinexProvider>
          <BrowserRouter>
            <Routes>
              <Route
                path="/login"
                element={
                  <PublicOnly>
                    <LoginPage />
                  </PublicOnly>
                }
              />
              <Route
                path="/signup"
                element={
                  <PublicOnly>
                    <SignupPage />
                  </PublicOnly>
                }
              />
              <Route
                path="/forgot-password"
                element={
                  <PublicOnly>
                    <ForgotPasswordPage />
                  </PublicOnly>
                }
              />
              <Route path="/*" element={<ProtectedWorkspace />} />
            </Routes>
          </BrowserRouter>
        </TrinexProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
