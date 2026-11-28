export type AttendanceStatus = 'Attended' | 'Not Attended';

export type SurveyAnswerOption = 'Yes' | 'No' | 'Other' | '';

export interface SurveyQuestionResponse {
  answer: SurveyAnswerOption;
  otherText: string;
}

export interface SurveyResponses {
  q1: SurveyQuestionResponse;
  q2: SurveyQuestionResponse;
  q3: SurveyQuestionResponse;
  q4: SurveyQuestionResponse;
  q5: SurveyQuestionResponse;
}

export type SurveyQuestionKey = keyof SurveyResponses;

export interface SurveyQuestionMeta {
  key: SurveyQuestionKey;
  number: number;
  prompt: string;
}

export interface AuditInfo {
  updatedByUserId: string;
  updatedAt: string;
}

export interface EntrepreneurRecord {
  id: string;
  entrepreneurName: string;
  panchayatName: string;
  panchayatId: string;
  homeAddress: string;
  personalPhone: string;
  enterpriseName: string;
  enterpriseAddress: string;
  enterprisePhone: string;
  attendanceStatus: AttendanceStatus;
  survey: SurveyResponses;
  audit: AuditInfo;
}

export type UserRole = 'admin' | 'user';

export interface AuthUser {
  id: string;
  name: string;
  role: UserRole;
  password: string;
}

export type AppScreen = 'login' | 'uuid-search' | 'person-details' | 'admin-dashboard';

export type OfficerRole = 'admin' | 'officer';

export interface SessionOfficer {
  authId: string;
  uniqueId: string;
  officerName: string;
  role: OfficerRole;
}