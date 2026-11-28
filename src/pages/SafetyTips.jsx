// SafeCampus - Campus Safety Resources & Preparedness
// ==============================================================
// Structured, easy-to-explore resource centre for personal safety,
// emergency procedures, digital security, and community wellbeing.

import { useState, useMemo } from 'react';
import {
  ShieldCheck,
  Phone,
  Users,
  AlertTriangle,
  Lock,
  HeartHandshake,
  Search,
  CheckCircle,
  Info,
} from 'lucide-react';
import { DEMO_DISCLAIMER } from '../data/campusData.js';

const SAFETY_SECTIONS = [
  {
    id: 'personal',
    category: 'Personal Safety',
    icon: ShieldCheck,
    tips: [
      {
        title: 'Stay aware of your surroundings',
        description:
          'Avoid headphones with noise cancellation when walking through isolated or poorly lit areas. Keep your head up and remain mindful of who is around you.',
      },
      {
        title: 'Prefer well-lit primary campus pathways',
        description:
          'Stick to established, monitored arterial corridors equipped with CCTV cameras and overhead lighting, especially after sunset.',
      },
      {
        title: 'Trust your instincts and exit uneasy situations',
        description:
          'If a situation or individual makes you uncomfortable, do not second-guess yourself. Head toward a populated building, cafeteria, or security desk immediately.',
      },
      {
        title: 'Utilise the campus night walk companion service',
        description:
          'When travelling across campus late at night, coordinate with friends or contact the student safety escort service for accompaniment.',
      },
    ],
  },
  {
    id: 'emergency',
    category: 'Emergency Preparedness',
    icon: Phone,
    tips: [
      {
        title: 'Memorise or save key campus extension numbers',
        description:
          'Save your campus gatehouse and medical centre extension numbers on speed dial for quick access in urgent situations.',
      },
      {
        title: 'Identify emergency exits and AED stations in your faculty',
        description:
          'Notice emergency stairwells, assembly points, and automated external defibrillator (AED) stations in the buildings you frequent.',
      },
      {
        title: 'Report hazards promptly to prevent accidents',
        description:
          'Broken stair railings, unlit pathways, or faulty electronic locks should be logged in SafeCampus under Infrastructure Issues for maintenance resolution.',
      },
    ],
  },
  {
    id: 'digital',
    category: 'Digital Safety',
    icon: Lock,
    tips: [
      {
        title: 'Protect your campus login credentials and OTPs',
        description:
          'University IT will never ask for your password or verification codes via email, WhatsApp, or phone. Never share credentials with anyone.',
      },
      {
        title: 'Exercise caution on open campus Wi-Fi networks',
        description:
          'Avoid logging into bank accounts or transmitting unencrypted sensitive documents over open, unauthenticated guest networks.',
      },
      {
        title: 'Recognise phishing emails and student job scams',
        description:
          'Be wary of unexpected emails offering quick remote employment, fake scholarship disbursements, or urgent account suspension warnings.',
      },
    ],
  },
  {
    id: 'community',
    category: 'Community Safety',
    icon: Users,
    tips: [
      {
        title: 'Practice active bystander intervention',
        description:
          'If you witness bullying, harassment, or verbal intimidation, offer support to the affected person or alert campus staff if it is safe to do so.',
      },
      {
        title: 'Report concerning behaviour without direct confrontation',
        description:
          'Do not attempt to physically intervene in volatile disputes. Inform campus security or building wardens immediately.',
      },
      {
        title: 'Foster respect and zero-tolerance for harassment',
        description:
          'SafeCampus supports zero tolerance for harassment and discrimination. Report concerns anonymously if you fear retaliation.',
      },
    ],
  },
];

function SafetyTips() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter sections and tips based on selected category and search input
  const filteredSections = useMemo(() => {
    return SAFETY_SECTIONS.map((section) => {
      // If a specific category tab is selected, only match that section
      if (activeCategory !== 'All' && section.category !== activeCategory) {
        return null;
      }

      // Filter individual tips by search query
      const matchingTips = section.tips.filter((tip) => {
        const query = searchQuery.toLowerCase().trim();
        if (!query) return true;
        return (
          tip.title.toLowerCase().includes(query) ||
          tip.description.toLowerCase().includes(query)
        );
      });

      if (matchingTips.length === 0) return null;

      return {
        ...section,
        tips: matchingTips,
      };
    }).filter(Boolean);
  }, [activeCategory, searchQuery]);

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-intro">
        <div>
          <span className="page-eyebrow">
            <HeartHandshake size={15} />
            SAFETY RESOURCE CENTRE
          </span>
          <h1>Campus Safety Resources</h1>
          <p>
            Practical practices, emergency protocols, and digital hygiene to keep you
            informed and confident on campus.
          </p>
        </div>
      </div>

      {/* Immediate Emergency Action Checklist Banner */}
      <div className="emergency-checklist-card">
        <div className="checklist-icon-wrapper">
          <AlertTriangle size={24} />
        </div>
        <div className="checklist-content">
          <h3>Immediate Threat or Emergency Protocol</h3>
          <p>
            If you or someone around you faces immediate physical danger, take these steps
            immediately:
          </p>
          <div className="checklist-steps-row">
            <div className="checklist-step">
              <span className="step-num">1</span>
              <span>Move to a well-lit, populated building or nearest guard post.</span>
            </div>
            <div className="checklist-step">
              <span className="step-num">2</span>
              <span>Contact campus security directly or seek immediate bystander help.</span>
            </div>
            <div className="checklist-step">
              <span className="step-num">3</span>
              <span>Do not engage in physical confrontation with hostile individuals.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="resources-toolbar">
        <div className="filter-tabs" role="tablist" aria-label="Safety category tabs">
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'All'}
            className={`filter-tab ${activeCategory === 'All' ? 'active' : ''}`}
            onClick={() => setActiveCategory('All')}
          >
            All Resources
          </button>
          {SAFETY_SECTIONS.map((s) => (
            <button
              type="button"
              key={s.id}
              role="tab"
              aria-selected={activeCategory === s.category}
              className={`filter-tab ${activeCategory === s.category ? 'active' : ''}`}
              onClick={() => setActiveCategory(s.category)}
            >
              {s.category}
            </button>
          ))}
        </div>

        <div className="report-search-wrapper">
          <Search size={16} />
          <input
            type="search"
            placeholder="Search guidelines (e.g. night, password, emergency)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search safety guidelines"
          />
        </div>
      </div>

      {/* Structured Guidelines Grid */}
      {filteredSections.length === 0 ? (
        <div className="empty-reports" role="status" aria-live="polite">
          <div className="empty-icon">
            <Info size={36} />
          </div>
          <h2>No matching safety guidelines</h2>
          <p>No guidelines matched "{searchQuery}". Try searching for another keyword or selecting All Resources.</p>
        </div>
      ) : (
        <div className="safety-sections-wrapper">
          {filteredSections.map((section) => {
            const Icon = section.icon;

            return (
              <section className="safety-section-card" key={section.category}>
                <div className="safety-section-header">
                  <div className="section-header-icon">
                    <Icon size={20} />
                  </div>
                  <div>
                    <h2>{section.category}</h2>
                    <span>{section.tips.length} verified practice guidelines</span>
                  </div>
                </div>

                <div className="safety-tips-cards-grid">
                  {section.tips.map((tip, idx) => (
                    <article className="safety-tip-card" key={tip.title}>
                      <div className="tip-card-top">
                        <span className="tip-index">{String(idx + 1).padStart(2, '0')}</span>
                        <CheckCircle size={15} className="tip-verified-icon" />
                      </div>
                      <h3>{tip.title}</h3>
                      <p>{tip.description}</p>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Prototype Honesty Notice */}
      <div className="prototype-disclaimer-card" role="note">
        <Info size={16} />
        <div>
          <strong>Prototype Disclaimer</strong>
          <p>
            {DEMO_DISCLAIMER.message} These tips are educational recommendations and should be
            supplemented by your institution's official safety handbook.
          </p>
        </div>
      </div>
    </div>
  );
}

export default SafetyTips;
