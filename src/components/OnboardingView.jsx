import React, { useId, useRef, useState } from 'react';
import { ArrowRight, Check, Compass, Plus, Sparkles, UserCheck } from 'lucide-react';
import { GOAL_PRESETS, INTEREST_SUGGESTIONS, SKILL_SUGGESTIONS } from '../data/demoJourney';

const EDUCATION_LEVELS = [
  'High School',
  'Undergraduate (B.Tech / B.E.)',
  'Undergraduate (B.Sc / BCA / B.A.)',
  'Postgraduate (M.Tech / M.S. / MCA)',
  'Bootcamp / Self-Taught',
];

const YEARS = ['1st Year', '2nd Year', '3rd Year', 'Final Year', 'Recent Graduate'];

export default function OnboardingView({
  initialProfile,
  isEditing = false,
  isLoading = false,
  onSubmitProfile,
  onLoadDemo,
}) {
  const formRef = useRef(null);
  const nameId = useId();
  const eduId = useId();
  const branchId = useId();
  const yearId = useId();
  const goalId = useId();
  const hoursId = useId();
  const customInterestId = useId();
  const customSkillId = useId();

  const [form, setForm] = useState({
    name: initialProfile?.name || '',
    educationLevel: initialProfile?.educationLevel || EDUCATION_LEVELS[1],
    branch: initialProfile?.branch || '',
    currentYear: initialProfile?.currentYear || YEARS[1],
    interests: initialProfile?.interests || [],
    skills: initialProfile?.skills || [],
    careerGoal: initialProfile?.careerGoal || '',
    studyHoursPerDay: initialProfile?.studyHoursPerDay || 3,
  });

  const [customInterest, setCustomInterest] = useState('');
  const [customSkill, setCustomSkill] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({});

  const toggleItem = (key, value) => {
    setForm((prev) => {
      const exists = prev[key].includes(value);
      return {
        ...prev,
        [key]: exists ? prev[key].filter((item) => item !== value) : [...prev[key], value],
      };
    });
  };

  const addCustomChip = (key, rawValue, setter) => {
    const clean = rawValue.trim();
    if (!clean) return;
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].includes(clean) ? prev[key] : [...prev[key], clean],
    }));
    setter('');
  };

  const validate = (nextForm = form) => {
    const errors = {};
    if (!nextForm.name.trim()) errors.name = 'Enter your full name or preferred name.';
    if (!nextForm.branch.trim()) errors.branch = 'Enter your academic branch, stream, or major.';
    if (!nextForm.careerGoal.trim()) errors.careerGoal = 'Enter a career goal or pick a preset below.';
    return errors;
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setFieldErrors(validate(form));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errors = validate(form);
    setTouched({ name: true, branch: true, careerGoal: true });
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      const firstKey = Object.keys(errors)[0];
      const target = formRef.current?.querySelector(`[name="${firstKey}"]`);
      target?.focus();
      return;
    }

    onSubmitProfile({
      ...form,
      name: form.name.trim(),
      branch: form.branch.trim(),
      careerGoal: form.careerGoal.trim(),
      studyHoursPerDay: Number(form.studyHoursPerDay) || 2,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <section className="animate-in" style={{ maxInlineSize: '960px', marginInline: 'auto' }}>
      <div className="card card-hero" style={{ marginBlockEnd: '1.5rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ maxInlineSize: '620px' }}>
            <span className="badge badge-purple" style={{ marginBlockEnd: '0.75rem' }}>
              <Sparkles size={14} aria-hidden="true" />
              {isEditing ? 'Update Student Profile' : 'Welcome to PathPilot Career OS'}
            </span>
            <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.25rem)', marginBlockEnd: '0.6rem' }}>
              {isEditing ? 'Refine Your Profile & Career Targets' : 'Map Your AI-Powered Career Operating System'}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.98rem' }}>
              Tell PathPilot where you are starting from. Google Gemini uses your background, existing skills, and
              daily study bandwidth to discover matching careers, generate a weekly roadmap, and recommend hands-on
              projects.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={onLoadDemo}
            disabled={isLoading}
          >
            <Compass size={17} aria-hidden="true" />
            Load Demo Student Journey
          </button>
        </div>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} noValidate className="card">
        <div className="grid-2">
          <div className="field">
            <label htmlFor={nameId}>
              Full Name <span aria-hidden="true">*</span>
            </label>
            <span id={`${nameId}-hint`} className="field-hint">
              Used to personalize your dashboard and AI mentor sessions.
            </span>
            <input
              id={nameId}
              name="name"
              type="text"
              className={`input ${touched.name && fieldErrors.name ? 'user-invalid-fallback' : ''}`}
              value={form.name}
              onChange={(e) => {
                const val = e.target.value;
                setForm((p) => ({ ...p, name: val }));
                if (fieldErrors.name) setFieldErrors(validate({ ...form, name: val }));
              }}
              onBlur={() => handleBlur('name')}
              placeholder="e.g., Priya Nair"
              autoComplete="name"
              required
              aria-invalid={touched.name && Boolean(fieldErrors.name) ? 'true' : 'false'}
              aria-describedby={
                touched.name && fieldErrors.name ? `${nameId}-hint ${nameId}-error` : `${nameId}-hint`
              }
            />
            <div id={`${nameId}-error`} className="error-msg">
              {fieldErrors.name}
            </div>
          </div>

          <div className="field">
            <label htmlFor={eduId}>Current Education Level</label>
            <span id={`${eduId}-hint`} className="field-hint">
              Helps calibrate internship, scholarship, and project complexity.
            </span>
            <select
              id={eduId}
              name="educationLevel"
              className="select"
              value={form.educationLevel}
              onChange={(e) => setForm((p) => ({ ...p, educationLevel: e.target.value }))}
              aria-describedby={`${eduId}-hint`}
            >
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor={branchId}>
              Branch / Stream <span aria-hidden="true">*</span>
            </label>
            <span id={`${branchId}-hint`} className="field-hint">
              Example: Computer Science, AI & Data Science, ECE, Information Technology.
            </span>
            <input
              id={branchId}
              name="branch"
              type="text"
              className={`input ${touched.branch && fieldErrors.branch ? 'user-invalid-fallback' : ''}`}
              value={form.branch}
              onChange={(e) => {
                const val = e.target.value;
                setForm((p) => ({ ...p, branch: val }));
                if (fieldErrors.branch) setFieldErrors(validate({ ...form, branch: val }));
              }}
              onBlur={() => handleBlur('branch')}
              placeholder="e.g., Computer Science & Engineering"
              required
              aria-invalid={touched.branch && Boolean(fieldErrors.branch) ? 'true' : 'false'}
              aria-describedby={
                touched.branch && fieldErrors.branch ? `${branchId}-hint ${branchId}-error` : `${branchId}-hint`
              }
            />
            <div id={`${branchId}-error`} className="error-msg">
              {fieldErrors.branch}
            </div>
          </div>

          <div className="field">
            <label htmlFor={yearId}>Current Year</label>
            <span id={`${yearId}-hint`} className="field-hint">
              Determines timeline urgency toward placements or internships.
            </span>
            <select
              id={yearId}
              name="currentYear"
              className="select"
              value={form.currentYear}
              onChange={(e) => setForm((p) => ({ ...p, currentYear: e.target.value }))}
              aria-describedby={`${yearId}-hint`}
            >
              {YEARS.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Interests */}
        <fieldset style={{ border: 0, padding: 0, margin: '0 0 1.25rem' }}>
          <legend style={{ fontWeight: 600, fontSize: '0.92rem', marginBlockEnd: '0.35rem' }}>
            Areas of Interest
          </legend>
          <p className="field-hint" style={{ marginBlockEnd: '0.65rem' }}>
            Select topics that excite you or add custom interests.
          </p>
          <div className="chip-row" style={{ marginBlockEnd: '0.7rem' }}>
            {[...new Set([...INTEREST_SUGGESTIONS, ...form.interests])].map((interest) => {
              const active = form.interests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  className="chip"
                  aria-pressed={active}
                  onClick={() => toggleItem('interests', interest)}
                >
                  {active && <Check size={14} aria-hidden="true" />}
                  {interest}
                </button>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', maxInlineSize: '420px' }}>
            <label htmlFor={customInterestId} className="visually-hidden">
              Add custom interest
            </label>
            <input
              id={customInterestId}
              type="text"
              className="input"
              value={customInterest}
              onChange={(e) => setCustomInterest(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  addCustomChip('interests', customInterest, setCustomInterest);
                }
              }}
              placeholder="Add custom interest (e.g., Robotics)"
            />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => addCustomChip('interests', customInterest, setCustomInterest)}
            >
              <Plus size={16} aria-hidden="true" /> Add
            </button>
          </div>
        </fieldset>

        {/* Existing Skills */}
        <fieldset style={{ border: 0, padding: 0, margin: '0 0 1.25rem' }}>
          <legend style={{ fontWeight: 600, fontSize: '0.92rem', marginBlockEnd: '0.35rem' }}>
            Existing Skills
          </legend>
          <p className="field-hint" style={{ marginBlockEnd: '0.65rem' }}>
            Pick tools and languages you already know so Gemini skips basics you have mastered.
          </p>
          <div className="chip-row" style={{ marginBlockEnd: '0.7rem' }}>
            {[...new Set([...SKILL_SUGGESTIONS, ...form.skills])].map((skill) => {
              const active = form.skills.includes(skill);
              return (
                <button
                  key={skill}
                  type="button"
                  className="chip"
                  aria-pressed={active}
                  onClick={() => toggleItem('skills', skill)}
                >
                  {active && <Check size={14} aria-hidden="true" />}
                  {skill}
                </button>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', maxInlineSize: '420px' }}>
            <label htmlFor={customSkillId} className="visually-hidden">
              Add custom skill
            </label>
            <input
              id={customSkillId}
              type="text"
              className="input"
              value={customSkill}
              onChange={(e) => setCustomSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  addCustomChip('skills', customSkill, setCustomSkill);
                }
              }}
              placeholder="Add custom skill (e.g., Rust, Figma)"
            />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => addCustomChip('skills', customSkill, setCustomSkill)}
            >
              <Plus size={16} aria-hidden="true" /> Add
            </button>
          </div>
        </fieldset>

        <div className="grid-2">
          <div className="field">
            <label htmlFor={goalId}>
              Primary Career Goal <span aria-hidden="true">*</span>
            </label>
            <span id={`${goalId}-hint`} className="field-hint">
              Enter your target role or click a quick preset below.
            </span>
            <input
              id={goalId}
              name="careerGoal"
              type="text"
              className={`input ${touched.careerGoal && fieldErrors.careerGoal ? 'user-invalid-fallback' : ''}`}
              value={form.careerGoal}
              onChange={(e) => {
                const val = e.target.value;
                setForm((p) => ({ ...p, careerGoal: val }));
                if (fieldErrors.careerGoal) setFieldErrors(validate({ ...form, careerGoal: val }));
              }}
              onBlur={() => handleBlur('careerGoal')}
              placeholder="e.g., Full-Stack AI Engineer"
              required
              aria-invalid={touched.careerGoal && Boolean(fieldErrors.careerGoal) ? 'true' : 'false'}
              aria-describedby={
                touched.careerGoal && fieldErrors.careerGoal ? `${goalId}-hint ${goalId}-error` : `${goalId}-hint`
              }
            />
            <div id={`${goalId}-error`} className="error-msg">
              {fieldErrors.careerGoal}
            </div>
            <div className="chip-row" style={{ marginTop: '0.45rem' }}>
              {GOAL_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className="chip"
                  aria-pressed={form.careerGoal === preset}
                  onClick={() => {
                    setForm((p) => ({ ...p, careerGoal: preset }));
                    setFieldErrors((prev) => ({ ...prev, careerGoal: undefined }));
                  }}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label htmlFor={hoursId}>
              Available Study Hours Per Day:{' '}
              <span className="mono badge badge-blue" style={{ marginInlineStart: '0.4rem' }}>
                {form.studyHoursPerDay} hrs / day ({form.studyHoursPerDay * 7} hrs / wk)
              </span>
            </label>
            <span id={`${hoursId}-hint`} className="field-hint">
              Gemini scales weekly milestones and project pacing to this bandwidth.
            </span>
            <input
              id={hoursId}
              name="studyHoursPerDay"
              type="range"
              min="1"
              max="10"
              step="0.5"
              value={form.studyHoursPerDay}
              onChange={(e) => setForm((p) => ({ ...p, studyHoursPerDay: Number(e.target.value) }))}
              aria-describedby={`${hoursId}-hint`}
              style={{ inlineSize: '100%', minBlockSize: '44px', cursor: 'pointer' }}
            />
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.78rem',
                color: 'var(--text-muted)',
              }}
            >
              <span>1 hr/day (Light)</span>
              <span>4 hrs/day (Focused)</span>
              <span>10 hrs/day (Intensive)</span>
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            flexWrap: 'wrap',
            marginTop: '1rem',
            paddingTop: '1rem',
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Progress and profile data are saved locally in your browser via LocalStorage.
          </p>
          <button type="submit" className="btn btn-primary" disabled={isLoading}>
            {isEditing ? (
              <>
                <UserCheck size={17} aria-hidden="true" />
                Save Profile & Re-Analyze with Gemini
              </>
            ) : (
              <>
                <Sparkles size={17} aria-hidden="true" />
                Launch AI Career Discovery
                <ArrowRight size={17} aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
