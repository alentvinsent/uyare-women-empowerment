import React, { useState } from 'react';
import { ArrowRight, Search, UserX } from 'lucide-react';
import { findByExactUuid } from '../lib/recordsService';
import { EntrepreneurRecord } from '../types';

interface UuidSearchScreenProps {
  onSelectRecord: (record: EntrepreneurRecord) => void;
}

export const UuidSearchScreen: React.FC<UuidSearchScreenProps> = ({
  onSelectRecord,
}) => {
  const [uuidInput, setUuidInput] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [matchedRecord, setMatchedRecord] = useState<EntrepreneurRecord | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = uuidInput.trim();
    setSearchError('');

    if (!query) {
      setHasSearched(true);
      setMatchedRecord(null);
      return;
    }

    setIsSearching(true);
    try {
      const exactMatch = await findByExactUuid(query);
      setMatchedRecord(exactMatch);
      setHasSearched(true);
    } catch (err) {
      setMatchedRecord(null);
      setHasSearched(true);
      setSearchError(
        err instanceof Error ? err.message : 'Unable to search right now. Please try again.'
      );
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 pt-4 sm:pt-8">
      {/* Page Title */}
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand">
          Record Lookup
        </p>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Find an entrepreneur
        </h1>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-500">
          Enter the complete person ID to securely access a record. Partial matches are not
          supported.
        </p>
      </div>

      {/* UUID Search Box Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-surface p-5 shadow-sm sm:p-6">
        <form onSubmit={handleSearch}>
          <label
            htmlFor="uuid-search-input"
            className="mb-2 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500"
          >
            Person ID (UUID)
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="uuid-search-input"
                type="text"
                value={uuidInput}
                onChange={(e) => setUuidInput(e.target.value)}
                placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                className="w-full rounded-xl border border-slate-200 bg-surface py-2.5 pl-10 pr-4 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 sm:text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={isSearching}
              className="rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:shrink-0"
            >
              {isSearching ? 'Searching...' : 'Search'}
            </button>
          </div>
        </form>
      </div>

      {/* Results Area: Completely empty before search */}
      {hasSearched && (
        <div>
          {searchError ? (
            <div
              role="alert"
              className="rounded-2xl border border-status-danger-border/80 bg-status-danger-soft p-5 text-sm font-medium text-status-danger-text"
            >
              {searchError}
            </div>
          ) : matchedRecord ? (
            <button
              type="button"
              onClick={() => onSelectRecord(matchedRecord)}
              className="group w-full rounded-2xl border border-slate-200/80 bg-surface p-5 text-left shadow-sm transition hover:border-brand/40 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-brand sm:p-6"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-lg font-bold text-slate-900 group-hover:text-brand">
                      {matchedRecord.entrepreneurName}
                    </h2>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        matchedRecord.attendanceStatus === 'Attended'
                          ? 'border-brand/30 bg-brand-soft text-brand'
                          : 'border-status-warning-border/50 bg-status-warning-soft text-status-warning-text'
                      }`}
                    >
                      {matchedRecord.attendanceStatus}
                    </span>
                  </div>

                  <p className="mt-1 break-all font-mono text-xs text-slate-400">
                    {matchedRecord.id}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-4 text-xs sm:gap-8">
                    <div>
                      <span className="block text-slate-400">Panchayat</span>
                      <span className="mt-0.5 block font-semibold text-slate-800">
                        {matchedRecord.panchayatName}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-400">Panchayat ID</span>
                      <span className="mt-0.5 block font-mono font-semibold text-slate-800">
                        {matchedRecord.panchayatId}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-white">
                  <ArrowRight className="h-4 w-4" />
                </div>
              </div>
            </button>
          ) : (
            <div
              role="status"
              className="rounded-2xl border border-slate-200/80 bg-surface p-6 text-center shadow-sm"
            >
              <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                <UserX className="h-5 w-5" />
              </div>
              <p className="text-sm font-semibold text-slate-800">
                No matching record found
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Verify the exact Person ID (UUID) and try again.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
