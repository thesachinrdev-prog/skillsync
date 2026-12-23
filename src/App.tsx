import React, { useState } from 'react';
import { api, setAuthToken } from './lib/api.ts';
import type { StudentPublic } from '../shared/types.ts';
import { ThemeProvider, ToastProvider, useToast } from './components/Providers.tsx';
import { LandingPage } from './components/LandingPage.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { StudentShell } from './components/student/StudentShell.tsx';
import { AdminDashboard } from './components/admin/AdminDashboard.tsx';

function AppContent() {
  const { notify } = useToast();
  const [user, setUser] = useState<StudentPublic | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'login' | 'register' | 'admin'>('login');

  const handleOpenAuth = (tab: 'login' | 'register' | 'admin') => {
    setAuthTab(tab);
    setAuthOpen(true);
  };

  const handleDemoStudent = async () => {
    try {
      const res = await api.demoStudentLogin();
      setAuthToken(res.token);
      setUser(res.user);
      notify(`Signed in as ${res.user.name}.`);
    } catch (err) {
      notify((err as Error).message, 'error');
    }
  };

  const handleAuthSuccess = (signedInUser: StudentPublic) => {
    setUser(signedInUser);
    setAuthOpen(false);
    notify(`Welcome, ${signedInUser.name}.`);
  };

  const handleLogout = () => {
    setAuthToken(null);
    setUser(null);
    notify('You have been signed out.');
  };

  if (user?.role === 'admin') {
    return <AdminDashboard onLogout={handleLogout} />;
  }

  if (user?.role === 'student') {
    return <StudentShell onLogout={handleLogout} />;
  }

  return (
    <>
      <LandingPage
        onOpenAuth={handleOpenAuth}
        onDemoStudent={handleDemoStudent}
      />
      <AuthModal
        open={authOpen}
        initialTab={authTab}
        onClose={() => setAuthOpen(false)}
        onSuccess={handleAuthSuccess}
      />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </ThemeProvider>
  );
}
