import { AuthUser, EntrepreneurRecord, SurveyQuestionMeta, SurveyResponses } from '../types';

export const SURVEY_QUESTIONS: SurveyQuestionMeta[] = [
  {
    key: 'q1',
    number: 1,
    prompt: 'Is your enterprise currently active and operating regularly?',
  },
  {
    key: 'q2',
    number: 2,
    prompt: 'Did the session content meet your business expectations?',
  },
  {
    key: 'q3',
    number: 3,
    prompt: 'Would you be able to apply the learning to your daily operations?',
  },
  {
    key: 'q4',
    number: 4,
    prompt: 'Would you recommend this programme to another entrepreneur?',
  },
  {
    key: 'q5',
    number: 5,
    prompt: 'Are you interested in attending a follow-up session?',
  },
];

export const PANCHAYATS = [
  { id: 'PN-RMP-014', name: 'Rampur' },
  { id: 'PN-NDP-001', name: 'Nedumpana' },
  { id: 'PN-CHT-002', name: 'Chathannoor' },
  { id: 'PN-KTM-003', name: 'Kottamkara' },
  { id: 'PN-THK-004', name: 'Thrikkovilvattom' },
  { id: 'PN-MYD-005', name: 'Mayyanad' },
  { id: 'PN-ADC-006', name: 'Adichanalloor' },
  { id: 'PN-KLV-007', name: 'Kalluvathukkal' },
  { id: 'PN-PTK-008', name: 'Poothakkulam' },
  { id: 'PN-ELM-009', name: 'Elampalloor' },
];

const FIRST_NAMES = [
  'Anita', 'Lakshmi', 'Meera', 'Divya', 'Deepa', 'Nithya', 'Sneha', 'Kavitha',
  'Reshma', 'Bindu', 'Saritha', 'Revathi', 'Aswathy', 'Geetha', 'Sandhya',
  'Priya', 'Manju', 'Shalini', 'Vidya', 'Usha', 'Rekha', 'Radha', 'Surya', 'Arya',
];

const LAST_NAMES = [
  'Devi', 'Nair', 'Menon', 'Pillai', 'Kurian', 'Varghese', 'Thomas', 'Krishnan',
  'Panicker', 'Das', 'Mohan', 'Rajan', 'Babu', 'Gopal', 'Sasidharan',
];

const ENTERPRISE_PREFIXES = [
  'Shree', 'Kudumbashree', 'Nila', 'Haritha', 'Navodaya', 'Surya', 'Kairali',
  'Lakshmi', 'Sahyadri', 'Udaya', 'Pragati', 'Samrudhi', 'Vanitha', 'Arogya',
];

const ENTERPRISE_TYPES = [
  'Handloom Collective', 'Tailoring & Garments', 'Spice & Pickle Unit', 'Dairy & Milk Products',
  'Bakery & Snacks', 'Organic Vegetable Mart', 'Coir & Handicrafts',
  'Beauty & Wellness Parlour', 'Paper Bag Manufacturing', 'Poultry & Farm Enterprise',
  'Coconut Oil Mill', 'Boutique & Embroidery',
];

const STREETS = [
  'Near Community Hall', 'Temple Road', 'Market Junction', 'Canal View Lane',
  'Panchayat Office Road', 'School Ward Lane', 'Library Cross', 'Green Valley Nagar',
  'Kaveri Gardens', 'Riverbank Colony',
];

/**
 * Generates a deterministic UUID string from a 1-based record index.
 */
function deterministicUuid(index: number): string {
  if (index === 1) {
    return '550e8400-e29b-41d4-a716-446655440001';
  }
  const suffix = String(index).padStart(12, '446655440000'.slice(0, 12 - String(index).length));
  return `550e8400-e29b-41d4-a716-${suffix}`;
}

function emptySurvey(): SurveyResponses {
  return {
    q1: { answer: '', otherText: '' },
    q2: { answer: '', otherText: '' },
    q3: { answer: '', otherText: '' },
    q4: { answer: '', otherText: '' },
    q5: { answer: '', otherText: '' },
  };
}

/**
 * Pre-loaded auth accounts: 1 Admin + 100 Authorized Users.
 */
export function createAuthUsers(): AuthUser[] {
  const accounts: AuthUser[] = [
    {
      id: 'admin-001',
      name: 'Administrator',
      role: 'admin',
      password: 'admin123',
    },
  ];

  for (let i = 1; i <= 100; i++) {
    const padded = String(i).padStart(3, '0');
    accounts.push({
      id: `user-${padded}`,
      name: 'Field User',
      role: 'user',
      password: 'user123',
    });
  }

  return accounts;
}

/**
 * Generates 1,500 pre-loaded mock entrepreneur records.
 */
export function createInitialRecords(count = 1500): EntrepreneurRecord[] {
  const records: EntrepreneurRecord[] = [];

  for (let i = 1; i <= count; i++) {
    if (i === 1) {
      records.push({
        id: '550e8400-e29b-41d4-a716-446655440001',
        entrepreneurName: 'Anita Devi',
        panchayatName: 'Rampur',
        panchayatId: 'PN-RMP-014',
        homeAddress: 'Ward 3, Near Community Hall, Rampur',
        personalPhone: '+91 98765 43210',
        enterpriseName: 'Anita Handloom Collective',
        enterpriseAddress: 'Main Market Road, Rampur',
        enterprisePhone: '+91 98765 43211',
        attendanceStatus: 'Attended',
        survey: {
          q1: { answer: 'Yes', otherText: '' },
          q2: { answer: 'Yes', otherText: '' },
          q3: { answer: 'Yes', otherText: '' },
          q4: { answer: 'Yes', otherText: '' },
          q5: { answer: 'Other', otherText: 'Interested after the harvest season' },
        },
        audit: {
          updatedByUserId: 'user-018',
          updatedAt: '2025-02-18T10:30:00.000Z',
        },
      });
      continue;
    }

    const first = FIRST_NAMES[(i * 3) % FIRST_NAMES.length];
    const last = LAST_NAMES[(i * 7) % LAST_NAMES.length];
    const panchayat = PANCHAYATS[i % PANCHAYATS.length];
    const street = STREETS[(i * 5) % STREETS.length];
    const entPrefix = ENTERPRISE_PREFIXES[(i * 11) % ENTERPRISE_PREFIXES.length];
    const entType = ENTERPRISE_TYPES[(i * 13) % ENTERPRISE_TYPES.length];

    const personalDigits = String(10000 + ((i * 7919) % 89999)).padStart(5, '0');
    const enterpriseDigits = String(10000 + ((i * 6421) % 89999)).padStart(5, '0');
    const personalPhone = `+91 98${String(100 + (i % 899)).padStart(3, '0')} ${personalDigits}`;
    const enterprisePhone = `+91 94${String(100 + (i % 899)).padStart(3, '0')} ${enterpriseDigits}`;

    const isPreAttended = i % 6 === 0;
    const survey: SurveyResponses = isPreAttended
      ? {
          q1: { answer: 'Yes', otherText: '' },
          q2: { answer: i % 12 === 0 ? 'Other' : 'Yes', otherText: i % 12 === 0 ? 'Pending bank sanction' : '' },
          q3: { answer: i % 18 === 0 ? 'No' : 'Yes', otherText: '' },
          q4: { answer: 'Yes', otherText: '' },
          q5: { answer: i % 24 === 0 ? 'Other' : 'No', otherText: i % 24 === 0 ? 'Interested after harvest' : '' },
        }
      : emptySurvey();

    records.push({
      id: deterministicUuid(i),
      entrepreneurName: `${first} ${last}`,
      panchayatName: panchayat.name,
      panchayatId: panchayat.id,
      homeAddress: `Ward ${(i % 12) + 1}, ${street}, ${panchayat.name}`,
      personalPhone,
      enterpriseName: `${entPrefix} ${entType}`,
      enterpriseAddress: `Unit ${(i % 45) + 1}, Market Road, ${panchayat.name}`,
      enterprisePhone,
      attendanceStatus: isPreAttended ? 'Attended' : 'Not Attended',
      survey,
      audit: isPreAttended
        ? {
            updatedByUserId: `user-${String((i % 100) + 1).padStart(3, '0')}`,
            updatedAt: new Date(Date.UTC(2025, 1, 18, 9 + (i % 8), (i * 7) % 60)).toISOString(),
          }
        : {
            updatedByUserId: '',
            updatedAt: '',
          },
    });
  }

  return records;
}
