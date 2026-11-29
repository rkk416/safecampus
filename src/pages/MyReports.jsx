// src/pages/MyReports.jsx
// Student incident tracking — connected to Supabase backend.
// Preserves all existing visual design, timeline, filters, and modal.

import { useState, useEffect, useMemo } from 'react';
import {
  ClipboardList, MapPin, CalendarDays, ShieldCheck,
  FileSearch, Search, X, CheckCircle, Clock, ArrowRight, Info, AlertCircle,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { getMyIncidents } from '../api/incidents.js';
import { INCIDENT_STATUSES } from '../data/campusData.js';

function MyReports() {
  const { user } = useAuth();

  const [reports, setReports]           = useState([]);
  const [loadingReports, setLoading]    = useState(true);
  const [fetchError, setFetchError]     = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [searchQuery, setSearchQuery]   = useState('');
  const [selectedReport, setSelectedReport] = useState(null);

  // Load reports from backend on mount
  useEffect(() => {
    async function fetchReports() {
      try {
        const data = await getMyIncidents();
        setReports(data.incidents || []);
      } catch (err) {
        setFetchError(err.message || 'Could not load your reports. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    fetchReports();
  }, []);

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const isResolved = report.status === 'Resolved';
      const matchesFilter =
        activeFilter === 'All' ||
        (activeFilter === 'Resolved' && isResolved) ||
        (activeFilter === 'Active' && !isResolved);

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        report.reference?.toLowerCase().includes(q) ||
        report.category?.toLowerCase().includes(q) ||
        report.location?.toLowerCase().includes(q);

      return matchesFilter && matchesSearch;
    });
  }, [reports, activeFilter, searchQuery]);

  const counts = {
    total:    reports.length,
    active:   reports.filter((r) => r.status !== 'Resolved').length,
    resolved: reports.filter((r) => r.status === 'Resolved').length,
  };

  const getStatusBadgeClass = (status) =>
    INCIDENT_STATUSES[status]?.colorClass || 'status-submitted';

  if (loadingReports) {
    return (
      <div className="page-container">
        <div className="loading-state">
          <Clock size={28} />
          <p>Loading your reports…</p>
        </div>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="page-container">
        <div className="error-state">
          <AlertCircle size={28} />
          <p>{fetchError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-intro">
        <div>
          <span className="page-eyebrow">
            <ClipboardList size={15} />
            INCIDENT TRACKING
          </span>
          <h1>My Reports</h1>
          <p>Track the status of safety concerns you have submitted to campus security.</p>
        </div>
        <div className="reports-counter-group">
          <div className="counter-pill">
            <span>Total Logged</span>
            <strong>{counts.total}</strong>
          </div>
          <div className="counter-pill counter-pill-active">
            <span>Active Cases</span>
            <strong>{counts.active}</strong>
          </div>
        </div>
      </div>

      <div className="reports-toolbar">
        <div className="filter-tabs" role="tablist" aria-label="Filter reports by status">
          {['All', 'Active', 'Resolved'].map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={activeFilter === f}
              className={`filter-tab ${activeFilter === f ? 'active' : ''}`}
              onClick={() => setActiveFilter(f)}
            >
              {f} ({f === 'All' ? counts.total : f === 'Active' ? counts.active : counts.resolved})
            </button>
          ))}
        </div>
        <div className="report-search-wrapper">
          <Search size={16} />
          <input
            type="search"
            placeholder="Search by case ID, category, or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search my reports"
          />
        </div>
      </div>

      {filteredReports.length === 0 ? (
        <div className="empty-reports" role="status" aria-live="polite">
          <div className="empty-icon"><FileSearch size={36} /></div>
          <h2>{reports.length === 0 ? 'No Reports Submitted Yet' : 'No Reports Match Your Search'}</h2>
          <p>
            {reports.length === 0
              ? 'You have not submitted any incident reports yet. When you report a safety concern, it will appear here.'
              : 'Try clearing your search query or selecting a different filter.'}
          </p>
        </div>
      ) : (
        <div className="reports-list" aria-label="Your submitted incident reports">
          {filteredReports.map((report) => (
            <article
              className="report-card interactive-card"
              key={report.id}
              onClick={() => setSelectedReport(report)}
            >
              <div className="report-card-top">
                <div>
                  <span className="report-id">{report.reference}</span>
                  <h3>{report.category}</h3>
                </div>
                <span className={`status-badge ${getStatusBadgeClass(report.status)}`}>
                  {report.status}
                </span>
              </div>

              <div className="report-meta">
                <span><MapPin size={14} /> {report.location}</span>
                <span><CalendarDays size={14} /> {new Date(report.created_at).toLocaleDateString()}</span>
                <span><ShieldCheck size={14} /> {report.anonymous ? 'Anonymous' : 'Identified'}</span>
              </div>

              <div className="report-card-bottom">
                <span>
                  Assigned Personnel:{' '}
                  <strong>{report.assignedToName || 'Awaiting Officer Assignment'}</strong>
                </span>
                <span className="view-details-prompt">
                  View Timeline <ArrowRight size={14} />
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* CASE DETAIL & STATUS TIMELINE MODAL */}
      {selectedReport && (
        <div
          className="incident-modal-overlay"
          onClick={() => setSelectedReport(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-modal-title"
        >
          <div
            className="incident-modal case-detail-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <span className="page-eyebrow">CASE TRACKING TIMELINE</span>
                <h2 id="case-modal-title">{selectedReport.category}</h2>
                <span className="report-id">{selectedReport.reference}</span>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedReport(null)}
                aria-label="Close case details"
              >
                <X size={20} />
              </button>
            </div>

            {/* 4-STEP STATUS PROGRESSION TIMELINE */}
            <div className="case-timeline-section">
              <span className="timeline-title">Case Progression</span>
              <div className="timeline-steps">
                {Object.entries(INCIDENT_STATUSES).map(([statusKey, statusMeta]) => {
                  const currentStep = INCIDENT_STATUSES[selectedReport.status]?.step || 1;
                  const isCurrent   = selectedReport.status === statusKey;
                  const isPast      = statusMeta.step < currentStep;

                  return (
                    <div
                      key={statusKey}
                      className={`timeline-step-node ${isCurrent ? 'current' : ''} ${isPast ? 'completed' : ''}`}
                    >
                      <div className="node-marker" aria-hidden="true">
                        {isPast ? <CheckCircle size={16} /> : isCurrent ? <Clock size={16} /> : statusMeta.step}
                      </div>
                      <span className="node-label">{statusMeta.label}</span>
                    </div>
                  );
                })}
              </div>
              <div className="status-explanation-card">
                <strong>Current Status: {selectedReport.status}</strong>
                <p>{INCIDENT_STATUSES[selectedReport.status]?.description || 'Your report is in our safety queue.'}</p>
              </div>
            </div>

            <div className="modal-information">
              <div><span>Location</span><strong>{selectedReport.location}</strong></div>
              <div><span>Date Logged</span><strong>{new Date(selectedReport.created_at).toLocaleString()}</strong></div>
              <div>
                <span>Assigned Security Staff</span>
                <strong>{selectedReport.assignedToName || 'Unassigned (In queue)'}</strong>
              </div>
              <div>
                <span>Reporting Privacy</span>
                <strong>{selectedReport.anonymous ? 'Anonymous Student' : `${user.full_name} (Identified)`}</strong>
              </div>
            </div>

            <div className="modal-reassurance-note">
              <Info size={16} />
              <p>
                Campus security staff addresses reports according to urgency and safety protocols.
                If you have immediate additional details, please contact the campus security desk.
              </p>
            </div>

            <div className="modal-footer">
              <button type="button" className="primary-button" onClick={() => setSelectedReport(null)}>
                Close Case Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyReports;
