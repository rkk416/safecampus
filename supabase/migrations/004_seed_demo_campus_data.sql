-- =============================================================================
-- 004_seed_demo_campus_data.sql — Fictional Demonstration Campus Facilities
-- =============================================================================

INSERT INTO public.campus_facilities
  (code, name, zone, category, description, facilities, coord_x, coord_y, is_demo)
SELECT * FROM (
  VALUES
    ('LIB', 'Central Library & Commons (Demo)', 'Central Quad', 'Academic',
     'Main multi-storey university library with quiet study rooms and 24/7 lobby.',
     ARRAY['Emergency Call Box','First Aid Station','CCTV Monitoring','Well-Lit Pathway'],
     48::numeric(5,2), 38::numeric(5,2), true),
    ('ENG', 'Science & Engineering Block (Demo)', 'North Academic Zone', 'Academic',
     'Laboratories, lecture halls, and research centres with card-access entrances.',
     ARRAY['Lab Safety Officer','First Aid Kit','Fire Extinguishers'],
     30::numeric(5,2), 22::numeric(5,2), true),
    ('SAC', 'Student Activity Centre (Demo)', 'Central Quad', 'Student Life',
     'Campus cafeteria, student union desk, club rooms, and open courtyard.',
     ARRAY['Information Helpdesk','Automated External Defibrillator (AED)','Staff On Duty'],
     55::numeric(5,2), 56::numeric(5,2), true),
    ('RES-N', 'North Residential Halls (Demo)', 'North Sector', 'Residential',
     'Student accommodation blocks with dedicated warden office and front desk.',
     ARRAY['Night Escort Point','Warden Office','Security Guard Post','Well-Lit Walkway'],
     20::numeric(5,2), 44::numeric(5,2), true),
    ('RES-S', 'South Residential Halls (Demo)', 'South Sector', 'Residential',
     'Student dormitories with inner quad garden and perimeter lighting.',
     ARRAY['Security Guard Post','Emergency Phone','CCTV Coverage'],
     38::numeric(5,2), 78::numeric(5,2), true),
    ('SPT', 'Athletics & Sports Arena (Demo)', 'West Sector', 'Recreation',
     'Indoor gymnasium, outdoor sports fields, and track with perimeter fencing.',
     ARRAY['First Aid Room','Emergency Exit Corridor','Floodlighting'],
     74::numeric(5,2), 32::numeric(5,2), true),
    ('HLT', 'Campus Health & Wellness Centre (Demo)', 'East Sector', 'Medical',
     'Outpatient clinic for basic first-aid, triage, and student wellness support.',
     ARRAY['Medical Nurse On-Duty','First Aid Station','Rest Beds'],
     76::numeric(5,2), 68::numeric(5,2), true),
    ('SEC', 'Main Gate & Security Command (Demo)', 'Main Entrance', 'Security',
     '24-hour campus security command post, visitor registration, and barrier gate.',
     ARRAY['24/7 Security Desk','Command Dispatch Base','Lost & Found','Visitor Desk'],
     50::numeric(5,2), 90::numeric(5,2), true)
) AS v(code, name, zone, category, description, facilities, coord_x, coord_y, is_demo)
WHERE NOT EXISTS (
  SELECT 1 FROM public.campus_facilities cf WHERE cf.code = v.code
);
