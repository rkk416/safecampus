// SafeCampus - Security Response Desk & Triage Workspace
// ==============================================================
// Professional incident queue and detail workspace for campus security
// officers to triage, assign, update, and resolve reported incidents.

import { useMemo, useState } from 'react';
import {
  Search,
  Filter,
  MapPin,
  Eye,
  X,
  ShieldCheck,
  AlertCircle,
  CheckCircle,
  UserCheck,
  EyeOff,
} from 'lucide-react';

import { getReports, updateReport } from '../utils/Storage.js';
import {
  STAFF_MEMBERS,
  STATUS_OPTIONS,
  INCIDENT_STATUSES,
  INCIDENT_CATEGORIES,
} from '../data/campusData.js';

function ManageIncidents() {
  const [reports, setReports] = useState(() => getReports());
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [assignmentFilter, setAssignmentFilter] = useState('All'); // 'All' | 'Unassigned' | staff name
  const [selectedReport, setSelectedReport] = useState(null);
  const [feedbackNotice, setFeedbackNotice] = useState('');

  // Extract distinct categories present in active reports
  const categories = useMemo(() => {
    const list = reports.map((r) => r.category).filter(Boolean);
    return [...new Set([...list, ...INCIDENT_CATEGORIES.map((c) => c.id)])];
  }, [reports]);

  // Comprehensive multi-criteria filtering
  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        report.id.toLowerCase().includes(q) ||
        report.category.toLowerCase().includes(q) ||
        report.location.toLowerCase().includes(q) ||
        (report.reporterName && report.reporterName.toLowerCase().includes(q));

      const matchesStatus =
        statusFilter === 'All' || report.status === statusFilter;

      const matchesCategory =
        categoryFilter === 'All' || report.category === categoryFilter;

      const matchesAssignment =
        assignmentFilter === 'All' ||
        (assignmentFilter === 'Unassigned' && !report.assignedTo) ||
        report.assignedTo === assignmentFilter;

      return matchesSearch && matchesStatus && matchesCategory && matchesAssignment;
    });
  }, [reports, search, statusFilter, categoryFilter, assignmentFilter]);

  // Operational metrics
  const counts = {
    total: reports.length,
    submitted: reports.filter((r) => r.status === 'Submitted').length,
    underReview: reports.filter((r) => r.status === 'Under Review').length,
    inProgress: reports.filter((r) => r.status === 'In Progress').length,
    resolved: reports.filter((r) => r.status === 'Resolved').length,
    unassigned: reports.filter((r) => !r.assignedTo && r.status !== 'Resolved').length,
  };

  const handleUpdate = (reportId, changes) => {
    const updatedReports = updateReport(reportId, changes);
    setReports(updatedReports);

    // Keep active modal in sync
    if (selectedReport?.id === reportId) {
      setSelectedReport(updatedReports.find((r) => r.id === reportId));
    }

    setFeedbackNotice('Case record updated successfully.');
    setTimeout(() => setFeedbackNotice(''), 3000);
  };

  const getStatusBadgeClass = (status) => {
    return INCIDENT_STATUSES[status]?.colorClass || 'status-submitted';
  };

  return (
    <div className="page-container">
      {/* Intro Header */}
      <div className="page-intro">
        <div>
          <span className="page-eyebrow">
            <ShieldCheck size={15} />
            SECURITY OPERATIONS DESK
          </span>
          <h1>Manage Incidents</h1>
          <p>
            Triage new incident reports, assign officers, and update case progress statuses.
          </p>
        </div>

        <div className="desk-status-pill">
          <span className="pulsing-dot" aria-hidden="true" />
          <span>Active Command Queue</span>
        </div>
      </div>

      {/* Action Feedback Notice */}
      {feedbackNotice && (
        <div className="management-notice" role="status" aria-live="polite">
          <CheckCircle size={18} />
          <span>{feedbackNotice}</span>
        </div>
      )}

      {/* Triage Operational Metric Cards */}
      <section className="desk-metrics-grid" aria-label="Incident summary numbers">
        <div className="desk-metric-card">
          <span className="metric-label">Total Logged</span>
          <strong className="metric-value">{counts.total}</strong>
          <span className="metric-sub">Entire campus history</span>
        </div>

        <div
          className={`desk-metric-card ${counts.submitted > 0 ? 'highlight-urgent' : ''}`}
        >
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
          <span className="metric-sub">Completed & closed</span>
        </div>
      </section>

      {/* Main Incident Queue Panel */}
      <section className="incident-panel">
        <div className="incident-panel-heading">
          <div>
            <h2>Triage & Incident Queue</h2>
            <p>Review, filter, and inspect campus incident tickets.</p>
          </div>
          <span className="queue-count-badge">
            Showing {filteredReports.length} of {reports.length}
          </span>
        </div>

        {/* Filter Toolbar */}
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
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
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
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="incident-filter">
            <select
              value={assignmentFilter}
              onChange={(e) => setAssignmentFilter(e.target.value)}
              aria-label="Filter by assignment"
            >
              <option value="All">All Assignments</option>
              <option value="Unassigned">Unassigned Only</option>
              {STAFF_MEMBERS.map((staff) => (
                <option key={staff} value={staff}>
                  {staff}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Incidents Table */}
        {filteredReports.length === 0 ? (
          <div className="management-empty" role="status" aria-live="polite">
            <AlertCircle size={32} />
            <h3>No incidents match current filters</h3>
            <p>
              {reports.length === 0
                ? 'No incidents have been submitted by students yet.'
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
                      <span className="table-subtext">{report.id}</span>
                    </td>

                    <td>
                      <span className="table-location">
                        <MapPin size={13} />
                        {report.location}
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
                        {report.assignedTo || (
                          <span className="unassigned-text">Unassigned</span>
                        )}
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
                        aria-label={`Inspect case ${report.id}`}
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
          <span>Active triage list · LocalStorage synchronized</span>
        </div>
      </section>

      {/* INCIDENT DETAIL & TRIAGE WORKSPACE MODAL */}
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
                <span className="report-id">{selectedReport.id}</span>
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

            {/* Reporter Privacy Banner */}
            <div
              className={`reporter-privacy-card ${selectedReport.anonymous ? 'is-anonymous' : 'is-identified'}`}
            >
              {selectedReport.anonymous ? (
                <>
                  <EyeOff size={20} />
                  <div>
                    <strong>Anonymous Report</strong>
                    <p>
                      The student chose anonymous reporting. Their name and identity are withheld.
                    </p>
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

            {/* Information Grid */}
            <div className="modal-information">
              <div>
                <span>Location</span>
                <strong>{selectedReport.location}</strong>
              </div>

              <div>
                <span>Submission Timestamp</span>
                <strong>{new Date(selectedReport.createdAt).toLocaleString()}</strong>
              </div>

              <div>
                <span>Assigned Personnel</span>
                <strong>{selectedReport.assignedTo || 'Unassigned'}</strong>
              </div>

              <div>
                <span>Current Status</span>
                <strong>{selectedReport.status}</strong>
              </div>
            </div>

            {/* Description */}
            <div className="modal-description">
              <h3>Incident Description</h3>
              <p>{selectedReport.description}</p>
            </div>

            {/* Operational Controls: Officer Assignment & Status Updates */}
            <div className="modal-controls">
              <div className="form-group">
                <label htmlFor="assignStaffSelect">Assign Security Officer</label>
                <select
                  id="assignStaffSelect"
                  value={selectedReport.assignedTo || ''}
                  onChange={(e) =>
                    handleUpdate(selectedReport.id, {
                      assignedTo: e.target.value || null,
                    })
                  }
                >
                  <option value="">-- Unassigned (In Queue) --</option>
                  {STAFF_MEMBERS.map((member) => (
                    <option key={member} value={member}>
                      {member}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="incidentStatusSelect">Update Case Status</label>
                <select
                  id="incidentStatusSelect"
                  value={selectedReport.status}
                  onChange={(e) =>
                    handleUpdate(selectedReport.id, {
                      status: e.target.value,
                    })
                  }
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
                Updates persist immediately to local storage.
              </span>

              <button
                type="button"
                className="primary-button"
                onClick={() => setSelectedReport(null)}
              >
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
