import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import collabEdsLogo from '../assets/collab-eds.png';
import collabIimkLogo from '../assets/collab-iimk.png';
import collabKudumbashreeLogo from '../assets/collab-kudumbashree.png';
import collabManappuramLogo from '../assets/collab-manappuram.png';
import uyareLogo from '../assets/uyare-logo.png';
import { signInOfficer } from '../lib/authService';
import { SessionOfficer } from '../types';

const COLLABORATIONS = [
  {
    name: 'Indian Institute of Management Kozhikode',
    shortLabel: 'IIM Kozhikode',
    logo: collabIimkLogo,
  },
  {
    name: 'Kudumbashree',
    shortLabel: 'Kudumbashree',
    logo: collabKudumbashreeLogo,
  },
  {
    name: 'EDS',
    shortLabel: 'EDS',
    logo: collabEdsLogo,
  },
  {
    name: 'Manappuram Foundation',
    shortLabel: 'Manappuram Foundation',
    logo: collabManappuramLogo,
  },
] as const;

interface LoginScreenProps {
  onLoginSuccess: (officer: SessionOfficer) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [userIdInput, setUserIdInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePrimarySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!userIdInput.trim() || !passwordInput) {
      setErrorMessage('Please enter both your Unique ID and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const officer = await signInOfficer(userIdInput, passwordInput);
      onLoginSuccess(officer);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to sign in. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Left Hero Panel */}
      <aside className="relative flex flex-col justify-between overflow-hidden bg-[#084C3E] px-8 py-10 text-white sm:px-12 lg:px-14 lg:py-12">
        {/* Decorative concentric rings */}
        <div className="pointer-events-none absolute -bottom-28 -left-24 h-96 w-96 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-16 -left-12 h-72 w-72 rounded-full border border-white/10" />

        {/* Brand & Collaborations */}
        <div className="relative z-10 space-y-5">
          {/* Logo */}
          <div className="flex items-center gap-3.5">
            <img
              src={uyareLogo}
              alt="Uyare logo"
              className="h-14 w-14 shrink-0 rounded-full object-cover shadow-md ring-2 ring-white/25"
            />
            <div>
              <p className="text-lg font-bold leading-tight tracking-tight text-white">Uyare</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-200/80">
                An IIMK Research Project
              </p>
            </div>
          </div>

          {/* Collaborations */}
          <div className="max-w-xl">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-100/85">
              In Collaboration With
            </p>
            <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
              {COLLABORATIONS.map((partner) => (
                <div
                  key={partner.shortLabel}
                  title={partner.name}
                  className="flex h-24 items-center justify-center rounded-2xl bg-white px-4 py-2.5 shadow-md ring-1 ring-white/30 transition-shadow hover:shadow-lg sm:h-28"
                >
                  <img
                    src={partner.logo}
                    alt={partner.name}
                    className="max-h-full max-w-full w-auto object-contain"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Hero Copy */}
        <div className="relative z-10 my-8 max-w-md lg:my-6">
          <div className="mb-6 h-1 w-10 rounded-full bg-amber-400" />
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.15]">
            Every visit counted.
            <br />
            Every voice heard.
          </h1>
          <p className="mt-5 text-sm leading-relaxed text-emerald-100/80 sm:text-base">
            A secure workspace for field teams to record attendance and capture meaningful
            feedback from entrepreneurs.
          </p>
        </div>

        {/* Footer Note */}
        <p className="relative z-10 text-xs text-emerald-200/60">
          Secure access &bull; Authorized personnel only
        </p>
      </aside>

      {/* Right Sign-in Form Panel */}
      <main className="flex flex-col items-center justify-center bg-[#F7FAF9] px-6 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0D6E5C]">
            Welcome Back
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Sign in to continue
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            Enter your authorized account credentials.
          </p>

                    <form onSubmit={handlePrimarySubmit} className="mt-8 space-y-5">
            <div>
              <label
                htmlFor="login-user-id"
                className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-600"
              >
                Unique ID
              </label>
              <input
                id="login-user-id"
                type="text"
                value={userIdInput}
                onChange={(e) => setUserIdInput(e.target.value)}
                placeholder="Enter your unique ID (e.g. officer-1)"
                autoComplete="username"
                disabled={isSubmitting}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0D6E5C] focus:outline-none focus:ring-2 focus:ring-[#0D6E5C]/15 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-600"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                disabled={isSubmitting}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0D6E5C] focus:outline-none focus:ring-2 focus:ring-[#0D6E5C]/15 disabled:opacity-60"
              />
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200/80 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0D6E5C] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#095547] focus:outline-none focus:ring-2 focus:ring-[#0D6E5C] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{isSubmitting ? 'Signing in...' : 'Login'}</span>
              {!isSubmitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          {/* Subtle Demo Access Box */}
          <div className="mt-4 rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-center text-xs text-slate-500">
            <span className="font-semibold text-slate-700">Demo access:</span>{' '}
            <code className="text-slate-600">admin</code> /{' '}
            <code className="text-slate-600">admin123</code> &nbsp;or&nbsp;{' '}
            <code className="text-slate-600">user</code> /{' '}
            <code className="text-slate-600">user123</code>
          </div>

          {/* User Fallback Access Trigger */}
          {/* <div className="mt-5 text-center">
            <button
              type="button"
              onClick={() => {
                setShowFallback((prev) => !prev);
                setFallbackError('');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D6E5C] underline decoration-[#0D6E5C]/50 underline-offset-4 transition hover:text-[#084C3E]"
            >
              <span>User fallback access</span>
            </button>

            {showFallback && (
              <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <KeyRound className="h-4 w-4 text-[#0D6E5C]" />
                  <span>Fallback OTP Verification</span>
                </div>

                <input
                  id="fallback-otp"
                  type="text"
                  inputMode="numeric"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  placeholder="Enter OTP code (optional for preview)"
                  aria-label="One-Time Password"
                  className="mb-3 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0D6E5C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D6E5C]/15"
                />

                {fallbackError && (
                  <p className="mb-3 text-xs font-medium text-rose-600">{fallbackError}</p>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleFallbackAccess('admin')}
                    className="rounded-lg border border-slate-200 bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
                  >
                    Admin OTP
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFallbackAccess('user')}
                    className="rounded-lg bg-[#0D6E5C] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#095547]"
                  >
                    User OTP
                  </button>
                </div>
              </div>
            )}
          </div> */}
        </div>
      </main>
    </div>
  );
};
