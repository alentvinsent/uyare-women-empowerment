import React, { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { fetchCurrentOfficerProfile, signOutOfficer } from './lib/authService';
import { saveEntrepreneurSurvey } from './lib/recordsService';
import { supabase } from './lib/supabase';
import { AdminDashboardScreen } from './screens/AdminDashboardScreen';
import { LoginScreen } from './screens/LoginScreen';
import { PersonDetailsScreen } from './screens/PersonDetailsScreen';
import { UuidSearchScreen } from './screens/UuidSearchScreen';
import {
  AppScreen,
  AttendanceStatus,
  EntrepreneurRecord,
  SessionOfficer,
  SurveyResponses,
} from './types';

export const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<SessionOfficer | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [screen, setScreen] = useState<AppScreen>('login');
  const [selectedRecord, setSelectedRecord] = useState<EntrepreneurRecord | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      try {
        const officer = await fetchCurrentOfficerProfile();
        if (!isMounted) return;
        if (officer) {
          setCurrentUser(officer);
          setScreen(officer.role === 'admin' ? 'admin-dashboard' : 'uuid-search');
        }
      } finally {
        if (isMounted) setAuthLoading(false);
      }
    }

    restoreSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
        setSelectedRecord(null);
        setScreen('login');
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleLoginSuccess = (officer: SessionOfficer) => {
    setCurrentUser(officer);
    setSelectedRecord(null);
    setScreen(officer.role === 'admin' ? 'admin-dashboard' : 'uuid-search');
  };

  const handleLogout = async () => {
    await signOutOfficer();
    setCurrentUser(null);
    setSelectedRecord(null);
    setScreen('login');
  };

  const handleNavigateHome = () => {
    if (!currentUser) {
      setScreen('login');
      return;
    }
    setSelectedRecord(null);
    setScreen(currentUser.role === 'admin' ? 'admin-dashboard' : 'uuid-search');
  };

  const handleOpenRecord = (record: EntrepreneurRecord) => {
    setSelectedRecord(record);
    setScreen('person-details');
  };

  const handleSaveRecord = async (
    recordId: string,
    attendanceStatus: AttendanceStatus,
    survey: SurveyResponses
  ) => {
    const updated = await saveEntrepreneurSurvey(recordId, attendanceStatus, survey);
    setSelectedRecord(updated);
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7FAF9] text-sm font-medium text-slate-600">
        Checking session...
      </div>
    );
  }

  if (!currentUser || screen === 'login') {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FAF9]">
      <Navbar
        currentUser={currentUser}
        onLogout={handleLogout}
        onNavigateHome={handleNavigateHome}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {screen === 'uuid-search' && (
          <UuidSearchScreen onSelectRecord={handleOpenRecord} />
        )}

        {screen === 'admin-dashboard' && currentUser.role === 'admin' && (
          <AdminDashboardScreen onSelectRecord={handleOpenRecord} />
        )}

        {screen === 'person-details' && selectedRecord && (
          <PersonDetailsScreen
            record={selectedRecord}
            backLabel={
              currentUser.role === 'admin' ? 'Back to dashboard' : 'Back to search'
            }
            onBack={handleNavigateHome}
            onSave={handleSaveRecord}
          />
        )}
      </main>
    </div>
  );
};

export default App;
