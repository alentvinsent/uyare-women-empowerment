import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Search,
  Users,
} from 'lucide-react';
import { PANCHAYATS } from '../data/mockData';
import { AttendanceStatus, EntrepreneurRecord } from '../types';

interface AdminDashboardScreenProps {
  records: EntrepreneurRecord[];
  onSelectRecord: (recordId: string) => void;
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
  records,
  onSelectRecord,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedPanchayat, setSelectedPanchayat] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState<'All' | AttendanceStatus>('All');
  const [currentPage, setCurrentPage] = useState(1);

  const stats = useMemo(() => {
    let attended = 0;
    for (const rec of records) {
      if (rec.attendanceStatus === 'Attended') {
        attended += 1;
      }
    }
    return {
      total: records.length,
      attended,
      notAttended: records.length - attended,
    };
  }, [records]);

  const filteredRecords = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return records.filter((rec) => {
      if (query) {
        const matchesSearch =
          rec.id.toLowerCase().includes(query) ||
          rec.entrepreneurName.toLowerCase().includes(query) ||
          rec.personalPhone.toLowerCase().includes(query) ||
          rec.enterprisePhone.toLowerCase().includes(query);
        if (!matchesSearch) return false;
      }

      if (showFilters) {
        if (selectedPanchayat !== 'All' && rec.panchayatName !== selectedPanchayat) {
          return false;
        }
        if (selectedStatus !== 'All' && rec.attendanceStatus !== selectedStatus) {
          return false;
        }
      }

      return true;
    });
  }, [records, searchQuery, showFilters, selectedPanchayat, selectedStatus]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedRecords = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredRecords.slice(start, start + PAGE_SIZE);
  }, [filteredRecords, safePage]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleToggleFilters = (checked: boolean) => {
    setShowFilters(checked);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6 pt-2">
      {/* Header */}
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0D6E5C]">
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
        <div className="flex items-start justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-medium text-slate-500">Total Records</p>
            <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums text-slate-900">
              {stats.total.toLocaleString()}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Users className="h-5 w-5" />
          </div>
        </div>

        <div className="flex items-start justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-medium text-slate-500">Attended</p>
            <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums text-slate-900">
              {stats.attended.toLocaleString()}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Check className="h-5 w-5" />
          </div>
        </div>

        <div className="flex items-start justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div>
            <p className="text-xs font-medium text-slate-500">Not Attended</p>
            <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums text-slate-900">
              {stats.notAttended.toLocaleString()}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Clock className="h-5 w-5" />
          </div>
        </div>
      </section>

      {/* Unified Search, Filters & Records List Card */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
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
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0D6E5C] focus:outline-none focus:ring-2 focus:ring-[#0D6E5C]/15"
              />
            </div>

            <label className="inline-flex cursor-pointer select-none items-center gap-2 px-1 py-1.5 text-xs font-semibold text-slate-700 sm:text-sm">
              <input
                type="checkbox"
                checked={showFilters}
                onChange={(e) => handleToggleFilters(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#0D6E5C] focus:ring-[#0D6E5C]"
              />
              <span>Show Filters</span>
            </label>
          </div>

          {/* Conditional Filter Dropdowns */}
          {showFilters && (
            <div className="mt-4 grid grid-cols-1 gap-4 rounded-xl border border-slate-200/80 bg-[#F7FAF9] p-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="filter-panchayat"
                  className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500"
                >
                  Panchayat
                </label>
                <select
                  id="filter-panchayat"
                  value={selectedPanchayat}
                  onChange={(e) => {
                    setSelectedPanchayat(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#0D6E5C] focus:outline-none focus:ring-2 focus:ring-[#0D6E5C]/15"
                >
                  <option value="All">All Panchayats</option>
                  {PANCHAYATS.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name} ({p.id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="filter-attendance"
                  className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500"
                >
                  Attendance Status
                </label>
                <select
                  id="filter-attendance"
                  value={selectedStatus}
                  onChange={(e) => {
                    setSelectedStatus(e.target.value as 'All' | AttendanceStatus);
                    setCurrentPage(1);
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#0D6E5C] focus:outline-none focus:ring-2 focus:ring-[#0D6E5C]/15"
                >
                  <option value="All">All</option>
                  <option value="Attended">Attended</option>
                  <option value="Not Attended">Not Attended</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Subheader Row */}
        <div className="flex items-center justify-between border-y border-slate-100 bg-slate-50/40 px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">
          <span>{filteredRecords.length.toLocaleString()} Records</span>
          <span className="hidden sm:inline">Select a record to view or edit</span>
        </div>

        {/* Records Rows */}
        {paginatedRecords.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500">
            No records match the current search or filter criteria.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {paginatedRecords.map((rec) => (
              <button
                key={rec.id}
                type="button"
                onClick={() => onSelectRecord(rec.id)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-[#F7FAF9] focus:bg-[#F7FAF9] focus:outline-none"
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
                    <p className="mt-0.5 truncate text-xs text-slate-500 sm:hidden">
                      {rec.panchayatName} &middot; {rec.panchayatId}
                    </p>
                  </div>
                </div>

                <div className="hidden text-xs text-slate-500 sm:block sm:min-w-[190px]">
                  <span>{rec.panchayatName}</span>
                  <span className="mx-1.5 text-slate-300">&middot;</span>
                  <span className="font-mono text-slate-400">{rec.panchayatId}</span>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      rec.attendanceStatus === 'Attended'
                        ? 'bg-[#E6F4F1] text-[#0D6E5C]'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {rec.attendanceStatus}
                  </span>
                  <ChevronRight className="h-4 w-4 text-slate-300" />
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Pagination */}
        {filteredRecords.length > PAGE_SIZE && (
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
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
