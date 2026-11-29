// src/pages/Hotspots.jsx
// Signal Atlas — now loads live aggregated analytics from backend.
// Preserves all existing visual design and privacy principles.
// Never exposes individual identities or descriptions.

import { useState, useEffect } from 'react';
import {
  MapPin, ShieldAlert, TrendingUp, ClipboardList,
  CheckCircle, Clock, Info, ShieldCheck, BarChart3,
} from 'lucide-react';

import { getAnalyticsSummary } from '../api/analytics.js';

function Hotspots() {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    getAnalyticsSummary()
      .then((result) => setData(result))
      .catch((err) => setError(err.message || 'Could not load analytics.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-state">
          <Clock size={28} />
          <p>Loading Signal Atlas…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="error-state">
          <ShieldAlert size={28} />
          <p>{error}</p>
        </div>
      </div>
    );
  }

  const {
    total = 0,
    hotspotCount = 0,
    resolutionRate = 0,
    last7DaysCount = 0,
    categoryStats = [],
    locationStats = [],
    dailyTrend = [],
    resolved = 0,
    locationSuppressionThreshold = 1,
  } = data || {};

  const maxLocationCount = Math.max(...locationStats.map((i) => i.count), 1);
  const maxCategoryCount = Math.max(...categoryStats.map((i) => i.count), 1);
  const maxDailyCount    = Math.max(...dailyTrend.map((d) => d.count), 1);

  return (
    <div className="page-container">
      <div className="page-intro">
        <div>
          <span className="page-eyebrow">
            <BarChart3 size={15} />
            CAMPUS INTELLIGENCE
          </span>
          <h1>Signal Atlas</h1>
          <p>
            Aggregated campus safety patterns to support institutional transparency
            and community awareness.
          </p>
        </div>
        <div className="atlas-stage-badge">
          <span>Data Governance</span>
          <strong>Strictly Anonymised</strong>
        </div>
      </div>

      <div className="signal-ethics-banner" role="note">
        <Info size={18} />
        <div>
          <strong>Interpretation &amp; Ethics Notice:</strong>
          <p>
            These figures represent submitted community reports, not an objective index of campus
            hazard. A higher report frequency at a location frequently signifies high student
            vigilance or timely reporting of maintenance concerns.
          </p>
        </div>
      </div>

      <div className="insight-stats">
        <div className="insight-stat-card">
          <div className="insight-icon"><ClipboardList size={20} /></div>
          <div><h3>{total}</h3><p>Total Logged Reports</p></div>
        </div>
        <div className="insight-stat-card">
          <div className="insight-icon"><MapPin size={20} /></div>
          <div><h3>{hotspotCount}</h3><p>Reported Hotspots (≥2)</p></div>
        </div>
        <div className="insight-stat-card">
          <div className="insight-icon"><CheckCircle size={20} /></div>
          <div><h3>{resolutionRate}%</h3><p>Resolution Rate</p></div>
        </div>
        <div className="insight-stat-card">
          <div className="insight-icon"><TrendingUp size={20} /></div>
          <div><h3>{last7DaysCount}</h3><p>Reports in Past 7 Days</p></div>
        </div>
      </div>

      <div className="insights-grid">
        {/* Panel 1: Frequent Locations */}
        <section className="content-card">
          <div className="section-heading">
            <div>
              <h2>Frequent Reporting Locations</h2>
              <p>Campus areas with multiple logged incidents</p>
            </div>
            <MapPin size={20} />
          </div>
          {locationStats.length === 0 ? (
            <div className="insight-empty">
              <MapPin size={28} />
              <h3>No location data yet</h3>
              <p>
                {locationSuppressionThreshold > 1
                  ? `Locations appear once they reach at least ${locationSuppressionThreshold} reports to protect student privacy.`
                  : 'Submitted report locations will populate this chart.'}
              </p>
            </div>
          ) : (
            <div className="insight-bars">
              {locationStats.slice(0, 6).map((item) => (
                <div className="bar-item" key={item.location}>
                  <div className="bar-label">
                    <span>{item.location}</span>
                    <strong>{item.count} report{item.count > 1 ? 's' : ''}</strong>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${(item.count / maxLocationCount) * 100}%` }}
                      role="progressbar"
                      aria-valuenow={item.count}
                      aria-valuemin={0}
                      aria-valuemax={maxLocationCount}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Panel 2: Category Distribution */}
        <section className="content-card">
          <div className="section-heading">
            <div>
              <h2>Incident Category Distribution</h2>
              <p>Breakdown of reported safety concern types</p>
            </div>
            <ShieldAlert size={20} />
          </div>
          {categoryStats.length === 0 ? (
            <div className="insight-empty">
              <ShieldAlert size={28} />
              <h3>No category data yet</h3>
              <p>Statistics will generate as incidents are recorded.</p>
            </div>
          ) : (
            <div className="insight-bars">
              {categoryStats.map((item) => (
                <div className="bar-item" key={item.category}>
                  <div className="bar-label">
                    <span>{item.category}</span>
                    <strong>{item.count} ({total > 0 ? Math.round((item.count / total) * 100) : 0}%)</strong>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill category-fill"
                      style={{ width: `${(item.count / maxCategoryCount) * 100}%` }}
                      role="progressbar"
                      aria-valuenow={item.count}
                      aria-valuemin={0}
                      aria-valuemax={maxCategoryCount}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Panel 3: 7-Day Trend */}
        <section className="content-card trend-card">
          <div className="section-heading">
            <div>
              <h2>7-Day Reporting Velocity</h2>
              <p>Incident submission activity across the past week</p>
            </div>
            <TrendingUp size={20} />
          </div>
          <div className="trend-chart" aria-label="7 day incident trend chart">
            {dailyTrend.map((day, index) => (
              <div className="trend-column" key={`${day.label}-${index}`}>
                <strong>{day.count}</strong>
                <div className="trend-bar-area">
                  <div
                    className="trend-bar"
                    style={{ height: `${Math.max((day.count / maxDailyCount) * 100, 6)}%` }}
                    role="progressbar"
                    aria-valuenow={day.count}
                    aria-label={`${day.label}: ${day.count} reports`}
                  />
                </div>
                <span>{day.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Panel 4: Resolution Status */}
        <section className="content-card">
          <div className="section-heading">
            <div>
              <h2>Operational Resolution Status</h2>
              <p>Proportion of cases currently resolved vs in progress</p>
            </div>
            <Clock size={20} />
          </div>
          <div className="status-progress-breakdown">
            <div className="status-ratio-bar">
              <div
                className="ratio-segment resolved-seg"
                style={{ width: `${resolutionRate}%` }}
                title={`Resolved: ${resolved}`}
              />
              <div
                className="ratio-segment active-seg"
                style={{ width: `${100 - resolutionRate}%` }}
                title={`Active: ${total - resolved}`}
              />
            </div>
            <div className="status-legend-grid">
              <div className="status-legend-item">
                <span className="dot dot-resolved" />
                <div>
                  <strong>{resolved} Resolved</strong>
                  <span>Cases completed and closed</span>
                </div>
              </div>
              <div className="status-legend-item">
                <span className="dot dot-active" />
                <div>
                  <strong>{total - resolved} Open / Active</strong>
                  <span>Under evaluation or active follow-up</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <p className="privacy-note">
        <ShieldCheck size={16} />
        SafeCampus Privacy Guarantee: Individual reporter names, identities, and descriptive
        narratives are strictly omitted from all public analytics and Atlas charts.
      </p>
    </div>
  );
}

export default Hotspots;
