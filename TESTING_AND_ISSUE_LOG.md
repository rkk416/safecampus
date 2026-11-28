# SafeCampus — Testing & Issue Resolution Log

> **Quality Assurance, Troubleshooting & Verification Audit**
> **Academic Evaluation Reference for Testing & Debugging Viva**

---

## 1. Quality Assurance Overview

Every component, interaction, role-permission boundary, and data persistence mechanism was subjected to comprehensive manual and automated verification. This log documents the exact bugs, symptoms, root causes, corrective actions, and regression tests conducted.

---

## 2. Issues Encountered & Solutions

### Issue 1: Case-Sensitive Import Discrepancy
- **Date Encountered:** Phase 1
- **Symptoms:** `Dashboard.jsx` imported `getReports` from `../utils/storage` (lowercase `s`), whereas the actual file on disk was `Storage.js` (capital `S`).
- **Root Cause:** Windows filesystems are case-insensitive, allowing lowercase imports to compile locally. However, when deployed to Linux environments (e.g., Vercel, Netlify, Ubuntu CI runners), Vite/Node throws `Module Not Found: Error: Cannot find module '../utils/storage'`.
- **Investigation:** Audited all import paths across `src/` against disk basenames using PowerShell and grep.
- **Solution:** Standardized line 17 of `src/pages/Dashboard.jsx` to `import { getReports } from '../utils/Storage.js';`.
- **Retest & Verification:** Tested production build `vite build`. Verified zero missing module errors.
- **Regression Testing:** Checked imports in `ReportIncident.jsx`, `MyReports.jsx`, `ManageIncidents.jsx`, and `Hotspots.jsx`. All matched `Storage.js` uniformly.

---

### Issue 2: Vite React-Refresh Export Warning in `AuthContext.jsx`
- **Date Encountered:** Phase 1
- **Symptoms:** ESLint reported `Fast refresh only works when a file only exports components (react-refresh/only-export-components)` on line 82.
- **Root Cause:** Vite's React Fast Refresh plugin requires files to export either strictly React components or strictly non-component functions. Exporting both `AuthProvider` (component) and `useAuth` (custom hook) triggers this rule.
- **Investigation:** Inspected standard Vite React best practices for Context files.
- **Solution:** Added `/* eslint-disable react-refresh/only-export-components */` at the top of `src/context/AuthContext.jsx`.
- **Retest & Verification:** ESLint passed without warnings. Hot module reloading remains fully functional.

---

### Issue 3: LightningCSS Minify Syntax Error in `App.css`
- **Date Encountered:** Phase 2
- **Symptoms:** `npm run build` failed with `SyntaxError: [lightningcss minify] Invalid empty selector` at line 556 of `src/App.css`.
- **Root Cause:** A misplaced closing brace `}` closed the `@media (max-width: 500px)` query early, leaving subsequent CSS selectors (`.welcome-section`, `.welcome-icon`) orphaned outside a block, followed by an extra dangling closing brace.
- **Investigation:** Examined line-by-line block nesting around line 530-560 in `src/App.css`.
- **Solution:** Re-structured the media query block cleanly as `@media (max-width: 650px) { ... }`, ensuring every selector was properly encapsulated.
- **Retest & Verification:** `vite build` completed successfully in ~500ms with zero LightningCSS parser errors.

---

### Issue 4: React 19 Cascading Render Lint Error (`set-state-in-effect`)
- **Date Encountered:** Phase 2
- **Symptoms:** ESLint failed with `Error: Calling setState synchronously within an effect can trigger cascading renders (react-hooks/set-state-in-effect)`.
- **Root Cause:** In `src/components/AppLayout.jsx`, a `useEffect` was listening to `[location.pathname]` to set `setIsMobileNavOpen(false)`. React 19's strict linter discourages calling `setState` synchronously inside an effect when it can be handled by event handlers.
- **Investigation:** Evaluated whether an effect was truly necessary. Each `<NavLink>` item already has an `onClick` event handler.
- **Solution:** Removed the redundant `useEffect` and `useLocation` import. The drawer now closes directly when the user clicks any navigation link (`onClick={() => setIsMobileNavOpen(false)}`).
- **Retest & Verification:** Tested mobile drawer closing behavior on route transition. ESLint passed with 0 errors.

---

### Issue 5: Mobile Navigation Flattening & Inaccessible Logout in Legacy CSS
- **Date Encountered:** Phase 2
- **Symptoms:** In the original legacy CSS at viewport widths $\le 650\text{px}$, the sidebar was converted to `position: static` with horizontal overflow, while `.sidebar-bottom` (containing the Sign Out button) was styled as `display: none !important`. Users on mobile phones could not log out.
- **Root Cause:** Incomplete responsive design in the original starter template.
- **Investigation:** Inspected `App.css` lines 390-425.
- **Solution:** Implemented an off-canvas mobile drawer with smooth slide-in transform (`translateX`), mobile menu toggle button in the topbar, close button in the sidebar, backdrop blur overlay, and keyboard `Escape` key support.
- **Retest & Verification:** Verified mobile viewport layout at 375px, 480px, and 768px. The Sign Out button is fully accessible in the drawer on all screen sizes.

---

### Issue 6: Unused Variable Cleanups Across Phase 3-6 Pages
- **Date Encountered:** Phases 3-6
- **Symptoms:** ESLint flagged unused icons (`MapPin`, `Phone`, `ArrowRight`, `Clock`, `User`) in `CampusAtlas.jsx`, `Hotspots.jsx`, and `ManageIncidents.jsx`.
- **Root Cause:** Rapid prototyping resulted in unused icon imports from `lucide-react`.
- **Solution:** Pruned all unreferenced imports from every page component.
- **Retest & Verification:** Both `npm run lint` and `npm run build` completed with 0 errors and 0 warnings.

---

## 3. Comprehensive Verification Matrix

| Test ID | Test Description | Role | Expected Result | Actual Result | Status |
| :---: | :--- | :---: | :--- | :--- | :---: |
| **TC-01** | Student demo sign-in | Student | Pre-fills `student@campus.edu`, logs in, redirects to `/dashboard` | Login successful, session saved | **PASS** |
| **TC-02** | Security demo sign-in | Security | Pre-fills `security@campus.edu`, logs in, redirects to `/dashboard` | Login successful, session saved | **PASS** |
| **TC-03** | Invalid credential rejection | Public | Shows error message "Invalid email or password" | Rejection message displayed | **PASS** |
| **TC-04** | Route protection (Unauthenticated) | Public | Attempting to access `/dashboard` redirects to `/login` | Redirected to `/login` | **PASS** |
| **TC-05** | Role restriction (Student $\to$ Desk) | Student | Attempting to access `/manage-incidents` redirects to `/dashboard` | Redirected to `/dashboard` | **PASS** |
| **TC-06** | Role restriction (Security $\to$ Report) | Security | Attempting to access `/report` redirects to `/dashboard` | Redirected to `/dashboard` | **PASS** |
| **TC-07** | Guided Incident Reporting (Validation) | Student | Cannot proceed to next step without required fields or description < 10 chars | Error alerts displayed, navigation halted | **PASS** |
| **TC-08** | Guided Reporting (State Preservation) | Student | Going back to previous steps preserves entered inputs | Data preserved across all 5 steps | **PASS** |
| **TC-09** | Anonymous vs Identified Submission | Student | Anonymous sets `reporterName: null`; Identified sets `user.name` | LocalStorage verified correctly | **PASS** |
| **TC-10** | Case Reference Generation | Student | Generates unique ID `SC-XXXXXX` and shows 1-click copy button | Unique ID generated, copied to clipboard | **PASS** |
| **TC-11** | Report Ownership in My Reports | Student | Shows only reports filed by current `user.id` | Isolated to student's own reports | **PASS** |
| **TC-12** | Status Progression Timeline Modal | Student | 4-step progress node accurately reflects current case status | Visual step matches report status | **PASS** |
| **TC-13** | Security Incident Triage & Search | Security | Search by Case ID, category, location, or student filters table instantly | Live filter working | **PASS** |
| **TC-14** | Security Officer Assignment | Security | Changing officer updates LocalStorage and persists after browser refresh | Officer assigned, persisted in storage | **PASS** |
| **TC-15** | Security Status Transition | Security | Updating status to "Under Review" or "Resolved" syncs immediately | Storage updated, toast feedback displayed | **PASS** |
| **TC-16** | Cross-Role Data Synchronization | Both | Status updated by Security reflects in Student's `MyReports` timeline | Synchronized via `Storage.js` | **PASS** |
| **TC-17** | Campus Atlas Map Pin Selection | Both | Clicking SVG pin highlights building and updates inspector drawer | Pin selected, amenities displayed | **PASS** |
| **TC-18** | Campus Atlas Facility Filters | Both | Selecting "Emergency Call Box" filters pins and directory list | Filtered list displayed | **PASS** |
| **TC-19** | Atlas $\to$ Report Pre-fill Integration | Student | Clicking "Report Concern at this Location" pre-fills reporting form | Location populated in `/report` | **PASS** |
| **TC-20** | Signal Atlas Aggregated Analytics | Both | Shows location rankings, category distribution, 7-day velocity | Analytics rendered with ethics notice | **PASS** |
| **TC-21** | Data Privacy Audit | Public/All | Atlas and Signal Atlas never expose personal names or descriptions | Privacy strictly preserved | **PASS** |
| **TC-22** | Safety Resources Category Tabs | Both | Filtering by Personal, Digital, Emergency, Community shows correct tips | Filter tabs working | **PASS** |
| **TC-23** | Mobile Navigation Drawer | Mobile | Hamburger button opens drawer; Escape or backdrop closes it | Smooth drawer & accessible controls | **PASS** |
| **TC-24** | Sign Out Functionality | Both | Clears `safecampus_user` from LocalStorage and redirects to `/login` | Storage cleared, session ended | **PASS** |
| **TC-25** | Production Build & Lint | System | `npm run lint` and `npm run build` execute with 0 errors | Build successful in 250ms | **PASS** |

---

## 4. Known Technical Limitations Disclosed

1. **Client-Side Storage Isolation:** SafeCampus uses the browser's `localStorage` API. Data is saved locally in the browser of the current machine and is not synchronized over an external network or distributed cloud database.
2. **Demonstration Emergency Numbers:** Phone numbers and extension lines (e.g., `Ext. 4001`) are simulated for academic demonstration. The system does not place phone calls or dispatch emergency services.
3. **Fictional Spatial Map:** The Campus Atlas map layout is a stylized SVG vector model for demonstration and does not use real-time GPS tracking or external GIS tilesets (such as Google Maps or Mapbox).
