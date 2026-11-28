import { AttendanceStatus, EntrepreneurRecord, SurveyResponses } from '../types';

export interface DbEntrepreneurRow {
    id: string;
    slno?: number | null;
    entrepreneur_name: string;
    panchayat_name: string;
    panchayat_id: string;
    home_address: string;
    personal_phone: string;
    enterprise_name: string;
    enterprise_address: string;
    enterprise_phone: string;
    attendance_status: AttendanceStatus;
    survey: SurveyResponses;
    updated_by_user_id: string;
    updated_at: string | null;
}

export function mapDbRowToRecord(row: DbEntrepreneurRow): EntrepreneurRecord {
    return {
        id: row.id,
        entrepreneurName: row.entrepreneur_name,
        panchayatName: row.panchayat_name,
        panchayatId: row.panchayat_id,
        homeAddress: row.home_address,
        personalPhone: row.personal_phone,
        enterpriseName: row.enterprise_name,
        enterpriseAddress: row.enterprise_address,
        enterprisePhone: row.enterprise_phone,
        attendanceStatus: row.attendance_status,
        survey: row.survey,
        audit: {
            updatedByUserId: row.updated_by_user_id ?? '',
            updatedAt: row.updated_at ?? '',
        },
    };
}