# SafeCampus — Comprehensive Project Architecture & Academic Documentation

> **Prepared for B.Tech Computer Science & Engineering (CSE) Academic Presentation, Viva Voce & Technical Review.**
> **Project Name:** SafeCampus — Human-Centred Campus Safety & Incident Companion
> **Stack:** React 19, JavaScript (ES6+), JSX, Vite 8, React Router v7, Lucide Icons, Browser LocalStorage API

---

## 1. Executive Summary & Purpose

**SafeCampus** is an experience-driven, human-centred web application designed to bridge communication between university students and campus security operations. Unlike generic corporate SaaS dashboards, SafeCampus was designed around two symbiotic pillars:

1. **Experience Through Excellence:** An intuitive, accessible, WCAG 2.2 AA compliant reporting and incident tracking experience that respects user privacy, minimizes cognitive burden during stressful moments, and provides clear, reassuring feedback.
2. **Experience Through Exploration:** An everyday **Campus Companion** offering an interactive **Campus Atlas** (spatial building explorer with emergency points and well-lit corridors), **Signal Atlas** (aggregated community safety trends), and curated **Safety Resources**.

---

## 2. Technology Stack & Architectural Justifications

| Technology | Role | Justification |
| :--- | :--- | :--- |
| **React 19** | Frontend Component Framework | Declarative UI rendering, predictable state updates using standard hooks (`useState`, `useEffect`, `useMemo`), and efficient component re-use. |
| **Vite 8** | Build Tool & Dev Server | Lightning-fast Hot Module Replacement (HMR) and optimized Rollup/LightningCSS production bundling (~250ms build times). |
| **JavaScript & JSX** | Core Language | Standard, readable ECMAScript without TypeScript overhead, making the codebase accessible for academic inspection and viva explanation. |
| **React Router DOM v7** | Client-Side Routing | Declarative routing with nested layouts (`<ProtectedRoute />` and `<AppLayout />`), route-level role-based authorization, and browser history management. |
| **Lucide React** | Scalable Vector Icons | Lightweight, tree-shakeable SVG icons rendered inline without external icon font network requests. |
| **Browser LocalStorage API** | Client-Side Persistence Layer | Zero-backend architectural persistence, ideal for self-contained academic demonstrations without database dependencies. |
| **Custom CSS & CSS Variables** | Design System & Styling | Modern design token system based on warm paper surfaces, charcoal ink, and terracotta accents with zero heavy CSS framework bloat. |

---

## 3. Directory & File Structure

```
safecampus/
├── index.html                     # HTML5 root shell with viewport and font imports
├── vite.config.js                 # Vite build & plugin configuration
├── package.json                   # Project metadata, scripts, and dependencies
├── README.md                      # Primary project overview, credentials, and quickstart
├── PROJECT_DOCUMENTATION.md       # Complete architectural documentation (this file)
├── TESTING_AND_ISSUE_LOG.md       # Quality assurance log & problem-solving audit
├── public/                        # Static assets (favicons, SVG icons)
└── src/
    ├── main.jsx                   # Application entry point: mounts BrowserRouter and AuthProvider
    ├── App.jsx                    # Route switchboard with role-guarded routes
    ├── index.css                  # Global design tokens (CSS variables), typography, and resets
    ├── App.css                    # Component styles, layout architecture, and responsive queries
    ├── context/
    │   └── AuthContext.jsx        # Authentication Provider, demo accounts, and login/logout state
    ├── components/
    │   ├── AppLayout.jsx          # Shell with responsive sidebar, mobile drawer, and topbar
    │   └── ProtectedRoute.jsx     # Route guard enforcing authentication and role permissions
    ├── data/
    │   └── campusData.js          # Single source of truth for categories, statuses, and demo locations
    ├── utils/
    │   └── Storage.js             # Data access layer for LocalStorage CRUD operations
    └── pages/
        ├── Login.jsx              # Sign-in portal with quick one-click demo credentials
        ├── Dashboard.jsx          # Dual-role dashboard (Student Companion vs Security Desk)
        ├── ReportIncident.jsx     # 5-step guided incident reporting journey
        ├── MyReports.jsx          # Incident tracking with 4-step status progression timeline
        ├── CampusAtlas.jsx        # Signature interactive SVG campus map & facility inspector
        ├── ManageIncidents.jsx    # Security triage workspace with assignment & status controls
        ├── Hotspots.jsx           # Signal Atlas: Aggregated trends and community insights
        └── SafetyTips.jsx         # Categorized safety resource centre & emergency checklist
```

---

## 4. Component Responsibilities & Implementation Details

### A. Authentication & State Management (`src/context/AuthContext.jsx`)
- **Pattern:** React Context API + Custom Hook (`useAuth()`).
- **Initial State:** Reads `safecampus_user` from `localStorage` using a lazy initializer function.
- **Login:** Matches entered email and password against predefined demo users:
  - `student@campus.edu` (Role: `student`)
  - `security@campus.edu` (Role: `security`)
- **Persistence:** On successful authentication, writes user object `{ id, name, email, role }` to `localStorage`. On logout, clears the storage key and sets `user` to `null`.

### B. Routing & Route Protection (`src/App.jsx` & `src/components/ProtectedRoute.jsx`)
- `ProtectedRoute` evaluates `user` state:
  - If `user === null`: Redirects unauthenticated requests to `/login`.
  - If `allowedRoles` is passed (e.g. `['student']`) and `user.role` does not match: Redirects user safely to `/dashboard`.
- Nested Route Hierarchy:
  ```jsx
  <Route element={<ProtectedRoute />}>
    <Route element={<AppLayout />}>
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/atlas" element={<CampusAtlas />} />
      <Route element={<ProtectedRoute allowedRoles={['student']} />}>
        <Route path="/report" element={<ReportIncident />} />
        <Route path="/reports" element={<MyReports />} />
      </Route>
      <Route element={<ProtectedRoute allowedRoles={['security']} />}>
        <Route path="/manage-incidents" element={<ManageIncidents />} />
      </Route>
      <Route path="/hotspots" element={<Hotspots />} />
      <Route path="/tips" element={<SafetyTips />} />
    </Route>
  </Route>
  ```

### C. Data Access Layer (`src/utils/Storage.js`)
Handles all serialization and deserialization of incident reports stored under the key `safecampus_reports`.
- `getReports()`: Reads and parses reports array. Defaults safely to `[]` if storage is empty or corrupted.
- `saveReport(newReport)`: Prepends the report to the list (`[newReport, ...existing]`) and persists it.
- `updateReport(reportId, changes)`: Updates matching report attributes (e.g., `status`, `assignedTo`) immutably using `.map()` and persists the array.

### D. Incident Report Data Schema
Every report saved in `localStorage` follows this consistent JSON structure:
```json
{
  "id": "SC-LX982ABC",
  "reporterId": 1,
  "reporterName": "Student User",
  "category": "Infrastructure Issues",
  "location": "Central Library & Commons (Demo) (2nd Floor Stairwell)",
  "description": "Broken overhead pathway light on the exterior staircase.",
  "anonymous": false,
  "status": "Submitted",
  "assignedTo": "Security Officer 2",
  "createdAt": "2026-11-28T19:30:00.000Z"
}
```

---

## 5. Key Workflows & User Journeys

### A. Student Reporting Workflow (5-Step Guided Journey)
1. **Category Selection:** Student selects from 7 clear incident categories (`Harassment`, `Theft`, `Bullying`, `Physical Violence`, `Suspicious Activity`, `Infrastructure Issues`, `Other`).
2. **Location Selection:** Student selects a preset campus building from `DEMO_CAMPUS_LOCATIONS` or enters specific floor/room details.
3. **Description & Context:** Textarea input requiring at least 10 characters with real-time character counter and guidance prompt.
4. **Privacy Choice:** Student selects between:
   - **Identified Reporting:** Reporter name is shared with security officers for follow-up.
   - **Anonymous Reporting:** Reporter name is withheld (`reporterName: null`). Security staff sees only "Anonymous Student".
5. **Review & Confirmation:** Summary card allows student to verify details and navigate backward without data loss before confirming.
6. **Submission Confirmation:** Generates a unique Case ID (`SC-XXXXXX`) with a 1-click clipboard copy button and direct links to track the case.

### B. Student Incident Tracking & Status Timeline (`MyReports.jsx`)
- Displays only reports matching `report.reporterId === user.id`.
- Filter tabs for `All`, `Active`, and `Resolved` with search by ID or location.
- **Visual Status Timeline:** Clicking a report opens a case inspection modal featuring a 4-step progress node:
  $$\text{Submitted} \longrightarrow \text{Under Review} \longrightarrow \text{In Progress} \longrightarrow \text{Resolved}$$
- Explains institutional meaning of current status in plain language.

### C. Signature Experience: The Campus Atlas (`CampusAtlas.jsx`)
- **Interactive SVG Map:** Fully custom vector campus layout showing campus zones, pathways, arterial roads, and water features.
- **Selectable Pins:** Interactive SVG group nodes (`<g>`) with keyboard accessibility (`tabIndex={0}`, `onKeyDown` for Enter/Space).
- **Inspector Drawer:** Selecting a building reveals its code, architectural description, verified safety amenities (AED, First Aid, Guard Desk, CCTV, Call Box), emergency telephone extension, and aggregated signal count.
- **Privacy Enforcement:** Strictly aggregated signal counts. No individual incident narratives or student identities are ever displayed.
- **Direct Connection:** "Report Concern at this Location" pre-fills the location in the reporting form automatically via `useLocation` state.

### D. Security Response Desk (`ManageIncidents.jsx`)
- Operational metric cards: Total Logged, Awaiting Review, Unassigned Active, Resolved.
- Triage Queue Table with multi-criteria filtering: Search query, Category filter, Status filter, and Officer Assignment filter.
- Case Inspection Workspace:
  - Clear indicator for Anonymous vs Identified student reports.
  - One-click Security Officer Assignment dropdown (`STAFF_MEMBERS`).
  - One-click Case Status Update dropdown (`STATUS_OPTIONS`).
  - Instant LocalStorage synchronization and confirmation toast.

### E. Campus Intelligence: Signal Atlas (`Hotspots.jsx`)
- High-level analytics: Total Reports, Active Hotspots ($\ge 2$ incidents), Resolution Percentage, 7-Day Velocity.
- Pure CSS accessible bar charts showing:
  - Frequent reporting locations.
  - Category distribution breakdown with percentages.
  - 7-day reporting trend columns.
  - Operational resolution ratio bar (Resolved vs Open).
- **Ethical Safeguard Notice:** Explains that high report counts indicate community vigilance and maintenance reporting, not intrinsic campus danger.

---

## 6. Design System & Accessibility (WCAG 2.2 AA)

### Visual Foundations
- **Canvas:** Warm paper off-white (`#f8f6f2`) and pure white surface (`#ffffff`).
- **Typography:** Deep charcoal ink (`#1c2027`) and muted slate (`#4a5462`) for maximum legibility without harsh black-on-white glare.
- **Accent:** Restrained terracotta (`#c4542d`) and safety-amber wash (`#f9eae4`).
- **Borders & Shadows:** Architectural stone lines (`#d8d2c6`) and soft diffuse paper shadows.

### Accessibility Implementations
- **Contrast Ratios:** All text elements exceed 4.5:1 contrast against their surfaces.
- **Semantic HTML:** `<main>`, `<aside>`, `<header>`, `<nav>`, `<section>`, `<article>`, `<table>`.
- **Keyboard Navigation:** Explicit `:focus-visible` focus rings with 2px offset; modal trapping; Escape key closes mobile navigation and detail modals.
- **Reduced Motion:** Fully complies with `@media (prefers-reduced-motion: reduce)` by disabling transitions and animations for motion-sensitive users.
- **Screen Reader Support:** Appropriate ARIA attributes (`aria-expanded`, `aria-controls`, `aria-label`, `role="radiogroup"`, `role="tab"`, `aria-live="polite"`).

---

## 7. How to Demonstrate During Viva / Presentation

1. **Step 1: Sign In as Student**
   - Navigate to `/login`.
   - Click "Use Student Account" to autofill `student@campus.edu` / `student123`.
   - Explain context-based authentication and LocalStorage session storage.
2. **Step 2: Explore Student Companion Dashboard**
   - Highlight the prominent "Report a Campus Safety Concern" hero CTA.
   - Point out the active case snapshot card and emergency directory.
3. **Step 3: Submit an Incident via Guided Journey**
   - Click "Start Guided Report" (`/report`).
   - Walk through the 5 steps: Category $\rightarrow$ Location $\rightarrow$ Description $\rightarrow$ Privacy $\rightarrow$ Review.
   - Submit and showcase the generated Case ID confirmation.
4. **Step 4: Track the Case in My Reports**
   - Navigate to `/reports`.
   - Click the submitted report card to open the case inspection modal.
   - Explain the 4-step status progression timeline.
5. **Step 5: Explore the Campus Atlas**
   - Navigate to `/atlas`.
   - Filter by "Emergency Call Box" or "24/7 Security Desk".
   - Click "Central Library" on the interactive SVG canvas to show building amenities and aggregated safety signal counts.
6. **Step 6: Sign Out and Sign In as Security**
   - Click "Sign Out".
   - Click "Use Security Account" (`security@campus.edu` / `security123`).
7. **Step 7: Triage and Resolve in Response Desk**
   - Navigate to `/manage-incidents`.
   - Search for the Case ID created in Step 3.
   - Click "Inspect", assign "Security Officer 2", and change status from "Submitted" to "Under Review", then "Resolved".
8. **Step 8: Verify Real-Time LocalStorage Sync**
   - Open `/hotspots` (Signal Atlas) to show the updated resolution percentage and analytics.
   - Log back into Student to show that the student's status timeline now displays "Resolved".
