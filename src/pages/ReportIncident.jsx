// src/pages/ReportIncident.jsx
// Guided 5-step incident reporting — connected to Supabase backend.
// Preserves the existing visual design and step flow exactly.
// Replaces the old saveReport(Storage.js) call with submitIncident(API).

import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  ShieldAlert, MapPin, FileText, CheckCircle, AlertCircle,
  ArrowRight, ArrowLeft, EyeOff, UserCheck, Copy, Check, Info,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { submitIncident } from '../api/incidents.js';
import { INCIDENT_CATEGORIES, DEMO_CAMPUS_LOCATIONS } from '../data/campusData.js';

const STEPS = [
  { id: 1, label: 'Category' },
  { id: 2, label: 'Location' },
  { id: 3, label: 'Description' },
  { id: 4, label: 'Privacy' },
  { id: 5, label: 'Review' },
];

function ReportIncident() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const routerLocation = useLocation();

  const [currentStep, setCurrentStep] = useState(1);
  const [category, setCategory]       = useState('');
  const [locationPreset, setLocationPreset] = useState(
    () => routerLocation.state?.prefilledLocation || ''
  );
  const [specificLocation, setSpecificLocation] = useState('');
  const [description, setDescription]   = useState('');
  const [anonymous, setAnonymous]       = useState(false);

  const [error, setError]               = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedReport, setSubmittedReport] = useState(null);
  const [copiedId, setCopiedId]         = useState(false);

  const effectiveLocation = specificLocation.trim()
    ? locationPreset
      ? `${locationPreset} (${specificLocation.trim()})`
      : specificLocation.trim()
    : locationPreset || '';

  const validateStep = (stepNumber) => {
    setError('');
    if (stepNumber === 1 && !category) {
      setError('Please select an incident category to continue.');
      return false;
    }
    if (stepNumber === 2 && !effectiveLocation.trim()) {
      setError('Please provide a campus building or location.');
      return false;
    }
    if (stepNumber === 3) {
      if (!description.trim()) {
        setError('Please describe what happened.');
        return false;
      }
      if (description.trim().length < 10) {
        setError('Please enter at least 10 characters in your description.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setError('');
      setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
    }
  };

  const handleBack = () => {
    setError('');
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) return;

    setIsSubmitting(true);
    setError('');

    try {
      const { incident } = await submitIncident({
        category,
        location: effectiveLocation,
        description: description.trim(),
        anonymous,
      });

      setSubmittedReport(incident);
      setCategory('');
      setLocationPreset('');
      setSpecificLocation('');
      setDescription('');
      setAnonymous(false);
      setCurrentStep(1);
    } catch (err) {
      setError(err.message || 'Failed to submit your report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyId = () => {
    if (submittedReport?.reference) {
      navigator.clipboard.writeText(submittedReport.reference);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  // SUCCESS CONFIRMATION SCREEN
  if (submittedReport) {
    return (
      <div className="page-container">
        <div className="report-success" role="status" aria-live="polite">
          <div className="success-icon">
            <CheckCircle size={44} />
          </div>

          <h2>Report Submitted Successfully</h2>
          <p>
            Your report has been logged and assigned an official case reference.
            Campus security staff can now review the details.
          </p>

          <div className="report-id-box">
            <span>OFFICIAL CASE REFERENCE</span>
            <strong>{submittedReport.reference}</strong>
            <button
              type="button"
              className="copy-id-btn"
              onClick={handleCopyId}
              aria-label="Copy Case ID"
            >
              {copiedId ? (
                <><Check size={14} /> Copied</>
              ) : (
                <><Copy size={14} /> Copy ID</>
              )}
            </button>
            <span className="submitted-status">Status: Submitted</span>
          </div>

          <div className="confirmation-summary">
            <div className="summary-item">
              <span>Category</span>
              <strong>{submittedReport.category}</strong>
            </div>
            <div className="summary-item">
              <span>Location</span>
              <strong>{submittedReport.location}</strong>
            </div>
            <div className="summary-item">
              <span>Reporting Mode</span>
              <strong>{submittedReport.anonymous ? 'Anonymous Student' : user.full_name}</strong>
            </div>
          </div>

          <div className="success-actions">
            <button
              type="button"
              className="primary-button"
              onClick={() => navigate('/reports')}
            >
              Track in My Reports <ArrowRight size={17} />
            </button>
            <button
              type="button"
              className="secondary-button"
              onClick={() => setSubmittedReport(null)}
            >
              Submit Another Report
            </button>
          </div>
        </div>
      </div>
    );
  }

  // GUIDED MULTI-STEP REPORTING FORM
  return (
    <div className="page-container">
      <div className="page-intro">
        <div>
          <span className="page-eyebrow">
            <ShieldAlert size={15} />
            INCIDENT REPORTING
          </span>
          <h1>Report an Incident</h1>
          <p>
            A calm, step-by-step reporting journey. Your submission helps campus staff
            maintain safety for everyone.
          </p>
        </div>
      </div>

      <div className="report-wizard-card">
        {/* Step Progress Bar */}
        <div className="wizard-progress-bar" aria-label="Reporting progress">
          {STEPS.map((step) => {
            const isCompleted = step.id < currentStep;
            const isCurrent   = step.id === currentStep;
            return (
              <div
                key={step.id}
                className={`wizard-step ${isCurrent ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
              >
                <div className="step-circle" aria-hidden="true">
                  {isCompleted ? <Check size={14} /> : step.id}
                </div>
                <span className="step-label">{step.label}</span>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* STEP 1: CATEGORY */}
          {currentStep === 1 && (
            <div className="wizard-step-content">
              <div className="step-header">
                <h2>Select Incident Category</h2>
                <p>Choose the category that best matches what occurred.</p>
              </div>
              <div className="category-selection-grid" role="radiogroup" aria-label="Incident categories">
                {INCIDENT_CATEGORIES.map((cat) => {
                  const isSelected = category === cat.id;
                  return (
                    <button
                      type="button"
                      key={cat.id}
                      role="radio"
                      aria-checked={isSelected}
                      className={`category-option-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => { setCategory(cat.id); setError(''); }}
                    >
                      <div className="category-option-top">
                        <strong className="category-option-title">{cat.label}</strong>
                        {isSelected && <Check size={16} className="selected-check" />}
                      </div>
                      <p className="category-option-desc">{cat.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: LOCATION */}
          {currentStep === 2 && (
            <div className="wizard-step-content">
              <div className="step-header">
                <h2>Where did this happen?</h2>
                <p>Select a campus zone or specify the exact building and room.</p>
              </div>
              <div className="form-group">
                <label htmlFor="locationPresetSelect">Campus Building / Area (Optional Selection)</label>
                <select
                  id="locationPresetSelect"
                  value={locationPreset}
                  onChange={(e) => { setLocationPreset(e.target.value); setError(''); }}
                >
                  <option value="">Select a known campus location (or enter below)</option>
                  {DEMO_CAMPUS_LOCATIONS.map((loc) => (
                    <option key={loc.id} value={loc.name}>
                      {loc.name} · {loc.zone}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="specificLocationInput">
                  Specific Details / Landmark <span>*</span>
                </label>
                <div className="form-input-wrapper">
                  <MapPin size={18} />
                  <input
                    id="specificLocationInput"
                    type="text"
                    placeholder="e.g. 2nd Floor, Room 204, East Entrance"
                    value={specificLocation}
                    onChange={(e) => { setSpecificLocation(e.target.value); setError(''); }}
                    maxLength={150}
                  />
                </div>
                <span className="input-hint">
                  Location: <strong>{effectiveLocation || 'Not specified yet'}</strong>
                </span>
              </div>
            </div>
          )}

          {/* STEP 3: DESCRIPTION */}
          {currentStep === 3 && (
            <div className="wizard-step-content">
              <div className="step-header">
                <h2>Describe what happened</h2>
                <p>Provide details, approximate time, and any relevant circumstances.</p>
              </div>
              <div className="form-group">
                <label htmlFor="descriptionInput">
                  Incident Description <span>*</span>
                </label>
                <textarea
                  id="descriptionInput"
                  rows={6}
                  placeholder="Please describe the incident. What occurred? When? Was anyone involved? (Minimum 10 characters)"
                  value={description}
                  onChange={(e) => { setDescription(e.target.value); setError(''); }}
                  minLength={10}
                  maxLength={1500}
                />
                <div className="textarea-footer">
                  <span className="character-count">{description.length} / 1500 characters</span>
                  {description.length >= 10 && <span className="valid-check">Valid length</span>}
                </div>
              </div>
              <div className="form-note-box">
                <Info size={16} />
                <p>Please avoid including sensitive personal phone numbers or financial details.</p>
              </div>
            </div>
          )}

          {/* STEP 4: PRIVACY */}
          {currentStep === 4 && (
            <div className="wizard-step-content">
              <div className="step-header">
                <h2>Privacy &amp; Reporter Information</h2>
                <p>Choose how you would like your identity handled.</p>
              </div>
              <div className="privacy-cards-grid">
                <div
                  className={`privacy-choice-card ${!anonymous ? 'selected' : ''}`}
                  onClick={() => setAnonymous(false)}
                >
                  <div className="privacy-choice-icon"><UserCheck size={24} /></div>
                  <div>
                    <strong>Identified Reporting (Recommended)</strong>
                    <p>
                      Your name (<strong>{user.full_name}</strong>) will be visible to campus
                      security officers so they can contact you for follow-up.
                    </p>
                  </div>
                </div>
                <div
                  className={`privacy-choice-card ${anonymous ? 'selected' : ''}`}
                  onClick={() => setAnonymous(true)}
                >
                  <div className="privacy-choice-icon"><EyeOff size={24} /></div>
                  <div>
                    <strong>Anonymous Reporting</strong>
                    <p>
                      Your name will be withheld from security staff.
                      Security staff will see &quot;Anonymous Student&quot;.
                    </p>
                  </div>
                </div>
              </div>
              <div className="transparency-note">
                <Info size={15} />
                <span>
                  Your report is securely stored in our database and accessible only to
                  authorized campus security staff.
                </span>
              </div>
            </div>
          )}

          {/* STEP 5: REVIEW */}
          {currentStep === 5 && (
            <div className="wizard-step-content">
              <div className="step-header">
                <h2>Review Your Report</h2>
                <p>Please double-check the information before submitting.</p>
              </div>
              <div className="review-summary-card">
                <div className="review-row">
                  <span className="review-label">Category:</span>
                  <strong className="review-value">{category}</strong>
                </div>
                <div className="review-row">
                  <span className="review-label">Location:</span>
                  <strong className="review-value">{effectiveLocation}</strong>
                </div>
                <div className="review-row">
                  <span className="review-label">Reporting Identity:</span>
                  <strong className="review-value">
                    {anonymous ? 'Anonymous Student (Name Withheld)' : `${user.full_name} (Identified)`}
                  </strong>
                </div>
                <div className="review-row review-row-desc">
                  <span className="review-label">Description:</span>
                  <p className="review-desc-text">{description}</p>
                </div>
              </div>
              <div className="form-disclaimer-note">
                <FileText size={15} />
                <span>
                  By submitting, you confirm that this information is accurate to the best of your knowledge.
                </span>
              </div>
            </div>
          )}

          {error && (
            <div className="form-error" role="alert" aria-live="polite">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          <div className="wizard-footer-controls">
            <div>
              {currentStep > 1 && (
                <button type="button" className="secondary-button wizard-back-btn" onClick={handleBack}>
                  <ArrowLeft size={16} /> Back
                </button>
              )}
            </div>
            <div>
              {currentStep < STEPS.length ? (
                <button type="button" className="primary-button wizard-next-btn" onClick={handleNext}>
                  Continue <ArrowRight size={16} />
                </button>
              ) : (
                <button type="submit" className="primary-button wizard-submit-btn" disabled={isSubmitting}>
                  {isSubmitting ? 'Submitting…' : 'Confirm & Submit Report'}
                  <CheckCircle size={16} />
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReportIncident;
