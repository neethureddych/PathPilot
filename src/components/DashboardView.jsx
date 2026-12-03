import React, { useId, useState } from 'react';
import {
  ArrowRight,
  Bot,
  CalendarCheck,
  CheckCircle2,
  Code2,
  Compass,
  ExternalLink,
  Info,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  Zap,
} from 'lucide-react';
import { OPPORTUNITIES } from '../data/opportunities';

export default function DashboardView({
  state,
  metrics,
  isRefreshingAction,
  onNavigate,
  onToggleWeeklyGoal,
  onAddWeeklyGoal,
  onDeleteWeeklyGoal,
  onRefreshNextAction,
}) {
  const [newGoal, setNewGoal] = useState('');
  const goalInputId = useId();

  const { profile, selectedCareerId, careerDiscovery, projects, savedOpportunityIds, weeklyGoals, nextRecommendedAction } =
    state;
  const selectedCareer = (careerDiscovery?.careerPaths || []).find((p) => p.id === selectedCareerId);

  const savedOpps = OPPORTUNITIES.filter((o) => savedOpportunityIds.includes(o.id));
  const displayOpps = savedOpps.length > 0 ? savedOpps.slice(0, 4) : OPPORTUNITIES.slice(0, 3);

  const ringRadius = 40;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (metrics.overallProgress / 100) * ringCircumference;

  const handleAddGoal = (e) => {
    e.preventDefault();
    const clean = newGoal.trim();
    if (!clean) return;
    onAddWeeklyGoal(clean);
    setNewGoal('');
  };

  return (
    <section className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Hero Banner: Career Goal & Next Recommended Action */}
      <div className="card card-hero">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '1.25rem',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ flex: '1 1 360px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap', marginBottom: '0.55rem' }}>
              <span className="badge badge-purple">
                <Target size={14} aria-hidden="true" />
                Active Career Goal
              </span>
              {state.isDemoMode && (
                <span className="badge badge-sample">Demo Student Journey</span>
              )}
              <span className="badge badge-blue mono">
                {profile.studyHoursPerDay} hrs/day study pace
              </span>
            </div>

            <h1 style={{ fontSize: 'clamp(1.5rem, 2.8vw, 2.15rem)', marginBottom: '0.4rem' }}>
              {selectedCareer?.title || profile.careerGoal || 'Select Your Career Goal'}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxInlineSize: '660px' }}>
              {selectedCareer?.tagline ||
                `${profile.name || 'Student'} · ${profile.educationLevel} · ${profile.branch} (${profile.currentYear})`}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('agent')}>
              <Bot size={16} aria-hidden="true" /> Open AI Career Agent
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => onNavigate('discovery')}>
              <Compass size={16} aria-hidden="true" /> Career Discovery
            </button>
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid-kpi">
        {/* Overall Progress */}
        <article className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <svg
            width="96"
            height="96"
            viewBox="0 0 96 96"
            role="img"
            aria-label={`Overall career progress ${metrics.overallProgress} percent`}
            style={{ flexShrink: 0 }}
          >
            <defs>
              <linearGradient id="pathpilotRing" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#22d3ee" />
              </linearGradient>
            </defs>
            <circle cx="48" cy="48" r={ringRadius} fill="none" stroke="rgba(148,163,184,0.18)" strokeWidth="9" />
            <circle
              cx="48"
              cy="48"
              r={ringRadius}
              fill="none"
              stroke="url(#pathpilotRing)"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
              transform="rotate(-90 48 48)"
            />
            <text
              x="48"
              y="53"
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="18"
              fontWeight="800"
              fontFamily="JetBrains Mono, monospace"
            >
              {metrics.overallProgress}%
            </text>
          </svg>
          <div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>Overall Progress</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, marginTop: '0.15rem' }}>Career OS Score</div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
              Synced across skills, builds &amp; goals
            </div>
          </div>
        </article>

        {/* Skills Completed */}
        <article className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Skills Completed</span>
            <Sparkles size={18} style={{ color: 'var(--accent-purple)' }} aria-hidden="true" />
          </div>
          <div className="mono" style={{ fontSize: '1.75rem', fontWeight: 800 }}>
            {metrics.skillsCompleted}{' '}
            <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              / {metrics.skillsTotal}
            </span>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('roadmap')}>
            Track Skills in Roadmap <ArrowRight size={14} aria-hidden="true" />
          </button>
        </article>

        {/* Projects Completed */}
        <article className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Projects Completed</span>
            <Code2 size={18} style={{ color: 'var(--accent-cyan)' }} aria-hidden="true" />
          </div>
          <div>
            <div className="mono" style={{ fontSize: '1.75rem', fontWeight: 800 }}>
              {metrics.projectsCompleted}{' '}
              <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                / {metrics.projectsTotal}
              </span>
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              {metrics.projectTasksCompleted}/{metrics.projectTasksTotal} build tasks checked
            </div>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('projects')}>
            Open Learn &amp; Build <ArrowRight size={14} aria-hidden="true" />
          </button>
        </article>

        {/* Weekly Goals */}
        <article className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Weekly Goals</span>
            <CalendarCheck size={18} style={{ color: 'var(--accent-emerald)' }} aria-hidden="true" />
          </div>
          <div className="mono" style={{ fontSize: '1.75rem', fontWeight: 800 }}>
            {metrics.weeklyGoalsCompleted}{' '}
            <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 500 }}>
              / {metrics.weeklyGoalsTotal}
            </span>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('agent')}>
            Generate Weekly Plan <ArrowRight size={14} aria-hidden="true" />
          </button>
        </article>
      </div>

      {/* Main Split: Next Recommended Action + Weekly Goals | Upcoming Opportunities + Active Projects */}
      <div className="dashboard-split">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Next Recommended Action */}
          <section className="card card-hero" aria-labelledby="next-action-heading">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.65rem' }}>
              <h2 id="next-action-heading" style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Zap size={18} style={{ color: 'var(--accent-cyan)' }} aria-hidden="true" />
                Next Recommended Action
              </h2>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onRefreshNextAction}
                disabled={isRefreshingAction}
              >
                <RefreshCw size={14} aria-hidden="true" />
                {isRefreshingAction ? 'Asking Gemini...' : 'Refresh with Gemini'}
              </button>
            </div>
            <p style={{ fontSize: '0.98rem', color: 'var(--text-primary)', marginBottom: '0.9rem' }}>
              {nextRecommendedAction ||
                'Complete your AI Career Discovery and check off your first roadmap skill or beginner project task.'}
            </p>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => onNavigate('projects')}>
                Continue Building <ArrowRight size={14} aria-hidden="true" />
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('roadmap')}>
                View Roadmap
              </button>
            </div>
          </section>

          {/* Weekly Goals */}
          <section className="card" aria-labelledby="weekly-goals-heading">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
              <h2 id="weekly-goals-heading" style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle2 size={18} style={{ color: 'var(--accent-emerald)' }} aria-hidden="true" />
                Weekly Goals
              </h2>
              <span className="badge badge-blue mono">
                {metrics.weeklyGoalsCompleted}/{metrics.weeklyGoalsTotal} done
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginBottom: '0.95rem' }}>
              {weeklyGoals.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  No weekly goals yet. Add one below or ask the AI Career Agent to generate a 7-day plan.
                </p>
              ) : (
                weeklyGoals.map((goal) => (
                  <div key={goal.id} className="check-row" style={{ alignItems: 'center' }}>
                    <input
                      id={`wg-${goal.id}`}
                      type="checkbox"
                      checked={Boolean(goal.done)}
                      onChange={() => onToggleWeeklyGoal(goal.id)}
                    />
                    <label
                      htmlFor={`wg-${goal.id}`}
                      style={{
                        flex: 1,
                        cursor: 'pointer',
                        fontSize: '0.9rem',
                        textDecoration: goal.done ? 'line-through' : 'none',
                        color: goal.done ? 'var(--text-muted)' : 'var(--text-primary)',
                      }}
                    >
                      {goal.title}
                    </label>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => onDeleteWeeklyGoal(goal.id)}
                      aria-label={`Delete goal: ${goal.title}`}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleAddGoal} style={{ display: 'flex', gap: '0.55rem' }}>
              <label htmlFor={goalInputId} className="visually-hidden">
                Add a weekly goal
              </label>
              <input
                id={goalInputId}
                type="text"
                className="input"
                value={newGoal}
                onChange={(e) => setNewGoal(e.target.value)}
                placeholder="Add a weekly goal..."
              />
              <button type="submit" className="btn btn-secondary">
                <Plus size={16} aria-hidden="true" /> Add
              </button>
            </form>
          </section>
        </div>

        {/* Right Column: Upcoming Opportunities & Active Projects */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <section className="card" aria-labelledby="opps-heading">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem', gap: '0.5rem' }}>
              <h2 id="opps-heading" style={{ fontSize: '1.15rem' }}>
                {savedOpps.length > 0 ? 'Saved Opportunities' : 'Highlighted Opportunities'}
              </h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('opportunities')}>
                Explore All <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
              {displayOpps.map((opp) => (
                <div
                  key={opp.id}
                  style={{
                    padding: '0.8rem 0.9rem',
                    borderRadius: '12px',
                    background: 'rgba(11, 19, 41, 0.72)',
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.35rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span className={`badge ${opp.isVerifiedPortal ? 'badge-verified' : 'badge-sample'}`}>
                      {opp.isVerifiedPortal ? (
                        <ShieldCheck size={12} aria-hidden="true" />
                      ) : (
                        <Info size={12} aria-hidden="true" />
                      )}
                      {opp.verificationLabel}
                    </span>
                    <span className="badge badge-blue" style={{ textTransform: 'capitalize' }}>
                      {opp.category}
                    </span>
                  </div>
                  <strong style={{ fontSize: '0.95rem' }}>{opp.title}</strong>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{opp.timeline}</span>
                  {opp.isVerifiedPortal && opp.url && (
                    <a
                      href={opp.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontSize: '0.83rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.1rem' }}
                    >
                      Official Portal <ExternalLink size={13} aria-hidden="true" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Active Build Snapshot */}
          <section className="card" aria-labelledby="active-builds-heading">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.9rem' }}>
              <h2 id="active-builds-heading" style={{ fontSize: '1.15rem' }}>Project Build Progress</h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('projects')}>
                View All <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
            {projects.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                No projects generated yet. Open Learn &amp; Build to generate Beginner, Intermediate, and Advanced
                projects.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {projects.slice(0, 3).map((proj) => {
                  const done = (proj.tasks || []).filter((t) => t.completed).length;
                  const total = (proj.tasks || []).length;
                  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                  return (
                    <div key={proj.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', fontSize: '0.88rem' }}>
                        <span style={{ fontWeight: 600 }}>{proj.title}</span>
                        <span className="mono" style={{ color: 'var(--text-secondary)' }}>
                          {done}/{total}
                        </span>
                      </div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ inlineSize: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </section>
  );
}
