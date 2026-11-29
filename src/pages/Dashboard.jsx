// src/pages/Dashboard.jsx
// Primary dashboard — now loads live data from backend APIs.
// Preserves all existing visual design and both role-tailored layouts.

import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck, FilePlus2, ClipboardList, MapPin,
  Clock, AlertCircle, CheckCircle, ArrowRight,
  Phone, Compass, Lightbulb, Info,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { getMyIncidents } from '../api/incidents.js';
import { getAnalyticsSummary } from '../api/analytics.js';
import {
  DEMO_SAFETY_CONTACTS, DEMO_DISCLAIMER, INCIDENT_STATUSES,
} from '../data/campusData.js';

// ==============================================================
// 1. STUDENT COMPANION DASHBOARD
// ==============================================================
function StudentDashboard() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyIncidents()
      .then((data) => setReports(data.incidents || []))
      .catch(() => setReports([]))
      .finally(() => setLoading(false));
  }, []);

  const latestReport = reports[0] || null;

  return (
    <div className="page-container">
      <section className="welcome-banner">
        <div className="welcome-banner-text">
          <div className="status-indicator-pill">
            <span className="pulsing-dot" aria-hidden="true" />
            <span>Campus Safety Desk · Active</span>
          </div>
          <h1>Hello, {user.full_name || user.email}</h1>
          <p>
            Your student safety companion. Report concerns quickly, track your cases,
            and explore campus safety facilities.
          </p>
        </div>
        <div className="welcome-banner-badge" aria-hidden="true">
          <ShieldCheck size={68} strokeWidth={1.3} />
        </div>
      </section>

      <section className="primary-action-card" aria-label="Primary reporting action">
        <div className="primary-action-content">
          <div className="primary-action-icon"><FilePlus2 size={28} /></div>
          <div>
            <h2>Report a Campus Safety Concern</h2>
            <p>
              Speak up about harassment, theft, infrastructure hazards, or suspicious activity.
              Choose between identified or completely anonymous reporting.
            </p>
          </div>
        </div>
        <Link to="/report" className="primary-button hero-report-btn">
          Start Guided Report <ArrowRight size={17} />
        </Link>
      </section>

      <section className="case-snapshot-section">
        <div className="section-title-row">
          <div>
            <h3>Your Recent Report Status</h3>
            <p>Live progress of concerns submitted by your account.</p>
          </div>
          {reports.length > 0 && (
            <Link to="/reports" className="text-link-subtle">
              View All ({reports.length}) <ArrowRight size={14} />
            </Link>
          )}
        </div>

        {loading ? (
          <div className="empty-snapshot-card">
            <Clock size={22} className="snapshot-check-icon" />
            <div><p>Loading your reports…</p></div>
          </div>
        ) : latestReport ? (
          <div className="recent-case-card">
            <div className="recent-case-header">
              <div>
                <span className="report-id">{latestReport.reference}</span>
                <h4>{latestReport.category}</h4>
              </div>
              <span className={`status-badge ${INCIDENT_STATUSES[latestReport.status]?.colorClass || 'status-submitted'}`}>
                {latestReport.status}
              </span>
            </div>
            <div className="recent-case-footer">
              <span><MapPin size={14} /> {latestReport.location}</span>
              <span><Clock size={14} /> Logged {new Date(latestReport.created_at).toLocaleDateString()}</span>
              <Link to="/reports" className="track-link">
                Track Case Details <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        ) : (
          <div className="empty-snapshot-card">
            <CheckCircle size={22} className="snapshot-check-icon" />
            <div>
              <strong>No active reports</strong>
              <p>You haven&apos;t filed any safety incidents. When you submit a report, you can track its progress here.</p>
            </div>
          </div>
        )}
      </section>

      <section className="companion-grid-section">
        <div className="section-title-row">
          <div>
            <h3>Campus Safety &amp; Discovery</h3>
            <p>Useful resources and spatial tools to keep handy.</p>
          </div>
        </div>
        <div className="companion-cards-grid">
          <Link to="/atlas" className="companion-card">
            <div className="companion-icon"><Compass size={22} /></div>
            <h4>Campus Atlas</h4>
            <p>Explore buildings, emergency call boxes, security desks, and well-lit pathways.</p>
            <span className="companion-link-action">Explore Map <ArrowRight size={14} /></span>
          </Link>
          <Link to="/hotspots" className="companion-card">
            <div className="companion-icon"><MapPin size={22} /></div>
            <h4>Signal Atlas</h4>
            <p>Review aggregated campus reporting trends and location statistics.</p>
            <span className="companion-link-action">View Insights <ArrowRight size={14} /></span>
          </Link>
          <Link to="/tips" className="companion-card">
            <div className="companion-icon"><Lightbulb size={22} /></div>
            <h4>Safety Resources</h4>
            <p>Practical safety practices, emergency preparedness, and digital guidelines.</p>
            <span className="companion-link-action">Read Guides <ArrowRight size={14} /></span>
          </Link>
        </div>
      </section>

      <section className="emergency-contacts-card">
        <div className="emergency-contacts-header">
          <div className="emergency-icon-pill"><Phone size={18} /></div>
          <div>
            <h3>Campus Safety Directory (Demonstration)</h3>
            <p>Simulated campus contact points for prototype demonstration purposes.</p>
          </div>
        </div>
        <div className="contacts-pills-grid">
          {DEMO_SAFETY_CONTACTS.map((item) => (
            <div className="contact-pill-item" key={item.id}>
              <div>
                <strong>{item.name}</strong>
                <span>{item.availability}</span>
              </div>
              <span className="contact-number">{item.phone}</span>
            </div>
          ))}
        </div>
        <div className="prototype-disclaimer-tag">
          <Info size={14} />
          <span>{DEMO_DISCLAIMER.message}</span>
        </div>
      </section>
    </div>
  );
}

// ==============================================================
// 2. SECURITY OPERATIONS DESK DASHBOARD
// ==============================================================
function SecurityDashboard() {
  const [stats, setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAnalyticsSummary()
      .then((data) => setStats(data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  const counts = useMemo(() => {
    if (!stats) return { total: 0, submitted: 0, active: 0, resolved: 0, unassigned: 0 };
    return {
      total:    stats.total,
      submitted: stats.submitted,
      active:   stats.inProgress,
      resolved: stats.resolved,
      unassigned: 0,  // analytics endpoint doesn't expose this count; shown via manage-incidents
    };
  }, [stats]);

  const statItems = [
    { title: 'Total Logged',           value: counts.total,    icon: ClipboardList, note: 'All time reports' },
    { title: 'New / Awaiting Review',  value: counts.submitted, icon: Clock,         note: 'Requires initial review', highlight: counts.submitted > 0 },
    { title: 'Active Follow-Up',       value: counts.active,   icon: AlertCircle,   note: 'In review or in progress' },
    { title: 'Resolved Cases',         value: counts.resolved, icon: CheckCircle,   note: 'Concluded incidents' },
  ];

  return (
    <div className="page-container">
      <section className="welcome-banner security-banner">
        <div className="welcome-banner-text">
          <div className="status-indicator-pill">
            <span className="pulsing-dot" aria-hidden="true" />
            <span>Response Desk Operations</span>
          </div>
          <h1>Security Desk Overview</h1>
          <p>
            Monitor incoming student reports, triage unassigned incidents, and maintain campus
            safety coordination.
          </p>
        </div>
        <div className="welcome-banner-badge" aria-hidden="true">
          <ShieldCheck size={68} strokeWidth={1.3} />
        </div>
      </section>

      <section className="stats-grid" aria-label="Operations metrics">
        {loading ? (
          <div className="stat-card"><div className="stat-value">—</div><span className="stat-note">Loading…</span></div>
        ) : (
          statItems.map((stat) => {
            const Icon = stat.icon;
            return (
              <div className={`stat-card ${stat.highlight ? 'stat-card-highlight' : ''}`} key={stat.title}>
                <div className="stat-card-header">
                  <span className="stat-card-title">{stat.title}</span>
                  <div className="stat-icon-wrapper"><Icon size={18} /></div>
                </div>
                <div className="stat-value">{stat.value}</div>
                <span className="stat-note">{stat.note}</span>
              </div>
            );
          })
        )}
      </section>

      <section className="security-triage-card">
        <div className="triage-card-text">
          <div className="triage-badge-row">
            <span className="triage-badge">Operational Queue</span>
          </div>
          <h3>Incident Management Workspace</h3>
          <p>
            Search incidents by case ID or location, assign officers, and update case progress
            statuses in real time.
          </p>
        </div>
        <div className="triage-actions">
          <Link to="/manage-incidents" className="primary-button">
            Open Response Desk <ArrowRight size={17} />
          </Link>
          <Link to="/atlas" className="secondary-button">View Campus Atlas</Link>
        </div>
      </section>
    </div>
  );
}

function Dashboard() {
  const { user } = useAuth();
  return user.role === 'security' ? <SecurityDashboard /> : <StudentDashboard />;
}

export default Dashboard;
