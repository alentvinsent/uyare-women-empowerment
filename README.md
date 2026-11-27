# Uyare — Women Empowerment Attendance & Field Survey Web Application

A responsive **React web application** (**Uyare — Field Operations & Survey Portal**, online-only) for tracking attendance and a 5-question survey across ~1,500 entrepreneur records, with role-based access for **1 Admin** and **100 Authorized Users**.

> **Current Scope:** Frontend UI Only (using in-memory / `localStorage` state with 1,500 pre-loaded mock records for interactive preview). Backend (BE) implementation is tracked in Phase 8 and remains unchecked until BE work begins.

---

## Implementation Plan & Progress Tracker

### Phase 1: Project Setup & Architecture
- [x] Initialize React + Vite + TypeScript project structure
- [x] Configure Tailwind CSS and responsive typography/design tokens
- [x] Set up clean modular folder structure (`src/types/`, `src/data/`, `src/components/`, `src/screens/`, `src/assets/`)
- [x] Configure **Uyare** app branding and circular transparent logo (`src/assets/uyare-logo.png`) across `index.html` (page title & favicon), `LoginScreen`, and `Navbar`
- [x] Remove legacy prototype code and configure Vite `index.html` entry point

### Phase 2: Data Model & Pre-loaded Dataset (Frontend Mock State)
- [x] Define TypeScript interfaces matching the exact schema:
  - `id` (unique UUID), `entrepreneurName`, `panchayatName`, `panchayatId`, `homeAddress`, `personalPhone`, `enterpriseName`, `enterpriseAddress`, `enterprisePhone`
  - `attendanceStatus`: `"Attended" | "Not Attended"`
  - `survey`: `q1`–`q5` with `{ answer: "Yes" | "No" | "Other" | "", otherText: string }`
  - `audit`: `{ updatedByUserId: string, updatedAt: string }`
- [x] Generate deterministic 1,500 pre-loaded records with realistic UUIDs, panchayats, and enterprise details
- [x] Configure auth accounts mock list (`1 Admin` + `100 Authorized Users`) and React state persistence (`localStorage` backed UI state until BE is connected)

### Phase 3: Login Screen & Role-Based Routing
- [x] Build responsive Login screen with **User Name / ID** and **Password** inputs + **Login** button
- [x] Implement role-based routing:
  - **Admin** -> **Admin Dashboard**
  - **Authorized User** -> **UUID Search Screen**
- [x] Add clickable **"User fallback access"** trigger below the login form
- [x] Reveal two fallback access options when clicked:
  - **Admin OTP** -> enters **Admin Dashboard**
  - **User OTP** -> enters **UUID Search Screen**
- [x] Add top navigation header with active user badge, role indicator, and **Logout** action

### Phase 4: Regular User — UUID Search Screen
- [x] Enforce **strict privacy / zero exposure on load** (results area completely empty before searching; no default list; no name/phone search)
- [x] Build **UUID input** field and **Search** button
- [x] Match only on **exact UUID** when Search is triggered
- [x] Display single matching result card with:
  - **Entrepreneur Name**
  - **Person ID (UUID)**
  - **Panchayat Name**
  - **Panchayat ID**
- [x] Make result card clickable to open **Person Details & Survey Screen**
- [x] Show clear **"No matching record found"** state when UUID does not match (without exposing other records)

### Phase 5: Person Details & Survey Screen
- [x] Build **Profile Header** displaying all 9 record fields:
  - Entrepreneur Name, Person ID (UUID), Panchayat Name, Panchayat ID, Home Address, Personal Phone, Enterprise Name, Enterprise Address, Enterprise Phone
- [x] Build **Attendance Selector** (`Attended` / `Not Attended` toggle buttons)
- [x] Build **5 Survey Questions (`Q1`–`Q5`)** with **Yes**, **No**, and **Other** radio options
- [x] Dynamically reveal required custom text input immediately when **Other** is selected
- [x] Enforce mandatory validation on all 5 questions (and non-empty `otherText` when `Other` is selected) before saving
- [x] Implement **Save / Submit** updating `attendanceStatus`, `survey`, `updatedByUserId`, and `updatedAt` ISO timestamp
- [x] Support loading previously saved answers & status on re-search/re-open for editing and re-submission

### Phase 6: Admin Dashboard (Single Admin)
- [x] Build **Summary Counters** showing live counts for **Total Records**, **Attended**, and **Not Attended**
- [x] Build search input (by **UUID**, **Entrepreneur Name**, or **Phone**)
- [x] Build **"Show Filters"** checkbox that toggles visibility of:
  - **Panchayat** dropdown filter
  - **Attendance Status** filter (`All`, `Attended`, `Not Attended`)
- [x] Build paginated **Records List** displaying key details and status across 1,500 records
- [x] Allow clicking any record row/card to open **Person Details & Survey Screen** for viewing/editing
- [x] Ensure **zero CSV/Excel upload or export/download buttons** exist in the UI

### Phase 7: Responsive Polish & UI Verification
- [x] Ensure mobile-first responsiveness across mobile, tablet, and desktop viewports
- [x] Verify production build (`npm run build`) succeeds with zero TypeScript/Vite errors
- [x] Update completed UI task checkboxes (`[x]`) in `README.md`

### Phase 8: Backend Implementation (BE) — *Not Implemented Yet*
- [ ] Set up backend API server (Node.js/Express or FastAPI) and database (PostgreSQL / SQLite)
- [ ] Create database schema & seed script for ~1,500 entrepreneur records and 101 user accounts (`1 Admin` + `100 Authorized Users`)
- [ ] Implement authentication endpoints (`POST /api/auth/login`, `POST /api/auth/fallback-otp`) with JWT/session tokens and role guards
- [ ] Implement exact-UUID lookup endpoint (`GET /api/records/:uuid`) for regular users with zero-leakage authorization
- [ ] Implement admin search, filter, and summary stats endpoints (`GET /api/admin/records`, `GET /api/admin/stats`)
- [ ] Implement record attendance & survey update endpoint (`PUT /api/records/:uuid`) with server-side validation and audit logging (`updatedByUserId`, `updatedAt`)
- [ ] Connect React frontend API client to live backend endpoints and replace mock state

---

## Running the UI Locally

```bash
npm install
npm run dev
```

### UI Preview Credentials & Sample Test UUIDs
- **Admin:** `admin` or `admin-001` / `admin123` (or click **User fallback access** -> **Admin OTP**)
- **Authorized Users:** `user` or `user-001` through `user-100` / `user123` (or click **User fallback access** -> **User OTP**)
- **Sample UUIDs for Regular User Search:**
  - `550e8400-e29b-41d4-a716-446655440001` (Anita Devi — Rampur / PN-RMP-014)
  - `550e8400-e29b-41d4-a716-446655440002` (Not Attended initially)
  - `550e8400-e29b-41d4-a716-446655440006` (Attended initially, pre-filled survey)
