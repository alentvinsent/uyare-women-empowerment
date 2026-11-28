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
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <button
          type="button"
          onClick={onNavigateHome}
          className="flex items-center gap-3 text-left focus:outline-none"
        >
          <img
            src={uyareLogo}
            alt="Uyare logo"
            className="h-10 w-10 shrink-0 rounded-full object-cover shadow-sm ring-1 ring-slate-200/80"
          />
          <div>
            <p className="text-sm font-bold leading-tight text-slate-900 sm:text-[15px]">
              Uyare
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
             An IIMK Research Project
            </p>
          </div>
        </button>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-2.5">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold leading-tight text-slate-800">{roleTitle}</p>
              <p className="font-mono text-[11px] text-slate-400">{currentUser.uniqueId}</p>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E6F4F1] text-xs font-bold text-[#0D6E5C]">
              {initials}
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:text-sm"
          >
            <LogOut className="h-4 w-4 text-slate-500" />
            <span>Log out</span>
          </button>
        </div>
      </div>
    </header>
  );
};
