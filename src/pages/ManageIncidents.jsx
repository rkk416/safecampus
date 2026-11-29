// src/pages/ManageIncidents.jsx
// Security Response Desk — connected to Supabase backend.
// Preserves the existing visual design exactly.
// Status updates and assignments now persist to the database.

import { useMemo, useState, useEffect } from 'react';
import {
  Search, Filter, MapPin, Eye, X, ShieldCheck,
  AlertCircle, CheckCircle, UserCheck, EyeOff, Clock,
} from 'lucide-react';

import {
  getAllIncidents,
  getSecurityOfficers,
  updateIncidentStatus,
  assignIncident,
} from '../api/incidents.js';
import {
  STATUS_OPTIONS, INCIDENT_STATUSES, INCIDENT_CATEGORIES,
} from '../data/campusData.js';

function ManageIncidents() {
  const [reports, setReports]           = useState([]);
  const [officers, setOfficers]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [fetchError, setFetchError]     = useState('');
  const [search, setSearch]             = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedReport, setSelectedReport] = useState(null);
  const [feedbackNotice, setFeedbackNotice] = useState('');
  const [updating, setUpdating]         = useState(false);

  useEffect(() => {
    let active = true;
    getSecurityOfficers()
      .then((res) => {
        if (active) setOfficers(res.officers || []);
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    async function fetchAll() {
      try {
        const filters = { search, status: statusFilter, category: categoryFilter };
        const data = await getAllIncidents(filters);
        if (active) setReports(data.incidents || []);
      } catch (err) {
        if (active) setFetchError(err.message || 'Could not load incidents.');
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchAll();
    return () => { active = false; };
  }, [search, statusFilter, categoryFilter]);

  const filteredReports = useMemo(() => {
    if (!search.trim()) return reports;
    const q = search.toLowerCase();
    return reports.filter(
      (r) =>
        r.reference?.toLowerCase().includes(q) ||
        r.category?.toLowerCase().includes(q) ||
        r.location?.toLowerCase().includes(q) ||
        (r.reporterName && r.reporterName.toLowerCase().includes(q))
    );
  }, [reports, search]);

  const counts = {
    total:      reports.length,
    submitted:  reports.filter((r) => r.status === 'Submitted').length,
    unassigned: reports.filter((r) => !r.assigned_to && r.status !== 'Resolved').length,
    resolved:   reports.filter((r) => r.status === 'Resolved').length,
  };

  const showFeedback = (msg) => {
    setFeedbackNotice(msg);
    setTimeout(() => setFeedbackNotice(''), 3000);
  };

  const handleStatusUpdate = async (reportId, newStatus) => {
    setUpdating(true);
    try {
      const { incident } = await updateIncidentStatus(reportId, newStatus);
      setReports((prev) => prev.map((r) => r.id === reportId ? { ...r, status: incident.status } : r));
      if (selectedReport?.id === reportId) {
        setSelectedReport((prev) => ({ ...prev, status: incident.status }));
      }
      showFeedback('Status updated successfully.');
    } catch (err) {
      showFeedback('Error: ' + err.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleAssign = async (reportId, officerId) => {
    setUpdating(true);
    try {
      const targetId = officerId || null;
      const { incident, assignedName } = await assignIncident(reportId, targetId);
      setReports((prev) =>
        prev.map((r) =>
          r.id === reportId
            ? { ...r, assigned_to: incident.assigned_to, assignedToName: assignedName || null }
            : r
        )
      );
      if (selectedReport?.id === reportId) {
        setSelectedReport((prev) => ({
          ...prev,
          assigned_to: incident.assigned_to,
          assignedToName: assignedName || null,
        }));
      }
      showFeedback('Officer assignment updated.');
    } catch (err) {
      showFeedback('Error: ' + err.message);
    } finally {
      setUpdating(false);
    }
  };

  const getStatusBadgeClass = (status) =>
    INCIDENT_STATUSES[status]?.colorClass || 'status-submitted';

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-state">
          <Clock size={28} />
          <p>Loading incident queue…</p>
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
            <ShieldCheck size={15} />
            SECURITY OPERATIONS DESK
          </span>
          <h1>Manage Incidents</h1>
          <p>Triage new incident reports, assign officers, and update case progress statuses.</p>
        </div>
        <div className="desk-status-pill">
          <span className="pulsing-dot" aria-hidden="true" />
          <span>Active Command Queue</span>
        </div>
      </div>

      {feedbackNotice && (
        <div className="management-notice" role="status" aria-live="polite">
          <CheckCircle size={18} />
          <span>{feedbackNotice}</span>
        </div>
      )}

      {/* Operational Metric Cards */}
      <section className="desk-metrics-grid" aria-label="Incident summary numbers">
        <div className="desk-metric-card">
          <span className="metric-label">Total Logged</span>
          <strong className="metric-value">{counts.total}</strong>
          <span className="metric-sub">Entire campus history</span>
        </div>
        <div className={`desk-metric-card ${counts.submitted > 0 ? 'highlight-urgent' : ''}`}>
          <span className="metric-label">Awaiting Review</span>
          <strong className="metric-value">{counts.submitted}</strong>
          <span className="metric-sub">New incoming submissions</span>
        </div>
        <div className="desk-metric-card">
          <span className="metric-label">Unassigned Active</span>
          <strong className="metric-value">{counts.unassigned}</strong>
          <span className="metric-sub">Needs officer assignment</span>
        </div>
        <div className="desk-metric-card">
          <span className="metric-label">Resolved Cases</span>
          <strong className="metric-value">{counts.resolved}</strong>
          <span className="metric-sub">Completed &amp; closed</span>
        </div>
      </section>

      {/* Incident Queue Panel */}
      <section className="incident-panel">
        <div className="incident-panel-heading">
          <div>
            <h2>Triage &amp; Incident Queue</h2>
            <p>Review, filter, and inspect campus incident tickets.</p>
          </div>
          <span className="queue-count-badge">
            Showing {filteredReports.length} of {reports.length}
          </span>
        </div>

        <div className="incident-filters">
          <div className="incident-search">
            <Search size={16} />
            <input
              type="search"
              placeholder="Search case ID, location, or student..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search incident reports"
            />
          </div>
          <div className="incident-filter">
            <Filter size={14} />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="All">All Statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="incident-filter">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="All">All Categories</option>
              {INCIDENT_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </div>
        </div>

        {filteredReports.length === 0 ? (
          <div className="management-empty" role="status" aria-live="polite">
            <AlertCircle size={32} />
            <h3>No incidents match current filters</h3>
            <p>
              {reports.length === 0
                ? 'No incidents have been submitted yet.'
                : 'Try adjusting your search terms or clearing status filters.'}
            </p>
          </div>
        ) : (
          <div className="incident-table-wrapper">
            <table className="incident-table" aria-label="Campus safety incident reports">
              <thead>
                <tr>
                  <th>Case Reference</th>
                  <th>Location</th>
                  <th>Reporter Identity</th>
                  <th>Assigned Officer</th>
                  <th>Current Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredReports.map((report) => (
                  <tr key={report.id}>
                    <td>
                      <strong>{report.category}</strong>
                      <span className="table-subtext">{report.reference}</span>
                    </td>
                    <td>
                      <span className="table-location">
                        <MapPin size={13} /> {report.location}
                      </span>
                    </td>
                    <td>
                      {report.anonymous ? (
                        <span className="reporter-anonymous-badge">
                          <EyeOff size={13} /> Anonymous
                        </span>
                      ) : (
                        <span className="reporter-identified-badge">
                          <UserCheck size={13} /> {report.reporterName || 'Student'}
                        </span>
                      )}
                    </td>
                    <td>
                      <span className="table-assignment">
                        {report.assignedToName || <span className="unassigned-text">Unassigned</span>}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${getStatusBadgeClass(report.status)}`}>
                        {report.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="view-incident-button"
                        onClick={() => setSelectedReport(report)}
                        aria-label={`Inspect case ${report.reference}`}
                      >
                        <Eye size={15} />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="incident-table-footer">
          <span>Live database queue · Supabase synchronized</span>
        </div>
      </section>

      {/* INCIDENT TRIAGE WORKSPACE MODAL */}
      {selectedReport && (
        <div
          className="incident-modal-overlay"
          onClick={() => setSelectedReport(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="security-modal-title"
        >
          <div
            className="incident-modal desk-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <span className="page-eyebrow">INCIDENT TRIAGE WORKSPACE</span>
                <h2 id="security-modal-title">{selectedReport.category}</h2>
                <span className="report-id">{selectedReport.reference}</span>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedReport(null)}
                aria-label="Close incident workspace"
              >
                <X size={20} />
              </button>
            </div>

            <div className={`reporter-privacy-card ${selectedReport.anonymous ? 'is-anonymous' : 'is-identified'}`}>
              {selectedReport.anonymous ? (
                <>
                  <EyeOff size={20} />
                  <div>
                    <strong>Anonymous Report</strong>
                    <p>The student chose anonymous reporting. Their identity is withheld.</p>
                  </div>
                </>
              ) : (
                <>
                  <UserCheck size={20} />
                  <div>
                    <strong>Identified Student Report</strong>
                    <p>
                      Reported by: <strong>{selectedReport.reporterName || 'Registered Student'}</strong>.
                      Follow-up can be initiated if necessary.
                    </p>
                  </div>
                </>
              )}
            </div>

            <div className="modal-information">
              <div><span>Location</span><strong>{selectedReport.location}</strong></div>
              <div><span>Submission Timestamp</span><strong>{new Date(selectedReport.created_at).toLocaleString()}</strong></div>
              <div><span>Assigned Personnel</span><strong>{selectedReport.assignedToName || 'Unassigned'}</strong></div>
              <div><span>Current Status</span><strong>{selectedReport.status}</strong></div>
            </div>

            <div className="modal-description">
              <h3>Incident Description</h3>
              <p>{selectedReport.description}</p>
            </div>

            <div className="modal-controls">
              <div className="form-group">
                <label htmlFor="assignStaffSelect">Assign Security Officer</label>
                <select
                  id="assignStaffSelect"
                  value={selectedReport.assigned_to || ''}
                  disabled={updating}
                  onChange={(e) => handleAssign(selectedReport.id, e.target.value || null)}
                >
                  <option value="">-- Unassigned (In Queue) --</option>
                  {officers.map((member) => (
                    <option key={member.id} value={member.id}>{member.full_name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="incidentStatusSelect">Update Case Status</label>
                <select
                  id="incidentStatusSelect"
                  value={selectedReport.status}
                  disabled={updating}
                  onChange={(e) => handleStatusUpdate(selectedReport.id, e.target.value)}
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status} · {INCIDENT_STATUSES[status]?.description}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="modal-footer">
              <span className="footer-auto-save-hint">
                <CheckCircle size={14} />
                Updates persist immediately to Supabase.
              </span>
              <button type="button" className="primary-button" onClick={() => setSelectedReport(null)}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageIncidents;
