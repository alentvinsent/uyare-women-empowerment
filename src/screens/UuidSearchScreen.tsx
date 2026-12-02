import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, ChevronDown, Search, UserX, X } from 'lucide-react';
import { PANCHAYATS } from '../data/mockData';
import { getAttendanceStatusLabel } from '../lib/attendanceLabels';
import { searchEntrepreneurs } from '../lib/recordsService';
import { EntrepreneurRecord } from '../types';

interface UuidSearchScreenProps {
  onSelectRecord: (record: EntrepreneurRecord) => void;
}

export const UuidSearchScreen: React.FC<UuidSearchScreenProps> = ({
  onSelectRecord,
}) => {
  const [searchInput, setSearchInput] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedPanchayat, setSelectedPanchayat] = useState('');
  const [isPanchayatOpen, setIsPanchayatOpen] = useState(false);
  const [panchayatSearch, setPanchayatSearch] = useState('');
  const [filterOverflowVisible, setFilterOverflowVisible] = useState(false);

  const [hasSearched, setHasSearched] = useState(false);
  const [matchedRecords, setMatchedRecords] = useState<EntrepreneurRecord[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  const panchayatDropdownRef = useRef<HTMLDivElement>(null);
  const panchayatSearchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isPanchayatOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        panchayatDropdownRef.current &&
        !panchayatDropdownRef.current.contains(target)
      ) {
        setIsPanchayatOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsPanchayatOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPanchayatOpen]);

  useEffect(() => {
    if (isPanchayatOpen) {
      panchayatSearchInputRef.current?.focus();
    } else {
      setPanchayatSearch('');
    }
  }, [isPanchayatOpen]);

  const filteredPanchayats = useMemo(() => {
    const q = panchayatSearch.trim().toLowerCase();
    if (!q) return PANCHAYATS;
    return PANCHAYATS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)
    );
  }, [panchayatSearch]);

  const selectedPanchayatItem = useMemo(
    () => PANCHAYATS.find((p) => p.name === selectedPanchayat) ?? null,
    [selectedPanchayat]
  );

  const handleToggleFilters = (checked: boolean) => {
    if (!checked) {
      setFilterOverflowVisible(false);
    }
    setShowFilters(checked);
    setIsPanchayatOpen(false);
  };

  const handleSelectPanchayat = (value: string) => {
    setSelectedPanchayat(value);
    setIsPanchayatOpen(false);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchInput.trim();
    const activePanchayat = showFilters && selectedPanchayat ? selectedPanchayat : 'All';
    setIsPanchayatOpen(false);
    setSearchError('');

    if (!query && activePanchayat === 'All') {
      setHasSearched(true);
      setMatchedRecords([]);
      return;
    }

    setIsSearching(true);
    try {
      const results = await searchEntrepreneurs({
        searchQuery: query,
        panchayat: activePanchayat,
      });
      setMatchedRecords(results);
      setHasSearched(true);
    } catch (err) {
      setMatchedRecords([]);
      setHasSearched(true);
      setSearchError(
        err instanceof Error ? err.message : 'Unable to search right now. Please try again.'
      );
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div
      className={`mx-auto max-w-3xl space-y-6 pt-4 sm:pt-8 ${
        isPanchayatOpen ? 'pb-96' : 'pb-8'
      }`}
    >
      {/* Page Title */}
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand">
          Record Lookup
        </p>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Find an entrepreneur
        </h1>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-500">
          Enter a panchayat name or phone number, or turn on filters to select a panchayat.
        </p>
      </div>

      {/* Search Box Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-surface p-5 shadow-sm sm:p-6">
        <form onSubmit={handleSearch}>
          <label
            htmlFor="record-search-input"
            className="mb-2 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500"
          >
            Panchayat Name or Phone Number
          </label>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="record-search-input"
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Enter panchayat name or phone number"
                className="w-full rounded-xl border border-slate-200 bg-surface py-2.5 pl-10 pr-4 text-xs text-slate-900 placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 sm:text-sm"
              />
            </div>

            <label className="inline-flex cursor-pointer select-none items-center gap-2 px-1 py-1.5 text-xs font-semibold text-slate-700 sm:shrink-0 sm:text-sm">
              <input
                type="checkbox"
                checked={showFilters}
                onChange={(e) => handleToggleFilters(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
              />
              <span>Show Filters</span>
            </label>

            <button
              type="submit"
              disabled={isSearching}
              className="rounded-xl bg-brand px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-hover focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:shrink-0"
            >
              {isSearching ? 'Searching...' : 'Search'}
            </button>
          </div>

          {/* Conditional Panchayat Filter Dropdown */}
          <div
            aria-hidden={!showFilters}
            onTransitionEnd={(e) => {
              if (e.target === e.currentTarget && showFilters) {
                setFilterOverflowVisible(true);
              }
            }}
            className={`grid transition-[grid-template-rows,opacity,margin] duration-200 ease-out ${
              showFilters
                ? 'mt-4 grid-rows-[1fr] opacity-100'
                : 'pointer-events-none mt-0 grid-rows-[0fr] opacity-0'
            }`}
          >
            <div
              className={`min-h-0 ${
                isPanchayatOpen || (showFilters && filterOverflowVisible)
                  ? 'overflow-visible'
                  : 'overflow-hidden'
              }`}
            >
              <div className="rounded-xl border border-slate-200/80 bg-canvas p-4">
                <div ref={panchayatDropdownRef} className="relative">
                  <div className="mb-1.5 flex h-4 items-center justify-between">
                    <label
                      htmlFor="search-filter-panchayat"
                      className="block text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500"
                    >
                      Panchayat
                    </label>
                    {selectedPanchayat && (
                      <button
                        type="button"
                        disabled={!showFilters}
                        onClick={() => handleSelectPanchayat('')}
                        className="text-[10px] font-bold uppercase tracking-[0.06em] text-brand hover:underline"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  <button
                    id="search-filter-panchayat"
                    type="button"
                    disabled={!showFilters}
                    aria-haspopup="listbox"
                    aria-expanded={isPanchayatOpen}
                    onClick={() => setIsPanchayatOpen((open) => !open)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg border bg-surface px-3 py-2 text-left text-sm transition focus:outline-none focus:ring-2 focus:ring-brand/15 ${
                      isPanchayatOpen
                        ? 'border-brand ring-2 ring-brand/15'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span
                      className={`truncate ${
                        selectedPanchayat ? 'text-slate-800' : 'text-slate-400'
                      }`}
                    >
                      {!selectedPanchayat
                        ? 'Select a panchayat'
                        : selectedPanchayatItem
                          ? `${selectedPanchayatItem.name} (${selectedPanchayatItem.id})`
                          : selectedPanchayat}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 ${
                        isPanchayatOpen ? 'rotate-180 text-brand' : ''
                      }`}
                    />
                  </button>

                  {isPanchayatOpen && (
                    <div className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-surface shadow-lg">
                      <div className="border-b border-slate-100 bg-slate-50/70 p-2">
                        <div className="relative">
                          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                          <input
                            ref={panchayatSearchInputRef}
                            type="text"
                            value={panchayatSearch}
                            onChange={(e) => setPanchayatSearch(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                e.stopPropagation();
                                if (filteredPanchayats.length > 0) {
                                  handleSelectPanchayat(filteredPanchayats[0].name);
                                }
                              }
                            }}
                            placeholder="Search panchayat or ID..."
                            aria-label="Search panchayats"
                            className="w-full rounded-lg border border-slate-200 bg-surface py-1.5 pl-8 pr-7 text-xs text-slate-800 placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                          />
                          {panchayatSearch && (
                            <button
                              type="button"
                              onClick={() => {
                                setPanchayatSearch('');
                                panchayatSearchInputRef.current?.focus();
                              }}
                              aria-label="Clear panchayat search"
                              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div role="listbox" aria-label="Panchayat options">
                        <ul className="max-h-56 overflow-y-auto p-1" role="presentation">
                          {filteredPanchayats.length === 0 ? (
                            <li
                              className="px-3 py-4 text-center text-xs text-slate-400"
                              role="presentation"
                            >
                              No panchayat matches "{panchayatSearch.trim()}"
                            </li>
                          ) : (
                            filteredPanchayats.map((p) => {
                              const isSelected = selectedPanchayat === p.name;
                              return (
                                <li key={p.id} role="none">
                                  <button
                                    type="button"
                                    role="option"
                                    aria-selected={isSelected}
                                    onClick={() => handleSelectPanchayat(p.name)}
                                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                                      isSelected
                                        ? 'bg-brand-soft font-semibold text-brand'
                                        : 'text-slate-700 hover:bg-slate-50'
                                    }`}
                                  >
                                    <span className="truncate">{p.name}</span>
                                    <span className="flex shrink-0 items-center gap-2">
                                      <span
                                        className={`font-mono text-[11px] ${
                                          isSelected ? 'text-brand/80' : 'text-slate-400'
                                        }`}
                                      >
                                        {p.id}
                                      </span>
                                      {isSelected && (
                                        <Check className="h-3.5 w-3.5 shrink-0 text-brand" />
                                      )}
                                    </span>
                                  </button>
                                </li>
                              );
                            })
                          )}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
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
          ) : matchedRecords.length > 0 ? (
            <div className="space-y-3">
              {matchedRecords.length > 1 && (
                <p className="px-1 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                  {matchedRecords.length.toLocaleString()} Records Found
                </p>
              )}
              {matchedRecords.map((matchedRecord) => (
                <button
                  key={matchedRecord.id}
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
                          className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            matchedRecord.attendanceStatus === 'Attended'
                              ? 'border-brand/30 bg-brand-soft text-brand'
                              : 'border-status-warning-border/50 bg-status-warning-soft text-status-warning-text'
                          }`}
                        >
                          {getAttendanceStatusLabel(matchedRecord.attendanceStatus)}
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
              ))}
            </div>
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
                Verify the panchayat name, phone number, or selected filter and try again.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
