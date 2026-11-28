# SafeCampus — Safety Incident & SOS Reporting

> **A premium, human-centred university safety companion & incident management platform.**
> Built with React 19, Vite 8, JavaScript (ES6+), React Router v7, and Lucide React.

---

## 📌 Project Overview

**SafeCampus** is an experience-driven campus safety web application created to make university safety accessible, transparent, and trustworthy. Rather than an ordinary generic incident dashboard, SafeCampus functions as an everyday **Campus Companion** combining:

1. **Effortless Incident Reporting:** A 5-step guided reporting journey with clear privacy choices (Identified or Anonymous) and instant case reference generation.
2. **Transparent Case Tracking:** A visual 4-step status progression timeline allowing students to monitor report reviews from submission to resolution.
3. **The Signature Campus Atlas:** An interactive spatial explorer showcasing campus zones, emergency call boxes, 24/7 security posts, medical clinics, and well-lit paths.
4. **Security Response Desk:** A high-efficiency operational workspace for security staff to triage, assign officers, and update incident statuses in real time.
5. **The Signal Atlas:** Aggregated campus intelligence presenting reporting trends and category distributions without exposing private student identities.

---

## 🛠️ Technology Stack

- **Framework:** React 19.3
- **Build Tool:** Vite 8.3
- **Language:** JavaScript & JSX (No TypeScript)
- **Routing:** React Router DOM v7
- **Icons:** Lucide React
- **Persistence:** Browser LocalStorage API
- **Design System:** Custom CSS tokens (warm paper canvas, charcoal ink, terracotta accents)

---

## 🚀 Quickstart & Installation

### Prerequisites
- Node.js (v18.0 or higher recommended)
- npm (v9.0 or higher)

### Setup Instructions
1. **Clone or open the project directory:**
   ```bash
   cd safecampus
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the local development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

4. **Run production build & preview:**
   ```bash
   npm run build
   npm run preview
   ```

5. **Run code linting:**
   ```bash
   npm run lint
   ```

---

## 🔑 Demo Login Credentials

The application includes convenient one-click demo login buttons on the `/login` page:

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Student** | `student@campus.edu` | `student123` | Dashboard, Campus Atlas, Guided Reporting, My Reports, Signal Atlas, Safety Tips |
| **Security Staff** | `security@campus.edu` | `security123` | Security Dashboard, Response Desk (Manage Incidents), Campus Atlas, Signal Atlas, Safety Tips |

---

## 📂 Project Structure

```
safecampus/
├── README.md                      # Primary project overview (this file)
├── PROJECT_DOCUMENTATION.md       # Comprehensive architectural & viva documentation
├── TESTING_AND_ISSUE_LOG.md       # Testing matrix, QA audit, and troubleshooting log
├── src/
│   ├── context/AuthContext.jsx    # Authentication provider & demo accounts
│   ├── components/
│   │   ├── AppLayout.jsx          # Application layout shell & mobile navigation drawer
│   │   └── ProtectedRoute.jsx     # Role-based route guard
│   ├── data/campusData.js         # Single source of truth for categories & demo locations
│   ├── pages/
│   │   ├── Login.jsx              # Sign-in portal with quick demo autofill
│   │   ├── Dashboard.jsx          # Dual-role dashboard (Student Companion vs Security Desk)
│   │   ├── ReportIncident.jsx     # 5-step guided incident reporting journey
│   │   ├── MyReports.jsx          # Incident tracking with 4-step status timeline
│   │   ├── CampusAtlas.jsx        # Signature interactive SVG campus map & inspector
│   │   ├── ManageIncidents.jsx    # Security response desk & triage workspace
│   │   ├── Hotspots.jsx           # Signal Atlas: Aggregated safety trends
│   │   └── SafetyTips.jsx         # Safety resource centre & emergency checklist
│   ├── utils/Storage.js           # LocalStorage CRUD operations
│   ├── App.jsx                    # Route configuration & switchboard
│   ├── index.css                  # Design tokens, variables & resets
│   └── App.css                    # Component styling & responsive media queries
```

---

## ⚠️ Prototype Limitations & Honesty Notice

1. **Client-Side Storage:** SafeCampus is a frontend demonstration application using the browser's `localStorage` API. Data is saved locally in your browser.
2. **Simulated Contact Numbers:** Campus extensions (e.g., `Ext. 4001`) are fictional demonstration numbers. The prototype does not place telephone calls or dispatch actual emergency services.
3. **Stylized Vector Map:** The Campus Atlas map layout is a custom vector model for demonstration and does not use live GPS tracking or external mapping tilesets.

---

## 📚 Detailed Documentation Links

- For complete technical architecture, React hooks analysis, viva voce preparation, and presentation workflows:
  👉 **[PROJECT_DOCUMENTATION.md](file:///d:/backup/projects/safecampus/PROJECT_DOCUMENTATION.md)**
- For full test results, verification pass/fail matrix, and issue resolution log:
  👉 **[TESTING_AND_ISSUE_LOG.md](file:///d:/backup/projects/safecampus/TESTING_AND_ISSUE_LOG.md)**
