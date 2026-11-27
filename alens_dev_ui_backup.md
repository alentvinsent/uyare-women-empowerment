# UdyamTrack — UI Replication Backup (`alens_dev_ui_backup.md`)

Complete standalone blueprint and source-code backup to recreate the **UdyamTrack (Field Operations & Survey Portal)** React UI from scratch.

---

## 1. Tech Stack & Dependencies

- **Framework:** React `^18.3.1` + React DOM `^18.3.1`
- **Build Tool:** Vite `^5.4.11` (`@vitejs/plugin-react` `^4.3.4`)
- **Language:** TypeScript `~5.6.2`
- **Styling:** Tailwind CSS `^3.4.15` + PostCSS `^8.4.49` + Autoprefixer `^10.4.20`
- **Icons:** `lucide-react` `^0.468.0`
- **Typography:** Google Fonts `Poppins` (weights `400`, `500`, `600`, `700`, `800`)

---

## 2. Design System & Visual Tokens

| Token / Role | Value | Usage |
| :--- | :--- | :--- |
| App Canvas Background | `#F7FAF9` | Global page background |
| Primary Forest Hero | `#084C3E` | Left hero panel on Login screen |
| Primary Accent (Brand Teal) | `#0D6E5C` | Primary CTA buttons, eyebrows, active toggles, logo badge |
| Primary Accent Hover | `#095547` | Hover state for primary buttons |
| Active / Mint Tint | `#E6F4F1` | Selected radio pills, avatar badges, attended pills |
| Hero Accent Bar | `bg-amber-400` | Short horizontal bar above hero headline |
| Card Surface | `bg-white` + `border-slate-200/80` + `rounded-2xl` + `shadow-sm` | Containers across all screens |
| Status — Attended | `bg-[#E6F4F1] text-[#0D6E5C]` | Attended badges |
| Status — Not Attended | `bg-amber-50 text-amber-700` | Not Attended badges |
| Error Banner | `border-rose-200/80 bg-rose-50 text-rose-700` | Validation & login error alerts |
| Typography | `Poppins` (with `tabular-nums` on dashboard counters) | Configured across `sans`, `serif`, and `mono` in Tailwind |

---

## 3. Project Structure

```text
.
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
└── src/
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── components/
    │   └── Navbar.tsx
    ├── data/
    │   └── mockData.ts
    ├── screens/
    │   ├── AdminDashboardScreen.tsx
    │   ├── LoginScreen.tsx
    │   ├── PersonDetailsScreen.tsx
    │   └── UuidSearchScreen.tsx
    └── types/
        └── index.ts
```

---

## 4. Functional Behavior Summary

1. **Login (`LoginScreen.tsx`)**
   - Split 2-column layout (forest green hero panel + clean sign-in form).
   - Accepts `User Name / ID` and `Password`. Supports `1` Admin (`admin-001` or shorthand `admin`, password `admin123`) and `100` Authorized Users (`user-001`–`user-100` or shorthand `user`, password `user123`).
   - Clickable **"User fallback access"** trigger reveals OTP input + **Admin OTP** (routes to Admin Dashboard) and **User OTP** (routes to UUID Search).
2. **Regular User — UUID Search (`UuidSearchScreen.tsx`)**
   - Zero exposure on initial load (results section does not render until **Search** is clicked).
   - Performs case-insensitive **exact UUID** match only (no partial/name/phone search).
   - Displays a clickable result card (`Entrepreneur Name`, `Person ID (UUID)`, `Panchayat`, `Panchayat ID`, attendance pill) or `"No matching record found"`.
3. **Person Details & Survey (`PersonDetailsScreen.tsx`)**
   - Displays all 9 profile fields in a 3-column grid (`Entrepreneur Name`, `Person ID (UUID)`, `Panchayat Name`, `Panchayat ID`, `Home Address`, `Personal Phone`, `Enterprise Name`, `Enterprise Address`, `Enterprise Phone`) plus last-updated audit info.
   - **Attendance** selector (`Attended` / `Not Attended`).
   - **5 mandatory survey questions (`Q1`–`Q5`)** with `Yes`, `No`, and `Other` pill-style radio buttons; choosing `Other` reveals a required custom text input.
   - Sticky bottom **Save & Submit** bar persists changes into React state + `localStorage` (`udyamtrack_records_v1`) with `updatedByUserId` and ISO `updatedAt`. Re-opening reloads saved answers for editing.
4. **Admin Dashboard (`AdminDashboardScreen.tsx`)**
   - Live counters for **Total Records**, **Attended**, and **Not Attended**.
   - Search bar matching UUID, entrepreneur name, personal phone, or enterprise phone.
   - **"Show Filters"** checkbox toggling **Panchayat** dropdown and **Attendance Status** (`All`, `Attended`, `Not Attended`).
   - Paginated list (`25` records per page) where clicking any row opens `PersonDetailsScreen`.
   - Zero CSV/Excel upload or download/export buttons in the UI.

---

## 5. Setup Commands (From Scratch)

```bash
mkdir udyamtrack-ui && cd udyamtrack-ui
# Recreate all files from Section 6 below, then run:
npm install
npm run dev       # Local development server
npm run build     # Type-check and production build (tsc -b && vite build)
```

---

## 6. Complete File Contents

### `package.json`

```json
{
  "name": "women-empowerment-portal",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "lucide-react": "^0.468.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.5",
    "@vitejs/plugin-react": "^4.3.4",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.4.49",
    "tailwindcss": "^3.4.15",
    "typescript": "~5.6.2",
    "vite": "^5.4.11"
  },
  "browserslist": [
    "defaults"
  ]
}
```

### `index.html`

```html
<!doctype html>
<html lang="en">

<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>UdyamTrack — Field Operations &amp; Survey Portal</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap"
    rel="stylesheet" />
</head>

<body class="bg-[#F7FAF9] text-slate-900 antialiased">
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>

</html>
```

### `tailwind.config.js`

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
        serif: ['Poppins', 'sans-serif'],
        mono: ['Poppins', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
```

### `postcss.config.js`

```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

### `vite.config.ts`

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
```

### `tsconfig.json`

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

### `tsconfig.app.json`

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
```

### `tsconfig.node.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2023"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "strict": true
  },
  "include": ["vite.config.ts"]
}
```

### `src/index.css`

> Note: In the current workspace file on disk, `html` references `'Outfit'` fallback while `index.html` and `tailwind.config.js` configure `Poppins`. To enforce `Poppins` everywhere on a fresh setup, you may replace `'Outfit'` below with `'Poppins'`.

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  html {
    font-family: 'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    text-rendering: optimizeLegibility;
  }

  body {
    background-color: #f7faf9;
    color: #0f172a;
    min-height: 100vh;
  }

  h1,
  h2,
  h3 {
    letter-spacing: -0.02em;
  }
}
```

### `src/main.tsx`

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

### `src/types/index.ts`

```ts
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
```

### `src/data/mockData.ts`

```ts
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
```

### `src/components/Navbar.tsx`

```tsx
import React from 'react';
import { LogOut, ShieldCheck } from 'lucide-react';
import { AuthUser } from '../types';

interface NavbarProps {
  currentUser: AuthUser;
  onLogout: () => void;
  onNavigateHome: () => void;
}

function getInitials(label: string): string {
  const parts = label.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return label.slice(0, 2).toUpperCase();
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onLogout,
  onNavigateHome,
}) => {
  const isAdmin = currentUser.role === 'admin';
  const roleTitle = isAdmin ? 'Administrator' : 'Field User';
  const initials = getInitials(roleTitle);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <button
          type="button"
          onClick={onNavigateHome}
          className="flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0D6E5C] text-white shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold leading-tight text-slate-900 sm:text-[15px]">
              UdyamTrack
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Field Operations
            </p>
          </div>
        </button>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-2.5">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold leading-tight text-slate-800">{roleTitle}</p>
              <p className="font-mono text-[11px] text-slate-400">{currentUser.id}</p>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E6F4F1] text-xs font-bold text-[#0D6E5C]">
              {initials}
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:text-sm"
          >
            <LogOut className="h-4 w-4 text-slate-500" />
            <span>Log out</span>
          </button>
        </div>
      </div>
    </header>
  );
};
```

### `src/App.tsx`

```tsx
import React, { useEffect, useMemo, useState } from 'react';
import { Navbar } from './components/Navbar';
import { createAuthUsers, createInitialRecords } from './data/mockData';
import { AdminDashboardScreen } from './screens/AdminDashboardScreen';
import { LoginScreen } from './screens/LoginScreen';
import { PersonDetailsScreen } from './screens/PersonDetailsScreen';
import { UuidSearchScreen } from './screens/UuidSearchScreen';
import {
  AppScreen,
  AttendanceStatus,
  AuthUser,
  EntrepreneurRecord,
  SurveyResponses,
} from './types';

const STORAGE_KEY_RECORDS = 'udyamtrack_records_v1';

function loadInitialRecords(): EntrepreneurRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_RECORDS);
    if (raw) {
      const parsed = JSON.parse(raw) as EntrepreneurRecord[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to fresh mock records if storage is unavailable
  }
  return createInitialRecords(1500);
}

export const App: React.FC = () => {
  const authUsers = useMemo(() => createAuthUsers(), []);
  const [records, setRecords] = useState<EntrepreneurRecord[]>(() => loadInitialRecords());
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [screen, setScreen] = useState<AppScreen>('login');
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_RECORDS, JSON.stringify(records));
    } catch {
      // Ignore storage quota errors in preview environments
    }
  }, [records]);

  const handleLoginSuccess = (user: AuthUser) => {
    setCurrentUser(user);
    setSelectedRecordId(null);
    setScreen(user.role === 'admin' ? 'admin-dashboard' : 'uuid-search');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setSelectedRecordId(null);
    setScreen('login');
  };

  const handleNavigateHome = () => {
    if (!currentUser) {
      setScreen('login');
      return;
    }
    setSelectedRecordId(null);
    setScreen(currentUser.role === 'admin' ? 'admin-dashboard' : 'uuid-search');
  };

  const handleOpenRecord = (recordId: string) => {
    setSelectedRecordId(recordId);
    setScreen('person-details');
  };

  const handleSaveRecord = (
    recordId: string,
    attendanceStatus: AttendanceStatus,
    survey: SurveyResponses
  ) => {
    if (!currentUser) return;
    const timestamp = new Date().toISOString();

    setRecords((prev) =>
      prev.map((rec) =>
        rec.id === recordId
          ? {
              ...rec,
              attendanceStatus,
              survey,
              audit: {
                updatedByUserId: currentUser.id,
                updatedAt: timestamp,
              },
            }
          : rec
      )
    );
  };

  const selectedRecord = useMemo(
    () => records.find((r) => r.id === selectedRecordId) ?? null,
    [records, selectedRecordId]
  );

  if (!currentUser || screen === 'login') {
    return <LoginScreen users={authUsers} onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FAF9]">
      <Navbar
        currentUser={currentUser}
        onLogout={handleLogout}
        onNavigateHome={handleNavigateHome}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {screen === 'uuid-search' && (
          <UuidSearchScreen records={records} onSelectRecord={handleOpenRecord} />
        )}

        {screen === 'admin-dashboard' && currentUser.role === 'admin' && (
          <AdminDashboardScreen records={records} onSelectRecord={handleOpenRecord} />
        )}

        {screen === 'person-details' && selectedRecord && (
          <PersonDetailsScreen
            record={selectedRecord}
            backLabel={
              currentUser.role === 'admin' ? 'Back to dashboard' : 'Back to search'
            }
            onBack={handleNavigateHome}
            onSave={handleSaveRecord}
          />
        )}
      </main>
    </div>
  );
};

export default App;
```

### `src/screens/LoginScreen.tsx`

```tsx
import React, { useState } from 'react';
import { ArrowRight, KeyRound, ShieldCheck } from 'lucide-react';
import { AuthUser } from '../types';

interface LoginScreenProps {
  users: AuthUser[];
  onLoginSuccess: (user: AuthUser) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ users, onLoginSuccess }) => {
  const [userIdInput, setUserIdInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showFallback, setShowFallback] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [fallbackError, setFallbackError] = useState('');

  const handlePrimarySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const normalizedInput = userIdInput.trim().toLowerCase();
    if (!normalizedInput || !passwordInput) {
      setErrorMessage('The user ID or password is incorrect. Please try again.');
      return;
    }

    // Support shorthand demo aliases ("admin" -> admin-001, "user" -> user-001) plus all 101 accounts
    const resolvedId =
      normalizedInput === 'admin'
        ? 'admin-001'
        : normalizedInput === 'user'
          ? 'user-001'
          : normalizedInput;

    const matchedUser = users.find(
      (u) => u.id.toLowerCase() === resolvedId || u.name.toLowerCase() === normalizedInput
    );

    if (!matchedUser || matchedUser.password !== passwordInput) {
      setErrorMessage('The user ID or password is incorrect. Please try again.');
      return;
    }

    onLoginSuccess(matchedUser);
  };

  const handleFallbackAccess = (mode: 'admin' | 'user') => {
    setFallbackError('');
    const code = otpInput.trim();
    if (code && code.length < 4) {
      setFallbackError('Enter a valid OTP code (at least 4 digits) or leave blank for demo access.');
      return;
    }

    if (mode === 'admin') {
      const adminUser = users.find((u) => u.role === 'admin') ?? {
        id: 'admin-001',
        name: 'Administrator',
        role: 'admin',
        password: '',
      };
      onLoginSuccess(adminUser);
    } else {
      const regularUser =
        users.find((u) => u.id === 'user-018') ??
        users.find((u) => u.role === 'user') ?? {
          id: 'user-001',
          name: 'Field User',
          role: 'user',
          password: '',
        };
      onLoginSuccess(regularUser);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Left Hero Panel */}
      <aside className="relative flex flex-col justify-between overflow-hidden bg-[#084C3E] px-8 py-10 text-white sm:px-12 lg:px-14 lg:py-12">
        {/* Decorative concentric rings */}
        <div className="pointer-events-none absolute -bottom-28 -left-24 h-96 w-96 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-16 -left-12 h-72 w-72 rounded-full border border-white/10" />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#084C3E] shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-bold leading-tight text-white">UdyamTrack</p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-200/80">
              Field Operations
            </p>
          </div>
        </div>

        {/* Hero Copy */}
        <div className="relative z-10 my-12 max-w-md lg:my-0">
          <div className="mb-6 h-1 w-10 rounded-full bg-amber-400" />
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.15]">
            Every visit counted.
            <br />
            Every voice heard.
          </h1>
          <p className="mt-5 text-sm leading-relaxed text-emerald-100/80 sm:text-base">
            A secure workspace for field teams to record attendance and capture meaningful
            feedback from entrepreneurs.
          </p>
        </div>

        {/* Footer Note */}
        <p className="relative z-10 text-xs text-emerald-200/60">
          Secure access &bull; Authorized personnel only
        </p>
      </aside>

      {/* Right Sign-in Form Panel */}
      <main className="flex flex-col items-center justify-center bg-[#F7FAF9] px-6 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0D6E5C]">
            Welcome Back
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Sign in to continue
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            Enter your authorized account credentials.
          </p>

          <form onSubmit={handlePrimarySubmit} className="mt-8 space-y-5">
            <div>
              <label
                htmlFor="login-user-id"
                className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-600"
              >
                User Name / ID
              </label>
              <input
                id="login-user-id"
                type="text"
                value={userIdInput}
                onChange={(e) => setUserIdInput(e.target.value)}
                placeholder="Enter your user ID"
                autoComplete="username"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0D6E5C] focus:outline-none focus:ring-2 focus:ring-[#0D6E5C]/15"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-slate-600"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0D6E5C] focus:outline-none focus:ring-2 focus:ring-[#0D6E5C]/15"
              />
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200/80 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0D6E5C] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#095547] focus:outline-none focus:ring-2 focus:ring-[#0D6E5C] focus:ring-offset-2"
            >
              <span>Login</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Subtle Demo Access Box */}
          <div className="mt-4 rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-center text-xs text-slate-500">
            <span className="font-semibold text-slate-700">Demo access:</span>{' '}
            <code className="text-slate-600">admin</code> /{' '}
            <code className="text-slate-600">admin123</code> &nbsp;or&nbsp;{' '}
            <code className="text-slate-600">user</code> /{' '}
            <code className="text-slate-600">user123</code>
          </div>

          {/* User Fallback Access Trigger */}
          <div className="mt-5 text-center">
            <button
              type="button"
              onClick={() => {
                setShowFallback((prev) => !prev);
                setFallbackError('');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D6E5C] underline decoration-[#0D6E5C]/50 underline-offset-4 transition hover:text-[#084C3E]"
            >
              <span>User fallback access</span>
            </button>

            {showFallback && (
              <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <KeyRound className="h-4 w-4 text-[#0D6E5C]" />
                  <span>Fallback OTP Verification</span>
                </div>

                <input
                  id="fallback-otp"
                  type="text"
                  inputMode="numeric"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  placeholder="Enter OTP code (optional for preview)"
                  aria-label="One-Time Password"
                  className="mb-3 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0D6E5C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D6E5C]/15"
                />

                {fallbackError && (
                  <p className="mb-3 text-xs font-medium text-rose-600">{fallbackError}</p>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleFallbackAccess('admin')}
                    className="rounded-lg border border-slate-200 bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
                  >
                    Admin OTP
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFallbackAccess('user')}
                    className="rounded-lg bg-[#0D6E5C] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#095547]"
                  >
                    User OTP
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
```

### `src/screens/UuidSearchScreen.tsx`

```tsx
import React, { useState } from 'react';
import { ArrowRight, Search, UserX } from 'lucide-react';
import { EntrepreneurRecord } from '../types';

interface UuidSearchScreenProps {
  records: EntrepreneurRecord[];
  onSelectRecord: (recordId: string) => void;
}

export const UuidSearchScreen: React.FC<UuidSearchScreenProps> = ({
  records,
  onSelectRecord,
}) => {
  const [uuidInput, setUuidInput] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [matchedRecord, setMatchedRecord] = useState<EntrepreneurRecord | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = uuidInput.trim().toLowerCase();

    if (!query) {
      setHasSearched(true);
      setMatchedRecord(null);
      return;
    }

    const exactMatch = records.find((rec) => rec.id.toLowerCase() === query) ?? null;
    setMatchedRecord(exactMatch);
    setHasSearched(true);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 pt-4 sm:pt-8">
      {/* Page Title */}
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0D6E5C]">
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
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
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
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0D6E5C] focus:outline-none focus:ring-2 focus:ring-[#0D6E5C]/15"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#0D6E5C] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#095547] focus:outline-none focus:ring-2 focus:ring-[#0D6E5C] focus:ring-offset-2 sm:shrink-0"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      {/* Results Area: Completely empty before search */}
      {hasSearched && (
        <div>
          {matchedRecord ? (
            <button
              type="button"
              onClick={() => onSelectRecord(matchedRecord.id)}
              className="group w-full rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-sm transition hover:border-[#0D6E5C]/40 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#0D6E5C] sm:p-6"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-lg font-bold text-slate-900 group-hover:text-[#0D6E5C]">
                      {matchedRecord.entrepreneurName}
                    </h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        matchedRecord.attendanceStatus === 'Attended'
                          ? 'bg-[#E6F4F1] text-[#0D6E5C]'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {matchedRecord.attendanceStatus}
                    </span>
                  </div>

                  <p className="mt-1 font-mono text-xs text-slate-400">
                    {matchedRecord.id}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-8 text-xs">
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

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E6F4F1] text-[#0D6E5C] transition group-hover:bg-[#0D6E5C] group-hover:text-white">
                  <ArrowRight className="h-4 w-4" />
                </div>
              </div>
            </button>
          ) : (
            <div
              role="status"
              className="rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-sm"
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
```

### `src/screens/PersonDetailsScreen.tsx`

```tsx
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
  ) => void;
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
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    setAttendanceStatus(record.attendanceStatus);
    setSurvey(record.survey);
    setValidationError('');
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(false);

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
    onSave(record.id, attendanceStatus, sanitizedSurvey);
    setSaveSuccess(true);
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
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0D6E5C]">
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
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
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
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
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
                  ? 'border-[#0D6E5C] bg-[#E6F4F1] text-[#0D6E5C]'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <UserCheck className="h-4 w-4" />
              <span>Attended</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAttendanceStatus('Not Attended');
                setSaveSuccess(false);
              }}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                attendanceStatus === 'Not Attended'
                  ? 'border-amber-500 bg-amber-50 text-amber-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <XCircle className="h-4 w-4" />
              <span>Not Attended</span>
            </button>
          </div>
        </section>

        {/* 5-Question Survey Card */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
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
                    <span className="mr-2 text-xs font-bold text-[#0D6E5C]">Q{q.number}</span>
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
                              ? 'border-[#0D6E5C] bg-[#E6F4F1] text-[#0D6E5C]'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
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
                        className="w-full rounded-xl border border-[#0D6E5C] bg-white px-4 py-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0D6E5C]/15 sm:text-sm"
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
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white/95 px-5 py-3.5 shadow-lg backdrop-blur sm:flex-row sm:items-center">
            <div className="text-xs">
              {validationError ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-rose-600">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{validationError}</span>
                </span>
              ) : saveSuccess ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0D6E5C]">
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
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D6E5C] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#095547] focus:outline-none focus:ring-2 focus:ring-[#0D6E5C] focus:ring-offset-2 sm:shrink-0"
            >
              <span>Save &amp; Submit</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
```

### `src/screens/AdminDashboardScreen.tsx`

```tsx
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
```
