import React, { useEffect, useMemo, useState } from 'react';
import { Navbar } from './components/Navbar';
import { createAuthUsers, createInitialRecords } from './data/mockData';
import { AdminDashboardScreen } from './screens/AdminDashboardScreen';
import { LoginScreen } from './screens/LoginScreen';
import { PersonDetailsScreen } from './screens/PersonDetailsScreen';
import { UuidSearchScreen } from './screens/UuidSearchScreen';
import {
  AppScreen,
  AttendanceStatus,
  AuthUser,
  EntrepreneurRecord,
  SurveyResponses,
} from './types';

const STORAGE_KEY_RECORDS = 'udyamtrack_records_v1';

function loadInitialRecords(): EntrepreneurRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_RECORDS);
    if (raw) {
      const parsed = JSON.parse(raw) as EntrepreneurRecord[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to fresh mock records if storage is unavailable
  }
  return createInitialRecords(1500);
}

export const App: React.FC = () => {
  const authUsers = useMemo(() => createAuthUsers(), []);
  const [records, setRecords] = useState<EntrepreneurRecord[]>(() => loadInitialRecords());
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [screen, setScreen] = useState<AppScreen>('login');
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_RECORDS, JSON.stringify(records));
    } catch {
      // Ignore storage quota errors in preview environments
    }
  }, [records]);

  const handleLoginSuccess = (user: AuthUser) => {
    setCurrentUser(user);
    setSelectedRecordId(null);
    setScreen(user.role === 'admin' ? 'admin-dashboard' : 'uuid-search');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setSelectedRecordId(null);
    setScreen('login');
  };

  const handleNavigateHome = () => {
    if (!currentUser) {
      setScreen('login');
      return;
    }
    setSelectedRecordId(null);
    setScreen(currentUser.role === 'admin' ? 'admin-dashboard' : 'uuid-search');
  };

  const handleOpenRecord = (recordId: string) => {
    setSelectedRecordId(recordId);
    setScreen('person-details');
  };

  const handleSaveRecord = (
    recordId: string,
    attendanceStatus: AttendanceStatus,
    survey: SurveyResponses
  ) => {
    if (!currentUser) return;
    const timestamp = new Date().toISOString();

    setRecords((prev) =>
      prev.map((rec) =>
        rec.id === recordId
          ? {
              ...rec,
              attendanceStatus,
              survey,
              audit: {
                updatedByUserId: currentUser.id,
                updatedAt: timestamp,
              },
            }
          : rec
      )
    );
  };

  const selectedRecord = useMemo(
    () => records.find((r) => r.id === selectedRecordId) ?? null,
    [records, selectedRecordId]
  );

  if (!currentUser || screen === 'login') {
    return <LoginScreen users={authUsers} onLoginSuccess={handleLoginSuccess} />;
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
          <UuidSearchScreen records={records} onSelectRecord={handleOpenRecord} />
        )}

        {screen === 'admin-dashboard' && currentUser.role === 'admin' && (
          <AdminDashboardScreen records={records} onSelectRecord={handleOpenRecord} />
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
