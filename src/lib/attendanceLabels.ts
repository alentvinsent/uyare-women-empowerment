import { AttendanceStatus } from '../types';

const ATTENDANCE_STATUS_LABELS: Record<AttendanceStatus, string> = {
  Attended: 'Accessed Service',
  'Not Attended': "Didn't Access Service",
};

/** Maps internal attendance status values to user-facing FE labels. */
export function getAttendanceStatusLabel(status: AttendanceStatus | 'All'): string {
  if (status === 'All') {
    return 'All';
  }
  return ATTENDANCE_STATUS_LABELS[status];
}
