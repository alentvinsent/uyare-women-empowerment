import React, { useState } from 'react';
import { ArrowRight, ClipboardCheck, Eye, EyeOff, ShieldCheck, Users } from 'lucide-react';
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
    subtitle: 'Academic & Research Lead',
    logo: collabIimkLogo,
  },
  {
    name: 'Kudumbashree',
    shortLabel: 'Kudumbashree',
    subtitle: 'Community Network',
    logo: collabKudumbashreeLogo,
  },
  {
    name: 'EDS',
    shortLabel: 'EDS',
    subtitle: 'Partner Organization',
    logo: collabEdsLogo,
  },
  {
    name: 'Manappuram Foundation',
    shortLabel: 'Manappuram Foundation',
    subtitle: 'CSR Partner',
    logo: collabManappuramLogo,
  },
] as const;

const HERO_HIGHLIGHTS = [
  { icon: ShieldCheck, label: 'Role-Based Access' },
  { icon: ClipboardCheck, label: 'Attendance & Survey' },
  { icon: Users, label: 'Panchayat Tracking' },
] as const;

interface LoginScreenProps {
  onLoginSuccess: (officer: SessionOfficer) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [userIdInput, setUserIdInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePrimarySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!userIdInput.trim() || !passwordInput) {
      setErrorMessage('Please enter both your User ID and password.');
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
      <aside className="relative flex flex-col items-center overflow-hidden bg-brand-deep px-6 py-6 text-white sm:px-10 sm:py-7 lg:px-12 lg:py-6 xl:py-8">
        {/* Subtle decorative background rings */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-1/2 h-[360px] w-[360px] -translate-y-1/2 rounded-full border border-white/[0.07]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-36 top-1/2 h-[500px] w-[500px] -translate-y-1/2 rounded-full border border-white/[0.05]"
        />

        <div className="relative z-10 flex w-full max-w-xl flex-1 flex-col items-center justify-between gap-3 text-center sm:items-start sm:text-left xl:gap-5">
          {/* Brand Logo */}
          <div className="flex flex-col items-center gap-2 text-center sm:flex-row sm:gap-3 sm:text-left">
            <img
              src={uyareLogo}
              alt="Uyare logo"
              className="h-12 w-12 shrink-0 rounded-full object-cover shadow-md ring-2 ring-white/25 sm:h-10 sm:w-10 xl:h-11 xl:w-11"
            />
            <div className="text-center sm:text-left">
              <p className="pb-1 text-base font-bold leading-tight tracking-tight text-white sm:pb-0 xl:text-lg">
                Uyare
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-hero-eyebrow/85">
                An IIMK Research Project
              </p>
            </div>
          </div>

          {/* Middle Hero Content */}
          <div className="my-auto w-full space-y-2 xl:space-y-2.5">
            <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.08] px-2.5 py-0.5 text-[10.5px] font-semibold tracking-wide text-brand-hero-eyebrow">
              Field Operations &amp; Survey Portal
            </span>

            <h1 className="max-w-md text-2xl font-bold leading-[1.15] tracking-tight text-white sm:text-3xl lg:text-[30px] xl:text-[34px]">
              Every voice heard.
              <br />
              Every visit counted.
            </h1>

            <p className="max-w-md text-[12.5px] leading-snug text-brand-hero-body/85 xl:text-[13.5px]">
              A secure workspace for field teams to record attendance and capture meaningful
              feedback from women entrepreneurs.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-0.5 sm:justify-start">
              {HERO_HIGHLIGHTS.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.07] px-2 py-0.5 text-[10px] font-medium text-brand-hero-body/90 xl:px-2.5 xl:py-1 xl:text-[10.5px]"
                >
                  <Icon className="h-3 w-3 text-brand-hero-eyebrow" />
                  <span>{label}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Bottom Collaborations */}
          <div className="w-full space-y-1.5 xl:space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-hero-eyebrow/75">
                In Collaboration With
              </span>
              <span className="h-px flex-1 bg-white/15" />
            </div>

            <div className="grid grid-cols-2 gap-2.5 xl:gap-3">
              {COLLABORATIONS.map((partner) => (
                <div
                  key={partner.shortLabel}
                  className="flex flex-col justify-between overflow-hidden rounded-xl bg-surface px-3 py-2 shadow-lg shadow-black/15 ring-1 ring-white/10 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl sm:px-3.5 sm:py-2"
                >
                  <div className="flex h-11 items-center justify-center sm:h-12 xl:h-14">
                    <img
                      src={partner.logo}
                      alt={partner.name}
                      title={partner.name}
                      className="h-full w-auto max-w-full object-contain"
                    />
                  </div>
                  <div className="mt-1 border-t border-slate-100 pt-1 text-center">
                    <p className="truncate text-[11px] font-semibold leading-tight text-slate-800">
                      {partner.shortLabel}
                    </p>
                    <p className="truncate text-[9.5px] leading-tight text-slate-500">
                      {partner.subtitle}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Right Sign-in Form Panel */}
      <main className="flex flex-col items-center justify-center bg-canvas px-6 py-10 sm:px-12 lg:px-14 lg:py-12">
        <div className="w-full max-w-[360px]">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand">
            Welcome Back
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px] sm:leading-tight">
            Sign in to continue
          </h2>
          <p className="mt-1 text-[13px] text-slate-500">
            Enter your authorized account credentials.
          </p>

          <form onSubmit={handlePrimarySubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-user-id"
                className="mb-1.5 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-600"
              >
                User ID
              </label>
              <input
                id="login-user-id"
                type="text"
                value={userIdInput}
                onChange={(e) => setUserIdInput(e.target.value)}
                placeholder="Enter your user ID"
                autoComplete="username"
                disabled={isSubmitting}
                className="w-full rounded-lg border border-slate-300/85 bg-surface px-3.5 py-[7.5px] text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-600"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  disabled={isSubmitting}
                  className="w-full rounded-lg border border-slate-300/85 bg-surface py-[7.5px] pl-3.5 pr-10 text-[13px] text-slate-900 placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  disabled={isSubmitting}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 flex items-center rounded-r-lg px-3 text-slate-400 transition hover:text-slate-600 focus:outline-none focus-visible:text-brand focus-visible:ring-2 focus-visible:ring-brand/25 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="!mt-5 rounded-lg border border-status-danger-border/80 bg-status-danger-soft px-3.5 py-2.5 text-xs font-medium leading-snug text-status-danger-text"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-brand-hover focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                errorMessage ? '!mt-5' : ''
              }`}
            >
              <span>{isSubmitting ? 'Signing in...' : 'Login'}</span>
              {!isSubmitting && <ArrowRight className="h-3.5 w-3.5" />}
            </button>
          </form>

          {/* User Fallback Access Trigger */}
          {/* <div className="mt-5 text-center">
            <button
              type="button"
              onClick={() => {
                setShowFallback((prev) => !prev);
                setFallbackError('');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand underline decoration-brand/50 underline-offset-4 transition hover:text-brand-deep"
            >
              <span>User fallback access</span>
            </button>

            {showFallback && (
              <div className="mt-4 rounded-2xl border border-slate-200 bg-surface p-4 text-left shadow-sm">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <KeyRound className="h-4 w-4 text-brand" />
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
                  className="mb-3 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/15"
                />

                {fallbackError && (
                  <p className="mb-3 text-xs font-medium text-status-danger">{fallbackError}</p>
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
                    className="rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white transition hover:bg-brand-hover"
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
