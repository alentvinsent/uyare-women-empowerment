import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { SURVEY_QUESTIONS } from '../data/mockData';
import { getAttendanceStatusLabel } from '../lib/attendanceLabels';
import {
  AttendanceStatus,
  EntrepreneurRecord,
  SurveyAnswerOption,
  SurveyQuestionKey,
  SurveyResponses,
} from '../types';

interface PersonDetailsScreenProps {
  record: EntrepreneurRecord;
  backLabel: string;
  onBack: () => void;
  onSave: (
    recordId: string,
    attendanceStatus: AttendanceStatus,
    survey: SurveyResponses
  ) => Promise<void>;
}

function formatAuditTimestamp(isoString: string): string {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}, ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export const PersonDetailsScreen: React.FC<PersonDetailsScreenProps> = ({
  record,
  backLabel,
  onBack,
  onSave,
}) => {
  const [attendanceStatus, setAttendanceStatus] = useState<AttendanceStatus>(
    record.attendanceStatus
  );
  const [survey, setSurvey] = useState<SurveyResponses>(record.survey);
  const [validationError, setValidationError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setAttendanceStatus(record.attendanceStatus);
    setSurvey(record.survey);
    setValidationError('');
    setSaveError('');
    setSaveSuccess(false);
  }, [record]);

  const handleAnswerChange = (key: SurveyQuestionKey, answer: SurveyAnswerOption) => {
    setSaveSuccess(false);
    setValidationError('');
    setSurvey((prev) => ({
      ...prev,
      [key]: {
        answer,
        otherText: answer === 'Other' ? prev[key].otherText : '',
      },
    }));
  };

  const handleOtherTextChange = (key: SurveyQuestionKey, text: string) => {
    setSaveSuccess(false);
    setValidationError('');
    setSurvey((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        otherText: text,
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(false);
    setSaveError('');

    for (const q of SURVEY_QUESTIONS) {
      const response = survey[q.key];
      if (!response.answer) {
        setValidationError(`Please answer Q${q.number} before submitting.`);
        return;
      }
      if (response.answer === 'Other' && !response.otherText.trim()) {
        setValidationError(`Please enter details for Q${q.number} ("Other" selected).`);
        return;
      }
    }

    const sanitizedSurvey: SurveyResponses = {
      q1: {
        answer: survey.q1.answer,
        otherText: survey.q1.answer === 'Other' ? survey.q1.otherText.trim() : '',
      },
      q2: {
        answer: survey.q2.answer,
        otherText: survey.q2.answer === 'Other' ? survey.q2.otherText.trim() : '',
      },
      q3: {
        answer: survey.q3.answer,
        otherText: survey.q3.answer === 'Other' ? survey.q3.otherText.trim() : '',
      },
      q4: {
        answer: survey.q4.answer,
        otherText: survey.q4.answer === 'Other' ? survey.q4.otherText.trim() : '',
      },
      q5: {
        answer: survey.q5.answer,
        otherText: survey.q5.answer === 'Other' ? survey.q5.otherText.trim() : '',
      },
    };

    setValidationError('');
    setIsSaving(true);
    try {
      await onSave(record.id, attendanceStatus, sanitizedSurvey);
      setSaveSuccess(true);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Failed to save changes. Please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-24">
      {/* Back Link */}
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 transition hover:text-slate-900 sm:text-sm"
      >
        <ChevronLeft className="h-4 w-4" />
        <span>{backLabel}</span>
      </button>

      {/* Top Record Header */}
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand">
            Person Record
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {record.entrepreneurName}
          </h1>
          <p className="mt-1 font-mono text-xs text-slate-400">{record.id}</p>
        </div>

        {record.audit.updatedAt && (
          <p className="text-xs text-slate-400">
            Last updated {formatAuditTimestamp(record.audit.updatedAt)}
            {record.audit.updatedByUserId ? ` · ${record.audit.updatedByUserId}` : ''}
          </p>
        )}
      </div>

      {/* Profile Details Card (All 9 fields in 3-col grid) */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-surface shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-sm font-bold text-slate-900">Profile details</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Personal and enterprise information
          </p>
        </div>

        <dl className="grid grid-cols-1 gap-x-8 gap-y-5 px-6 py-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
              Entrepreneur Name
            </dt>
            <dd className="mt-1 text-xs font-semibold text-slate-800 sm:text-sm">
              {record.entrepreneurName}
            </dd>
          </div>

          <div>
            <dt className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
              Person ID (UUID)
            </dt>
            <dd className="mt-1 break-all font-mono text-xs font-semibold text-slate-800">
              {record.id}
            </dd>
          </div>

          <div>
            <dt className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
              Panchayat Name
            </dt>
            <dd className="mt-1 text-xs font-semibold text-slate-800 sm:text-sm">
              {record.panchayatName}
            </dd>
          </div>

          <div>
            <dt className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
              Panchayat ID
            </dt>
            <dd className="mt-1 font-mono text-xs font-semibold text-slate-800 sm:text-sm">
              {record.panchayatId}
            </dd>
          </div>

          <div>
            <dt className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
              Home Address
            </dt>
            <dd className="mt-1 text-xs font-semibold text-slate-800 sm:text-sm">
              {record.homeAddress}
            </dd>
          </div>

          <div>
            <dt className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
              Personal Phone
            </dt>
            <dd className="mt-1 text-xs font-semibold text-slate-800 sm:text-sm">
              {record.personalPhone}
            </dd>
          </div>

          <div>
            <dt className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
              Enterprise Name
            </dt>
            <dd className="mt-1 text-xs font-semibold text-slate-800 sm:text-sm">
              {record.enterpriseName}
            </dd>
          </div>

          <div>
            <dt className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
              Enterprise Address
            </dt>
            <dd className="mt-1 text-xs font-semibold text-slate-800 sm:text-sm">
              {record.enterpriseAddress}
            </dd>
          </div>

          <div>
            <dt className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
              Enterprise Phone
            </dt>
            <dd className="mt-1 text-xs font-semibold text-slate-800 sm:text-sm">
              {record.enterprisePhone}
            </dd>
          </div>
        </dl>
      </section>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Attendance Selector Card */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-surface shadow-sm">
          <div className="border-b border-slate-100 px-6 py-4">
            <h2 className="text-sm font-bold text-slate-900">Attendance</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Mark session attendance status for this entrepreneur
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 px-6 py-5">
            <button
              type="button"
              onClick={() => {
                setAttendanceStatus('Attended');
                setSaveSuccess(false);
              }}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                attendanceStatus === 'Attended'
                  ? 'border-brand bg-brand-soft text-brand'
                  : 'border-slate-200 bg-surface text-slate-600 hover:bg-slate-50'
              }`}
            >
              <UserCheck className="h-4 w-4 shrink-0" />
              <span>{getAttendanceStatusLabel('Attended')}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAttendanceStatus('Not Attended');
                setSaveSuccess(false);
              }}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                attendanceStatus === 'Not Attended'
                  ? 'border-status-warning-border bg-status-warning-soft text-status-warning-strong'
                  : 'border-slate-200 bg-surface text-slate-600 hover:bg-slate-50'
              }`}
            >
              <XCircle className="h-4 w-4 shrink-0" />
              <span>{getAttendanceStatusLabel('Not Attended')}</span>
            </button>
          </div>
        </section>

        {/* 5-Question Survey Card */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-surface shadow-sm">
          <div className="border-b border-slate-100 px-6 py-4">
            <h2 className="text-sm font-bold text-slate-900">Survey responses</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              All 5 questions are required before saving
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {SURVEY_QUESTIONS.map((q) => {
              const current = survey[q.key];
              const options: Array<'Yes' | 'No' | 'Other'> = ['Yes', 'No', 'Other'];

              return (
                <div key={q.key} className="px-6 py-5">
                  <p className="text-sm font-semibold text-slate-800">
                    <span className="mr-2 text-xs font-bold text-brand">Q{q.number}</span>
                    {q.prompt}
                  </p>

                  <div className="mt-3.5 flex flex-wrap gap-2.5">
                    {options.map((opt) => {
                      const isSelected = current.answer === opt;
                      return (
                        <label
                          key={opt}
                          className={`min-w-[84px] cursor-pointer rounded-xl border px-5 py-2.5 text-center text-xs font-semibold transition ${
                            isSelected
                              ? 'border-brand bg-brand-soft text-brand'
                              : 'border-slate-200 bg-surface text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="radio"
                            name={q.key}
                            value={opt}
                            checked={isSelected}
                            onChange={() => handleAnswerChange(q.key, opt)}
                            className="sr-only"
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>

                  {current.answer === 'Other' && (
                    <div className="mt-3.5">
                      <input
                        id={`${q.key}-other`}
                        type="text"
                        value={current.otherText}
                        onChange={(e) => handleOtherTextChange(q.key, e.target.value)}
                        placeholder="Please specify details..."
                        aria-label={`Details for question ${q.number}`}
                        className="w-full rounded-xl border border-brand bg-surface px-4 py-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand/15 sm:text-sm"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Sticky Bottom Action Bar */}
        <div className="sticky bottom-4 z-20">
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/90 bg-surface/95 px-5 py-3.5 shadow-lg backdrop-blur sm:flex-row sm:items-center">
            <div className="text-xs">
              {validationError || saveError ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-status-danger">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{validationError || saveError}</span>
                </span>
              ) : saveSuccess ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-brand">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Saved successfully. You can edit and re-submit anytime.</span>
                </span>
              ) : (
                <span className="text-slate-400">
                  Complete all questions before submitting.
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:shrink-0"
            >
              <span>{isSaving ? 'Saving...' : 'Save & Submit'}</span>
              {!isSaving && <ArrowRight className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
