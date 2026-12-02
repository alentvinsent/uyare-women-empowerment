import { AttendanceStatus, EntrepreneurRecord, SurveyResponses } from '../types';
import { DbEntrepreneurRow, mapDbRowToRecord } from './mappers';
import { supabase } from './supabase';

const UUID_REGEX =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Officer & Admin: Exact UUID lookup via RLS-protected RPC.
 * Returns null immediately if input is not a valid UUID format.
 */
export async function findByExactUuid(
    rawUuid: string
): Promise<EntrepreneurRecord | null> {
    const trimmed = rawUuid.trim();
    if (!UUID_REGEX.test(trimmed)) {
        return null;
    }

    const { data, error } = await supabase.rpc('find_entrepreneur_by_uuid', {
        target_uuid: trimmed,
    });

    if (error) {
        throw new Error(error.message);
    }

    const rows = (data ?? []) as DbEntrepreneurRow[];
    return rows.length > 0 ? mapDbRowToRecord(rows[0]) : null;
}

export interface OfficerSearchParams {
    searchQuery: string;
    panchayat: string;
}

function isPhoneSearchInput(value: string): boolean {
    const trimmed = value.trim();
    if (!trimmed) return false;
    const digits = trimmed.replace(/\D/g, '');
    return /^[+\d\s().-]+$/.test(trimmed) && digits.length > 0;
}

/**
 * Officer: Search entrepreneurs by panchayat name, phone number, and/or selected panchayat filter.
 */
export async function searchEntrepreneurs(
    params: OfficerSearchParams
): Promise<EntrepreneurRecord[]> {
    const trimmedQuery = params.searchQuery.trim();
    const panchayatFilter = params.panchayat.trim() || 'All';

    if (!trimmedQuery && panchayatFilter === 'All') {
        return [];
    }

    const { data, error } = await supabase.rpc('search_entrepreneurs', {
        search_text: trimmedQuery,
        filter_panchayat: panchayatFilter,
    });

    if (!error) {
        return ((data ?? []) as DbEntrepreneurRow[]).map(mapDbRowToRecord);
    }

    const isMissingRpc =
        error.code === 'PGRST202' ||
        error.message.toLowerCase().includes('search_entrepreneurs');

    if (!isMissingRpc) {
        throw new Error(error.message);
    }

    // Fallback if direct SELECT RLS is enabled instead of the search_entrepreneurs RPC
    const { data: probeData, error: probeError } = await supabase
        .from('entrepreneurs')
        .select('id')
        .limit(1);

    if (probeError || !probeData || probeData.length === 0) {
        throw new Error(
            'Search function is not configured in Supabase yet. Please run supabase/search_entrepreneurs.sql in your Supabase SQL Editor.'
        );
    }

    let query = supabase
        .from('entrepreneurs')
        .select('*')
        .order('slno', { ascending: true, nullsFirst: false })
        .order('id', { ascending: true });

    if (panchayatFilter !== 'All') {
        query = query.eq('panchayat_name', panchayatFilter);
    }

    if (trimmedQuery) {
        if (isPhoneSearchInput(trimmedQuery)) {
            const digits = trimmedQuery.replace(/\D/g, '');
            const lastTen = digits.length >= 10 ? digits.slice(-10) : digits;
            const spacedTen =
                lastTen.length === 10
                    ? `${lastTen.slice(0, 5)} ${lastTen.slice(5)}`
                    : trimmedQuery;
            const filters = [
                `personal_phone.ilike.%${trimmedQuery}%`,
                `enterprise_phone.ilike.%${trimmedQuery}%`,
            ];
            if (lastTen) {
                filters.push(
                    `personal_phone.ilike.%${lastTen}%`,
                    `enterprise_phone.ilike.%${lastTen}%`
                );
            }
            if (spacedTen && spacedTen !== trimmedQuery) {
                filters.push(
                    `personal_phone.ilike.%${spacedTen}%`,
                    `enterprise_phone.ilike.%${spacedTen}%`
                );
            }
            query = query.or(filters.join(','));
        } else {
            query = query.ilike('panchayat_name', `%${trimmedQuery}%`);
        }
    }

    const { data: rows, error: queryError } = await query;
    if (queryError) {
        throw new Error(queryError.message);
    }

    return ((rows ?? []) as DbEntrepreneurRow[]).map(mapDbRowToRecord);
}

/**
 * Saves attendance and Q1-Q5 survey via server-side RPC (updates audit automatically).
 */
export async function saveEntrepreneurSurvey(
    recordId: string,
    attendanceStatus: AttendanceStatus,
    survey: SurveyResponses
): Promise<EntrepreneurRecord> {
    const { data, error } = await supabase.rpc('save_entrepreneur_survey', {
        target_uuid: recordId,
        new_attendance_status: attendanceStatus,
        new_survey: survey,
    });

    if (error || !data) {
        throw new Error(error?.message ?? 'Failed to save record.');
    }

    return mapDbRowToRecord(data as DbEntrepreneurRow);
}

export interface AdminRecordsQuery {
    searchQuery: string;
    panchayat: string;
    status: 'All' | AttendanceStatus;
    page: number;
    pageSize: number;
}

export interface AdminRecordsResult {
    records: EntrepreneurRecord[];
    totalFilteredCount: number;
}

export interface AttendanceStats {
    total: number;
    attended: number;
    notAttended: number;
}

/**
 * Admin Dashboard: Live summary counts across all 1,500+ records.
 */
export async function fetchAttendanceStats(): Promise<AttendanceStats> {
    const { data, error } = await supabase.rpc('get_attendance_stats');
    if (error) throw new Error(error.message);

    const row = Array.isArray(data) ? data[0] : data;
    return {
        total: Number(row?.total_count ?? 0),
        attended: Number(row?.attended_count ?? 0),
        notAttended: Number(row?.not_attended_count ?? 0),
    };
}

/**
 * Admin Dashboard: Server-side search, filter, and pagination (25 rows/page).
 */
export async function fetchAdminRecordsPage(
    params: AdminRecordsQuery
): Promise<AdminRecordsResult> {
    const from = (params.page - 1) * params.pageSize;
    const to = from + params.pageSize - 1;

    let query = supabase
        .from('entrepreneurs')
        .select('*', { count: 'exact' })
        .order('slno', { ascending: true, nullsFirst: false })
        .order('id', { ascending: true })
        .range(from, to);

    if (params.panchayat !== 'All') {
        query = query.eq('panchayat_name', params.panchayat);
    }

    if (params.status !== 'All') {
        query = query.eq('attendance_status', params.status);
    }

    const q = params.searchQuery.trim();
    if (q) {
        if (UUID_REGEX.test(q)) {
            query = query.eq('id', q);
        } else {
            query = query.or(
                `entrepreneur_name.ilike.%${q}%,personal_phone.ilike.%${q}%,enterprise_phone.ilike.%${q}%`
            );
        }
    }

    const { data, count, error } = await query;
    if (error) throw new Error(error.message);

    return {
        records: ((data ?? []) as DbEntrepreneurRow[]).map(mapDbRowToRecord),
        totalFilteredCount: count ?? 0,
    };
}