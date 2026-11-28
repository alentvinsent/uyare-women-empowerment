import React from 'react';
import { LogOut } from 'lucide-react';
import uyareLogo from '../assets/uyare-logo.png';
import { SessionOfficer } from '../types';

interface NavbarProps {
  currentUser: SessionOfficer;
  onLogout: () => void;
  onNavigateHome: () => void;
}

function getInitials(label: string): string {
  const parts = label.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return label.slice(0, 2).toUpperCase();
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onLogout,
  onNavigateHome,
}) => {
  const isAdmin = currentUser.role === 'admin';
  const roleTitle = currentUser.officerName || (isAdmin ? 'Administrator' : 'Field Officer');
  const initials = getInitials(roleTitle);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
        <button
          type="button"
          onClick={onNavigateHome}
          className="flex min-w-0 items-center gap-2.5 text-left focus:outline-none sm:gap-3"
        >
          <img
            src={uyareLogo}
            alt="Uyare logo"
            className="h-9 w-9 shrink-0 rounded-full object-cover shadow-sm ring-1 ring-slate-200/80 sm:h-10 sm:w-10"
          />
          <div className="min-w-0">
            <p className="text-sm font-bold leading-tight text-slate-900 sm:text-[15px]">
              Uyare
            </p>
            <p className="truncate text-[9px] font-semibold uppercase tracking-[0.06em] text-slate-400 sm:text-[10px] sm:tracking-[0.14em]">
              An IIMK Research Project
            </p>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-4">
          <div className="flex items-center gap-2.5">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold leading-tight text-slate-800">{roleTitle}</p>
              <p className="font-mono text-[11px] text-slate-400">{currentUser.uniqueId}</p>
            </div>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-brand/30 bg-brand-soft text-xs font-bold text-brand">
              {initials}
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:px-2.5 sm:text-sm"
          >
            <LogOut className="h-4 w-4 shrink-0 text-slate-500" />
            <span>Log out</span>
          </button>
        </div>
      </div>
    </header>
  );
};
