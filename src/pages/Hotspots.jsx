// SafeCampus - Signal Atlas & Campus Safety Insights
// ==============================================================
// Aggregated community intelligence derived from submitted reports.
//
// ETHICAL & PRIVACY PRINCIPLES:
// - Aggregated counts only: Zero student names or incident descriptions.
// - Explains that reporting frequency reflects community vigilance rather
//   than intrinsic hazard level.

import { useMemo } from 'react';
import {
  MapPin,
  ShieldAlert,
  TrendingUp,
  ClipboardList,
  CheckCircle,
  Clock,
  Info,
  ShieldCheck,
  BarChart3,
} from 'lucide-react';

import { getReports } from '../utils/Storage.js';

function Hotspots() {
  const reports = useMemo(() => getReports(), []);

  // 1. Group incidents by location
  const locationStats = useMemo(() => {
    const statsMap = reports.reduce((acc, report) => {
      const loc = report.location?.trim() || 'Unspecified Location';
      acc[loc] = acc[loc] || { location: loc, count: 0 };
      acc[loc].count += 1;
      return acc;
    }, {});

    return Object.values(statsMap).sort((a, b) => b.count - a.count);
  }, [reports]);

  // Frequently reported locations (locations with at least two reports)
  const hotspots = useMemo(() => {
    return locationStats.filter((item) => item.count >= 2);
  }, [locationStats]);

  // 2. Group incidents by category
  const categoryStats = useMemo(() => {
    const catMap = reports.reduce((acc, report) => {
      const cat = report.category || 'Other';
      acc[cat] = (acc[cat] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(catMap).sort((a, b) => b[1] - a[1]);
  }, [reports]);

  // 3. Status breakdown
  const statusStats = useMemo(() => {
    const resolved = reports.filter((r) => r.status === 'Resolved').length;
    const inProgress = reports.filter((r) => ['Under Review', 'In Progress'].includes(r.status)).length;
    const submitted = reports.filter((r) => r.status === 'Submitted').length;
    const rate = reports.length > 0 ? Math.round((resolved / reports.length) * 100) : 0;

    return { resolved, inProgress, submitted, rate };
  }, [reports]);

  // 4. Seven-day activity trend
  const dailyReports = useMemo(() => {
    const now = new Date();
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(sevenDaysAgo);
      date.setDate(sevenDaysAgo.getDate() + index);

      const count = reports.filter((report) => {
        const createdAt = new Date(report.createdAt);
        return (
          !Number.isNaN(createdAt.getTime()) &&
          createdAt.toDateString() === date.toDateString()
        );
      }).length;

      return {
        label: date.toLocaleDateString('en-US', { weekday: 'short' }),
        fullDate: date.toLocaleDateString(),
        count,
      };
    });
  }, [reports]);

  const maxLocationCount = Math.max(...locationStats.map((item) => item.count), 1);
  const maxCategoryCount = Math.max(...categoryStats.map((item) => item[1]), 1);
  const maxDailyCount = Math.max(...dailyReports.map((day) => day.count), 1);

  return (
    <div className="page-container">
      {/* Header */}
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

      {/* Community Ethics Disclaimer Banner */}
      <div className="signal-ethics-banner" role="note">
        <Info size={18} />
        <div>
          <strong>Interpretation & Ethics Notice:</strong>
          <p>
            These figures represent submitted community reports, not an objective index of campus
            hazard. A higher report frequency at a location frequently signifies high student
            vigilance or timely reporting of maintenance concerns.
          </p>
        </div>
      </div>

      {/* Intelligence Metric Counters */}
      <div className="insight-stats">
        <div className="insight-stat-card">
          <div className="insight-icon">
            <ClipboardList size={20} />
          </div>
          <div>
            <h3>{reports.length}</h3>
            <p>Total Logged Reports</p>
          </div>
        </div>

        <div className="insight-stat-card">
          <div className="insight-icon">
            <MapPin size={20} />
          </div>
          <div>
            <h3>{hotspots.length}</h3>
            <p>Reported Hotspots (≥2)</p>
          </div>
        </div>

        <div className="insight-stat-card">
          <div className="insight-icon">
            <CheckCircle size={20} />
          </div>
          <div>
            <h3>{statusStats.rate}%</h3>
            <p>Resolution Rate</p>
          </div>
        </div>

        <div className="insight-stat-card">
          <div className="insight-icon">
            <TrendingUp size={20} />
          </div>
          <div>
            <h3>{dailyReports.reduce((sum, d) => sum + d.count, 0)}</h3>
            <p>Reports in Past 7 Days</p>
          </div>
        </div>
      </div>

      {/* Main Analytics Grid */}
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
              <p>Submitted report locations will populate this chart.</p>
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
                      style={{
                        width: `${(item.count / maxLocationCount) * 100}%`,
                      }}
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
              {categoryStats.map(([cat, count]) => (
                <div className="bar-item" key={cat}>
                  <div className="bar-label">
                    <span>{cat}</span>
                    <strong>{count} ({Math.round((count / reports.length) * 100)}%)</strong>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill category-fill"
                      style={{
                        width: `${(count / maxCategoryCount) * 100}%`,
                      }}
                      role="progressbar"
                      aria-valuenow={count}
                      aria-valuemin={0}
                      aria-valuemax={maxCategoryCount}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Panel 3: 7-Day Trend Chart */}
        <section className="content-card trend-card">
          <div className="section-heading">
            <div>
              <h2>7-Day Reporting Velocity</h2>
              <p>Incident submission activity across the past week</p>
            </div>
            <TrendingUp size={20} />
          </div>

          <div className="trend-chart" aria-label="7 day incident trend chart">
            {dailyReports.map((day, index) => (
              <div className="trend-column" key={`${day.label}-${index}`}>
                <strong>{day.count}</strong>
                <div className="trend-bar-area">
                  <div
                    className="trend-bar"
                    style={{
                      height: `${Math.max((day.count / maxDailyCount) * 100, 6)}%`,
                    }}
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

        {/* Panel 4: Resolution Progress Breakdown */}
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
                style={{ width: `${statusStats.rate}%` }}
                title={`Resolved: ${statusStats.resolved}`}
              />
              <div
                className="ratio-segment active-seg"
                style={{ width: `${100 - statusStats.rate}%` }}
                title={`Active: ${reports.length - statusStats.resolved}`}
              />
            </div>

            <div className="status-legend-grid">
              <div className="status-legend-item">
                <span className="dot dot-resolved" />
                <div>
                  <strong>{statusStats.resolved} Resolved</strong>
                  <span>Cases completed and closed</span>
                </div>
              </div>

              <div className="status-legend-item">
                <span className="dot dot-active" />
                <div>
                  <strong>{reports.length - statusStats.resolved} Open / Active</strong>
                  <span>Under evaluation or active follow-up</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Footer Privacy Guarantee */}
      <p className="privacy-note">
        <ShieldCheck size={16} />
        SafeCampus Privacy Guarantee: Individual reporter names, identities, and descriptive
        narratives are strictly omitted from all public analytics and Atlas charts.
      </p>
    </div>
  );
}

export default Hotspots;
