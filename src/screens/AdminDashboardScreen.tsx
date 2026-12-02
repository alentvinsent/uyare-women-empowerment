import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  Search,
  Users,
  X,
} from 'lucide-react';
import { PANCHAYATS } from '../data/mockData';
import { getAttendanceStatusLabel } from '../lib/attendanceLabels';
import {
  AttendanceStats,
  fetchAdminRecordsPage,
  fetchAttendanceStats,
} from '../lib/recordsService';
import { AttendanceStatus, EntrepreneurRecord } from '../types';

interface AdminDashboardScreenProps {
  onSelectRecord: (record: EntrepreneurRecord) => void;
}

const PAGE_SIZE = 25;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export const AdminDashboardScreen: React.FC<AdminDashboardScreenProps> = ({
  onSelectRecord,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedPanchayat, setSelectedPanchayat] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState<'All' | AttendanceStatus>('All');
  const [currentPage, setCurrentPage] = useState(1);

  const [isPanchayatOpen, setIsPanchayatOpen] = useState(false);
  const [panchayatSearch, setPanchayatSearch] = useState('');
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [filterOverflowVisible, setFilterOverflowVisible] = useState(false);

  const panchayatDropdownRef = useRef<HTMLDivElement>(null);
  const panchayatSearchInputRef = useRef<HTMLInputElement>(null);
  const statusDropdownRef = useRef<HTMLDivElement>(null);

  const [stats, setStats] = useState<AttendanceStats>({
    total: 0,
    attended: 0,
    notAttended: 0,
  });
  const [paginatedRecords, setPaginatedRecords] = useState<EntrepreneurRecord[]>([]);
  const [totalFilteredCount, setTotalFilteredCount] = useState(0);
  const [isLoadingRecords, setIsLoadingRecords] = useState(true);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [loadError, setLoadError] = useState('');

  // Debounce typing in search box by 300ms so we don't fire a DB query on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch overall dashboard counters from Postgres RPC
  useEffect(() => {
    let isMounted = true;
    fetchAttendanceStats()
      .then((result) => {
        if (isMounted) setStats(result);
      })
      .catch((err) => {
        if (isMounted) {
          setLoadError(err instanceof Error ? err.message : 'Failed to load dashboard stats.');
        }
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const effectivePanchayat = showFilters ? selectedPanchayat : 'All';
  const effectiveStatus = showFilters ? selectedStatus : 'All';

  // Fetch current page (25 rows) whenever effective search, filters, or page changes
  useEffect(() => {
    let isMounted = true;
    setIsLoadingRecords(true);
    setLoadError('');

    fetchAdminRecordsPage({
      searchQuery: debouncedSearch,
      panchayat: effectivePanchayat,
      status: effectiveStatus,
      page: currentPage,
      pageSize: PAGE_SIZE,
    })
      .then((result) => {
        if (!isMounted) return;
        setPaginatedRecords(result.records);
        setTotalFilteredCount(result.totalFilteredCount);
        setHasLoadedOnce(true);
      })
      .catch((err) => {
        if (!isMounted) return;
        setLoadError(err instanceof Error ? err.message : 'Failed to load records.');
      })
      .finally(() => {
        if (isMounted) setIsLoadingRecords(false);
      });

    return () => {
      isMounted = false;
    };
  }, [debouncedSearch, effectivePanchayat, effectiveStatus, currentPage]);

  // Close custom dropdowns when clicking outside or pressing Escape
  useEffect(() => {
    if (!isPanchayatOpen && !isStatusOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        panchayatDropdownRef.current &&
        !panchayatDropdownRef.current.contains(target)
      ) {
        setIsPanchayatOpen(false);
      }
      if (
        statusDropdownRef.current &&
        !statusDropdownRef.current.contains(target)
      ) {
        setIsStatusOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsPanchayatOpen(false);
        setIsStatusOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPanchayatOpen, isStatusOpen]);

  // Focus the search input inside the Panchayat dropdown when opened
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

  const totalPages = Math.max(1, Math.ceil(totalFilteredCount / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleToggleFilters = (checked: boolean) => {
    if (!checked) {
      setFilterOverflowVisible(false);
    }
    setShowFilters(checked);
    setIsPanchayatOpen(false);
    setIsStatusOpen(false);
    if (selectedPanchayat !== 'All' || selectedStatus !== 'All') {
      setCurrentPage(1);
    }
  };

  const handleSelectPanchayat = (value: string) => {
    setSelectedPanchayat(value);
    setIsPanchayatOpen(false);
    setCurrentPage(1);
  };

  const handleSelectStatus = (value: 'All' | AttendanceStatus) => {
    setSelectedStatus(value);
    setIsStatusOpen(false);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6 pt-2">
      {/* Header */}
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand">
          Overview
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Admin dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor attendance and manage survey responses.
        </p>
      </div>

      {/* Live Summary Counters */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-start justify-between rounded-2xl border border-slate-200/80 bg-surface p-5 shadow-sm">
          <div>
            <p className="text-xs font-medium text-slate-500">Total Records</p>
            <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums text-slate-900">
              {stats.total.toLocaleString()}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-status-info/25 bg-status-info-soft text-status-info">
            <Users className="h-5 w-5" />
          </div>
        </div>

        <div className="flex items-start justify-between rounded-2xl border border-slate-200/80 bg-surface p-5 shadow-sm">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {getAttendanceStatusLabel('Attended')}
            </p>
            <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums text-slate-900">
              {stats.attended.toLocaleString()}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-status-success/30 bg-status-success-soft text-status-success">
            <Check className="h-5 w-5" />
          </div>
        </div>

        <div className="flex items-start justify-between rounded-2xl border border-slate-200/80 bg-surface p-5 shadow-sm">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {getAttendanceStatusLabel('Not Attended')}
            </p>
            <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums text-slate-900">
              {stats.notAttended.toLocaleString()}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-status-warning-border/50 bg-status-warning-soft text-status-warning">
            <Clock className="h-5 w-5" />
          </div>
        </div>
      </section>

      {/* Unified Search, Filters & Records List Card */}
      <section className="rounded-2xl border border-slate-200/80 bg-surface shadow-sm">
        {/* Search + Show Filters Row */}
        <div className="p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search by UUID, name, or phone"
                aria-label="Search records"
                className="w-full rounded-xl border border-slate-200 bg-surface py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
              />
            </div>

            <label className="inline-flex cursor-pointer select-none items-center gap-2 px-1 py-1.5 text-xs font-semibold text-slate-700 sm:text-sm">
              <input
                type="checkbox"
                checked={showFilters}
                onChange={(e) => handleToggleFilters(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
              />
              <span>Show Filters</span>
            </label>
          </div>

          {/* Conditional Filter Dropdowns (smooth expand/collapse) */}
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
                isPanchayatOpen || isStatusOpen || (showFilters && filterOverflowVisible)
                  ? 'overflow-visible'
                  : 'overflow-hidden'
              }`}
            >
              <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200/80 bg-canvas p-4 sm:grid-cols-2">
              {/* Searchable Panchayat Dropdown */}
              <div ref={panchayatDropdownRef} className="relative">
                <div className="mb-1.5 flex h-4 items-center justify-between">
                  <label
                    htmlFor="filter-panchayat"
                    className="block text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500"
                  >
                    Panchayat
                  </label>
                  {selectedPanchayat !== 'All' && (
                    <button
                      type="button"
                      disabled={!showFilters}
                      onClick={() => handleSelectPanchayat('All')}
                      className="text-[10px] font-bold uppercase tracking-[0.06em] text-brand hover:underline"
                    >
                      All
                    </button>
                  )}
                </div>

                <button
                  id="filter-panchayat"
                  type="button"
                  disabled={!showFilters}
                  aria-haspopup="listbox"
                  aria-expanded={isPanchayatOpen}
                  onClick={() => {
                    setIsStatusOpen(false);
                    setIsPanchayatOpen((open) => !open);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg border bg-surface px-3 py-2 text-left text-sm transition focus:outline-none focus:ring-2 focus:ring-brand/15 ${
                    isPanchayatOpen
                      ? 'border-brand ring-2 ring-brand/15'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span className="truncate text-slate-800">
                    {selectedPanchayat === 'All'
                      ? 'All Panchayats'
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
                    {/* Search Input Inside Dropdown */}
                    <div className="border-b border-slate-100 bg-slate-50/70 p-2">
                      <div className="relative">
                        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                        <input
                          ref={panchayatSearchInputRef}
                          type="text"
                          value={panchayatSearch}
                          onChange={(e) => setPanchayatSearch(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && filteredPanchayats.length > 0) {
                              e.preventDefault();
                              handleSelectPanchayat(filteredPanchayats[0].name);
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

                    {/* Listbox containing pinned "All Panchayats" + filtered options */}
                    <div role="listbox" aria-label="Panchayat options">
                      {/* Pinned Quick-Access "All Panchayats" Option */}
                      <div className="border-b border-slate-100 p-1">
                        <button
                          type="button"
                          role="option"
                          aria-selected={selectedPanchayat === 'All'}
                          onClick={() => handleSelectPanchayat('All')}
                          className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition ${
                            selectedPanchayat === 'All'
                              ? 'bg-brand-soft text-brand'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span>All Panchayats</span>
                          {selectedPanchayat === 'All' && (
                            <Check className="h-3.5 w-3.5 shrink-0 text-brand" />
                          )}
                        </button>
                      </div>

                      {/* Scrollable Filtered Panchayats List */}
                      <ul className="max-h-56 overflow-y-auto p-1" role="presentation">
                        {filteredPanchayats.length === 0 ? (
                          <li className="px-3 py-4 text-center text-xs text-slate-400" role="presentation">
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

              {/* Attendance Status Dropdown */}
              <div ref={statusDropdownRef} className="relative">
                <div className="mb-1.5 flex h-4 items-center justify-between">
                  <label
                    htmlFor="filter-attendance"
                    className="block text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500"
                  >
                    Attendance Status
                  </label>
                </div>
                <button
                  id="filter-attendance"
                  type="button"
                  disabled={!showFilters}
                  aria-haspopup="listbox"
                  aria-expanded={isStatusOpen}
                  onClick={() => {
                    setIsPanchayatOpen(false);
                    setIsStatusOpen((open) => !open);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg border bg-surface px-3 py-2 text-left text-sm transition focus:outline-none focus:ring-2 focus:ring-brand/15 ${
                    isStatusOpen
                      ? 'border-brand ring-2 ring-brand/15'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span className="truncate text-slate-800">
                    {getAttendanceStatusLabel(selectedStatus)}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 ${
                      isStatusOpen ? 'rotate-180 text-brand' : ''
                    }`}
                  />
                </button>

                {isStatusOpen && (
                  <ul
                    role="listbox"
                    aria-label="Attendance status options"
                    className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-surface p-1 shadow-lg"
                  >
                    {(['All', 'Attended', 'Not Attended'] as const).map((statusOption) => {
                      const isSelected = selectedStatus === statusOption;
                      return (
                        <li key={statusOption} role="none">
                          <button
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => handleSelectStatus(statusOption)}
                            className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                              isSelected
                                ? 'bg-brand-soft font-semibold text-brand'
                                : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <span>{getAttendanceStatusLabel(statusOption)}</span>
                            {isSelected && (
                              <Check className="h-3.5 w-3.5 shrink-0 text-brand" />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
              </div>
            </div>
          </div>
        </div>

        {/* Records Subheader, Rows & Pagination */}
        <div className="overflow-hidden rounded-b-2xl">
          {/* Subheader Row */}
          <div className="flex items-center justify-between border-y border-slate-100 bg-slate-50/40 px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
            <span className="inline-flex items-center gap-2">
              <span>{totalFilteredCount.toLocaleString()} Records</span>
              {hasLoadedOnce && isLoadingRecords && (
                <span className="inline-flex items-center gap-1 text-brand">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <span>Updating</span>
                </span>
              )}
            </span>
            <span className="hidden sm:inline">Select a record to view or edit</span>
          </div>

          {/* Records Rows */}
          {loadError ? (
            <div className="px-6 py-8 text-center text-sm font-medium text-status-danger">
              {loadError}
            </div>
          ) : !hasLoadedOnce && isLoadingRecords ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">
              Loading records...
            </div>
          ) : paginatedRecords.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">
              No records match the current search or filter criteria.
            </div>
          ) : (
            <div
              className={`divide-y divide-slate-100 transition-opacity duration-150 ${
                isLoadingRecords ? 'pointer-events-none opacity-60' : 'opacity-100'
              }`}
            >
              {paginatedRecords.map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => onSelectRecord(rec)}
                  className="flex w-full items-center gap-4 px-5 py-4 text-left transition hover:bg-canvas focus:bg-canvas focus:outline-none"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                      {getInitials(rec.entrepreneurName)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {rec.entrepreneurName}
                      </p>
                      <p className="truncate font-mono text-[11px] text-slate-400">{rec.id}</p>
                      <div className="mt-1 sm:hidden">
                        <p className="truncate text-xs font-medium text-slate-600">
                          {rec.panchayatName}
                        </p>
                        <p className="truncate font-mono text-[11px] text-slate-400">
                          {rec.panchayatId}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="hidden min-w-0 sm:block sm:w-48 sm:shrink-0 md:w-56">
                    <p className="truncate text-xs font-medium text-slate-700">
                      {rec.panchayatName}
                    </p>
                    <p className="truncate font-mono text-[11px] text-slate-400">
                      {rec.panchayatId}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center justify-end gap-3 sm:w-[190px]">
                    <span
                      className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        rec.attendanceStatus === 'Attended'
                          ? 'border-brand/30 bg-brand-soft text-brand'
                          : 'border-status-warning-border/50 bg-status-warning-soft text-status-warning-text'
                      }`}
                    >
                      {getAttendanceStatusLabel(rec.attendanceStatus)}
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" />
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalFilteredCount > PAGE_SIZE && (
            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/40 px-5 py-3">
              <p className="text-xs text-slate-500">
                Page <span className="font-semibold text-slate-800">{safePage}</span> of{' '}
                <span className="font-semibold text-slate-800">{totalPages}</span>
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-surface px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-surface px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
