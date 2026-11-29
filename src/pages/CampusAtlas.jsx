// SafeCampus - Signature Experience: The Campus Atlas
// ==============================================================
// An interactive spatial campus explorer featuring demonstration campus
// zones, emergency call boxes, first-aid posts, 24/7 security desks,
// well-lit pathways, and strictly aggregated safety signals.
//
// ACCESSIBILITY & PRIVACY:
// - Keyboard navigable pins and location list.
// - Zero individual incident descriptions or student names exposed.
// - All buildings, zones, and phone numbers are clearly labelled demo data.

import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Compass,
  ShieldCheck,
  Search,
  Filter,
  Info,
  CheckCircle,
  FilePlus2,
} from 'lucide-react';

import { DEMO_CAMPUS_LOCATIONS, DEMO_DISCLAIMER } from '../data/campusData.js';
import { getCampusFacilities } from '../api/campus.js';
import { getAnalyticsSummary } from '../api/analytics.js';

const FACILITY_FILTERS = [
  'All Facilities',
  'Emergency Call Box',
  'First Aid Station',
  '24/7 Security Desk',
  'Well-Lit Pathway',
];

function CampusAtlas() {
  const navigate = useNavigate();

  const [locations, setLocations] = useState(DEMO_CAMPUS_LOCATIONS);
  const [locationStats, setLocationStats] = useState([]);

  const [selectedFacilityFilter, setSelectedFacilityFilter] = useState('All Facilities');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeLocationId, setActiveLocationId] = useState(DEMO_CAMPUS_LOCATIONS[0].id);

  // Fetch campus facilities and aggregated location counts from backend
  useEffect(() => {
    let active = true;
    getCampusFacilities()
      .then((res) => {
        if (!active || !res?.facilities?.length) return;
        const normalized = res.facilities.map((f) => ({
          id: f.id,
          name: f.name,
          code: f.code,
          zone: f.zone,
          category: f.category,
          description: f.description,
          facilities: Array.isArray(f.facilities) ? f.facilities : [],
          coordinates: {
            x: Number(f.coord_x ?? 50),
            y: Number(f.coord_y ?? 50),
          },
          isDemo: f.is_demo ?? true,
        }));
        setLocations(normalized);
        setActiveLocationId(normalized[0].id);
      })
      .catch(() => {
        // Fallback to DEMO_CAMPUS_LOCATIONS already in state
      });

    getAnalyticsSummary()
      .then((res) => {
        if (active && Array.isArray(res?.locationStats)) {
          setLocationStats(res.locationStats);
        }
      })
      .catch(() => {});

    return () => { active = false; };
  }, []);

  // Compute aggregated report counts per location from privacy-safe analytics
  const reportCountsByLocation = useMemo(() => {
    const counts = {};
    locationStats.forEach((stat) => {
      const loc = stat.location?.trim() || '';
      locations.forEach((preset) => {
        if (
          loc.toLowerCase().includes(preset.name.toLowerCase()) ||
          loc.toLowerCase().includes(preset.code.toLowerCase())
        ) {
          counts[preset.id] = (counts[preset.id] || 0) + (stat.count || 0);
        }
      });
    });
    return counts;
  }, [locationStats, locations]);

  // Filter locations by facility and search query
  const filteredLocations = useMemo(() => {
    return locations.filter((loc) => {
      const matchesFacility =
        selectedFacilityFilter === 'All Facilities' ||
        loc.facilities.some((f) => f.toLowerCase().includes(selectedFacilityFilter.toLowerCase()));

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        loc.name.toLowerCase().includes(q) ||
        loc.code.toLowerCase().includes(q) ||
        loc.zone.toLowerCase().includes(q) ||
        (loc.description || '').toLowerCase().includes(q);

      return matchesFacility && matchesSearch;
    });
  }, [locations, selectedFacilityFilter, searchQuery]);

  const activeLocation = useMemo(() => {
    return (
      locations.find((loc) => loc.id === activeLocationId) ||
      locations[0]
    );
  }, [locations, activeLocationId]);

  // Navigate to report page with pre-filled location
  const handleReportAtLocation = (locationName) => {
    navigate('/report', { state: { prefilledLocation: locationName } });
  };

  return (
    <div className="page-container atlas-page-container">
      {/* Page Header */}
      <div className="page-intro">
        <div>
          <span className="page-eyebrow">
            <Compass size={15} />
            CAMPUS SPATIAL ATLAS
          </span>
          <h1>The Campus Atlas</h1>
          <p>
            An interactive campus companion to explore safety posts, medical facilities,
            and well-lit pathways even when you do not need to report an incident.
          </p>
        </div>

        <div className="atlas-badge">
          <span>Demonstration Data</span>
          <strong>Fictional Campus Map</strong>
        </div>
      </div>

      {/* Honesty Notice */}
      <div className="atlas-disclaimer-banner" role="note">
        <Info size={16} />
        <div>
          <strong>Educational Prototype Notice:</strong>{' '}
          <span>
            {DEMO_DISCLAIMER.message} Maps and locations are demonstration models and do not represent
            real GPS navigation or real-world emergency dispatch.
          </span>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="atlas-controls-bar">
        <div className="facility-filters" role="group" aria-label="Filter locations by facility">
          <Filter size={15} className="filter-icon-prefix" />
          {FACILITY_FILTERS.map((facility) => (
            <button
              type="button"
              key={facility}
              className={`facility-filter-pill ${selectedFacilityFilter === facility ? 'active' : ''}`}
              onClick={() => setSelectedFacilityFilter(facility)}
            >
              {facility}
            </button>
          ))}
        </div>

        <div className="report-search-wrapper atlas-search">
          <Search size={16} />
          <input
            type="search"
            placeholder="Search zones, buildings (e.g. Library, Quad)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search campus locations"
          />
        </div>
      </div>

      {/* MAIN ATLAS WORKSPACE: INTERACTIVE MAP & INSPECTOR PANEL */}
      <div className="atlas-workspace">
        {/* INTERACTIVE SVG CAMPUS MAP CANVAS */}
        <div className="atlas-map-container" aria-label="Interactive campus map canvas">
          <div className="map-legend-overlay">
            <span className="legend-item">
              <span className="legend-dot sec-dot" /> Security Post
            </span>
            <span className="legend-item">
              <span className="legend-dot health-dot" /> First Aid / Clinic
            </span>
            <span className="legend-item">
              <span className="legend-dot acad-dot" /> Academic & Quad
            </span>
          </div>

          <svg
            className="campus-svg-map"
            viewBox="0 0 100 100"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label="Stylised Campus Map Layout"
          >
            {/* Background Grid & Pathways */}
            <defs>
              <pattern id="campusGrid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#e8e3d8" strokeWidth="0.4" />
              </pattern>
            </defs>

            {/* Base Grass / Quad Surfaces */}
            <rect x="0" y="0" width="100" height="100" fill="#f5f2ea" />
            <rect x="0" y="0" width="100" height="100" fill="url(#campusGrid)" />

            {/* Central Green Lawn */}
            <ellipse cx="50" cy="50" rx="22" ry="16" fill="#e8eee5" stroke="#d5dec5" strokeWidth="0.6" />

            {/* Stylised Campus Paths & Corridors */}
            <path
              d="M 50 90 L 50 50 L 30 22 M 50 50 L 76 68 M 50 50 L 74 32 M 50 50 L 20 44 M 50 50 L 38 78"
              fill="none"
              stroke="#ded7ca"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="2, 1"
            />
            <path
              d="M 50 90 L 50 50 L 48 38"
              fill="none"
              stroke="#ded7ca"
              strokeWidth="3.5"
              strokeLinecap="round"
            />

            {/* Campus Lake / Water Reservoir */}
            <path
              d="M 8 10 Q 18 12 15 25 Q 12 35 2 28 Z"
              fill="#e1edf3"
              stroke="#bcd5e2"
              strokeWidth="0.5"
            />
            <text x="7" y="22" fontSize="2.2" fill="#587e94" fontStyle="italic">Campus Pond</text>

            {/* North Academic Walkway */}
            <text x="32" y="16" fontSize="2.4" fill="#8892a0" fontWeight="600" letterSpacing="0.3">
              NORTH ARTERIAL WALKWAY
            </text>

            {/* Main Entrance Gate Road */}
            <text x="40" y="97" fontSize="2.2" fill="#8892a0" fontWeight="600" letterSpacing="0.3">
              MAIN CAMPUS BOULEVARD
            </text>

            {/* Interactive Location Pins */}
            {DEMO_CAMPUS_LOCATIONS.map((loc) => {
              const isActive = loc.id === activeLocationId;
              const matchesFilter = filteredLocations.some((f) => f.id === loc.id);
              const aggregateCount = reportCountsByLocation[loc.id] || 0;

              return (
                <g
                  key={loc.id}
                  className={`map-pin-group ${isActive ? 'active' : ''} ${!matchesFilter ? 'dimmed' : ''}`}
                  onClick={() => setActiveLocationId(loc.id)}
                  tabIndex={0}
                  role="button"
                  aria-pressed={isActive}
                  aria-label={`${loc.name}, Zone ${loc.zone}. ${aggregateCount} reported incidents.`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      setActiveLocationId(loc.id);
                    }
                  }}
                >
                  {/* Active Aura Wave */}
                  {isActive && (
                    <circle
                      cx={loc.coordinates.x}
                      cy={loc.coordinates.y}
                      r="7.5"
                      fill="rgba(196, 84, 45, 0.16)"
                      stroke="rgba(196, 84, 45, 0.4)"
                      strokeWidth="0.5"
                    />
                  )}

                  {/* Building Block Marker */}
                  <rect
                    x={loc.coordinates.x - 4.5}
                    y={loc.coordinates.y - 3.5}
                    width="9"
                    height="7"
                    rx="1.5"
                    fill={
                      loc.category === 'Security'
                        ? '#c4542d'
                        : loc.category === 'Medical'
                        ? '#1b6d41'
                        : isActive
                        ? '#2d3748'
                        : '#ffffff'
                    }
                    stroke={isActive ? '#c4542d' : '#94a3b8'}
                    strokeWidth={isActive ? '0.9' : '0.5'}
                    filter="drop-shadow(0 1px 2px rgba(0,0,0,0.15))"
                  />

                  {/* Building Code Monogram */}
                  <text
                    x={loc.coordinates.x}
                    y={loc.coordinates.y + 1.2}
                    textAnchor="middle"
                    fontSize="2.4"
                    fontWeight="700"
                    fill={
                      loc.category === 'Security' || loc.category === 'Medical' || isActive
                        ? '#ffffff'
                        : '#1c2027'
                    }
                  >
                    {loc.code}
                  </text>

                  {/* Aggregated Signal Badge (Visible if > 0 reports) */}
                  {aggregateCount > 0 && (
                    <circle
                      cx={loc.coordinates.x + 4.2}
                      cy={loc.coordinates.y - 3.2}
                      r="1.8"
                      fill="#c4542d"
                      stroke="#ffffff"
                      strokeWidth="0.4"
                    />
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* SELECTED LOCATION INSPECTOR PANEL */}
        <div className="atlas-inspector-panel">
          {activeLocation ? (
            <div className="inspector-card">
              <div className="inspector-header">
                <div>
                  <div className="inspector-tag-row">
                    <span className="building-code-pill">{activeLocation.code}</span>
                    <span className="building-zone-pill">{activeLocation.zone}</span>
                    <span className="building-category-pill">{activeLocation.category}</span>
                  </div>
                  <h2>{activeLocation.name}</h2>
                </div>
              </div>

              <p className="inspector-desc">{activeLocation.description}</p>

              {/* Verified Facilities List */}
              <div className="inspector-section">
                <h3>
                  <ShieldCheck size={16} /> Campus Safety Facilities
                </h3>
                <div className="inspector-facilities-grid">
                  {activeLocation.facilities.map((fac) => (
                    <div className="facility-pill-item" key={fac}>
                      <CheckCircle size={13} className="facility-check-icon" />
                      <span>{fac}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Aggregated Safety Signals Card */}
              <div className="inspector-signals-card">
                <div className="signal-header">
                  <div>
                    <strong>Aggregated Safety Signals</strong>
                    <p>Community vigilance data logged for this area.</p>
                  </div>
                  <span className="signal-counter-badge">
                    {reportCountsByLocation[activeLocation.id] || 0} Reported
                  </span>
                </div>

                <p className="signal-ethics-text">
                  <Info size={13} />
                  Note: A higher report count reflects reporting activity and awareness rather
                  than an objective danger level. Individual reports remain private.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="inspector-actions">
                <button
                  type="button"
                  className="primary-button full-width"
                  onClick={() => handleReportAtLocation(activeLocation.name)}
                >
                  <FilePlus2 size={16} /> Report Concern at this Location
                </button>
              </div>
            </div>
          ) : (
            <div className="inspector-empty">
              <Compass size={36} />
              <p>Select a location on the map to inspect its facilities and safety points.</p>
            </div>
          )}
        </div>
      </div>

      {/* Directory of All Campus Buildings */}
      <div className="atlas-directory-section">
        <div className="section-title-row">
          <div>
            <h3>All Campus Buildings & Zones</h3>
            <p>Click any facility card below to locate it on the map.</p>
          </div>
          <span>Showing {filteredLocations.length} locations</span>
        </div>

        <div className="locations-directory-grid">
          {filteredLocations.map((loc) => {
            const isCurrent = loc.id === activeLocationId;
            const signalCount = reportCountsByLocation[loc.id] || 0;

            return (
              <div
                key={loc.id}
                className={`location-card-item ${isCurrent ? 'selected-location' : ''}`}
                onClick={() => setActiveLocationId(loc.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') setActiveLocationId(loc.id);
                }}
              >
                <div className="location-card-top">
                  <span className="loc-code">{loc.code}</span>
                  <span className="loc-zone">{loc.zone}</span>
                </div>
                <h4>{loc.name}</h4>
                <p>{loc.description}</p>

                <div className="location-card-footer">
                  <span className="facility-count">
                    {loc.facilities.length} Safety Facilities
                  </span>
                  {signalCount > 0 && (
                    <span className="location-signal-tag">
                      {signalCount} Signal{signalCount > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default CampusAtlas;
