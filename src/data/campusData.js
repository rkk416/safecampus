// SafeCampus - Shared Campus Constants and Demonstration Data
// ==============================================================
// NOTICE: All campus locations, facilities, and contact numbers below
// are strictly fictional DEMONSTRATION data for this university project.
// This application does NOT contact actual emergency services or real-time dispatch.

export const DEMO_DISCLAIMER = {
  title: 'Demonstration Project Notice',
  message:
    'SafeCampus is an educational prototype with demonstration campus locations and contact numbers. It does not provide real-time emergency dispatch or contact actual emergency services.',
};

// Standard incident categories used across reporting and filters
export const INCIDENT_CATEGORIES = [
  {
    id: 'Harassment',
    label: 'Harassment',
    description: 'Unwelcome conduct, verbal intimidation, or stalking behaviour.',
  },
  {
    id: 'Theft',
    label: 'Theft',
    description: 'Stolen or missing personal possessions or university property.',
  },
  {
    id: 'Bullying',
    label: 'Bullying',
    description: 'Repeated aggressive behaviour, exclusion, or verbal mistreatment.',
  },
  {
    id: 'Physical Violence',
    label: 'Physical Violence',
    description: 'Assault, physical altercations, or immediate threats of force.',
  },
  {
    id: 'Suspicious Activity',
    label: 'Suspicious Activity',
    description: 'Unusual or concerning behaviour observed in campus areas.',
  },
  {
    id: 'Infrastructure Issues',
    label: 'Infrastructure Issues',
    description: 'Broken lighting, faulty locks, damaged walkways, or safety hazards.',
  },
  {
    id: 'Other',
    label: 'Other',
    description: 'Any campus safety concern not covered by the categories above.',
  },
];

// Helper array containing just category names (matches legacy format)
export const CATEGORY_NAMES = INCIDENT_CATEGORIES.map((c) => c.id);

// Incident statuses with student-friendly explanations and progression steps
export const INCIDENT_STATUSES = {
  Submitted: {
    label: 'Submitted',
    step: 1,
    colorClass: 'status-submitted',
    description: 'Your report has been logged and is awaiting security desk review.',
  },
  'Under Review': {
    label: 'Under Review',
    step: 2,
    colorClass: 'status-review',
    description: 'A security staff member is evaluating the reported information.',
  },
  'In Progress': {
    label: 'In Progress',
    step: 3,
    colorClass: 'status-progress',
    description: 'Active verification or on-campus follow-up is currently underway.',
  },
  Resolved: {
    label: 'Resolved',
    step: 4,
    colorClass: 'status-resolved',
    description: 'Action has been taken and this case has been marked as completed.',
  },
};

export const STATUS_OPTIONS = Object.keys(INCIDENT_STATUSES);

// Staff members available for security assignment (matches legacy accounts)
export const STAFF_MEMBERS = [
  'Security Officer 1',
  'Security Officer 2',
  'Security Officer 3',
  'Security Supervisor',
];

// Fictional demonstration campus locations for the upcoming Campus Atlas
// Clearly labelled as DEMO to ensure complete honesty.
export const DEMO_CAMPUS_LOCATIONS = [
  {
    id: 'loc-library',
    name: 'Central Library & Commons (Demo)',
    code: 'LIB',
    zone: 'Central Quad',
    category: 'Academic',
    description: 'Main multi-storey university library with quiet study rooms and 24/7 lobby.',
    facilities: ['Emergency Call Box', 'First Aid Station', 'CCTV Monitoring', 'Well-Lit Pathway'],
    coordinates: { x: 48, y: 38 },
    isDemo: true,
  },
  {
    id: 'loc-stem',
    name: 'Science & Engineering Block (Demo)',
    code: 'ENG',
    zone: 'North Academic Zone',
    category: 'Academic',
    description: 'Laboratories, lecture halls, and research centres with card-access entrances.',
    facilities: ['Lab Safety Officer', 'First Aid Kit', 'Fire Extinguishers'],
    coordinates: { x: 30, y: 22 },
    isDemo: true,
  },
  {
    id: 'loc-sac',
    name: 'Student Activity Centre (Demo)',
    code: 'SAC',
    zone: 'Central Quad',
    category: 'Student Life',
    description: 'Campus cafeteria, student union desk, club rooms, and open courtyard.',
    facilities: ['Information Helpdesk', 'Automated External Defibrillator (AED)', 'Staff On Duty'],
    coordinates: { x: 55, y: 56 },
    isDemo: true,
  },
  {
    id: 'loc-hostel-north',
    name: 'North Residential Halls (Demo)',
    code: 'RES-N',
    zone: 'North Sector',
    category: 'Residential',
    description: 'Student accommodation blocks with dedicated warden office and front desk.',
    facilities: ['Night Escort Point', 'Warden Office', 'Security Guard Post', 'Well-Lit Walkway'],
    coordinates: { x: 20, y: 44 },
    isDemo: true,
  },
  {
    id: 'loc-hostel-south',
    name: 'South Residential Halls (Demo)',
    code: 'RES-S',
    zone: 'South Sector',
    category: 'Residential',
    description: 'Student dormitories with inner quad garden and perimeter lighting.',
    facilities: ['Security Guard Post', 'Emergency Phone', 'CCTV Coverage'],
    coordinates: { x: 38, y: 78 },
    isDemo: true,
  },
  {
    id: 'loc-sports',
    name: 'Athletics & Sports Arena (Demo)',
    code: 'SPT',
    zone: 'West Sector',
    category: 'Recreation',
    description: 'Indoor gymnasium, outdoor sports fields, and track with perimeter fencing.',
    facilities: ['First Aid Room', 'Emergency Exit Corridor', 'Floodlighting'],
    coordinates: { x: 74, y: 32 },
    isDemo: true,
  },
  {
    id: 'loc-health',
    name: 'Campus Health & Wellness Centre (Demo)',
    code: 'HLT',
    zone: 'East Sector',
    category: 'Medical',
    description: 'Outpatient clinic for basic first-aid, triage, and student wellness support.',
    facilities: ['Medical Nurse On-Duty', 'First Aid Station', 'Rest Beds'],
    coordinates: { x: 76, y: 68 },
    isDemo: true,
  },
  {
    id: 'loc-gate',
    name: 'Main Gate & Security Command (Demo)',
    code: 'SEC',
    zone: 'Main Entrance',
    category: 'Security',
    description: '24-hour campus security command post, visitor registration, and barrier gate.',
    facilities: ['24/7 Security Desk', 'Command Dispatch Base', 'Lost & Found', 'Visitor Desk'],
    coordinates: { x: 50, y: 90 },
    isDemo: true,
  },
];

// Fictional demonstration contacts for student reference
export const DEMO_SAFETY_CONTACTS = [
  {
    id: 'sec-desk',
    name: 'Campus Security Desk (Demo)',
    phone: 'Ext. 4001',
    availability: '24 Hours / 7 Days',
    note: 'Demonstration campus phone number',
  },
  {
    id: 'health-desk',
    name: 'Campus First Aid Centre (Demo)',
    phone: 'Ext. 4002',
    availability: '08:00 - 20:00 Daily',
    note: 'Demonstration campus phone number',
  },
  {
    id: 'escort-desk',
    name: 'Night Walk Escort Service (Demo)',
    phone: 'Ext. 4003',
    availability: '20:00 - 06:00 Daily',
    note: 'Demonstration campus phone number',
  },
];
