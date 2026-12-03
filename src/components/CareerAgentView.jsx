import React, { useEffect, useId, useRef, useState } from 'react';
import {
  Bot,
  CalendarCheck,
  Check,
  Compass,
  LoaderCircle,
  Send,
  Sparkles,
  Target,
  Trash2,
  Zap,
} from 'lucide-react';
import { ErrorBanner } from './LoadingState';
import RichText from './RichText';
import { formatWeeklyGoalTitle } from '../utils/storage';

const QUICK_PROMPTS = [
  {
    id: 'missing_skills',
    label: 'Identify Missing Skills',
    prompt:
      'Analyze my current profile, completed roadmap skills, and target career path. What are my highest-priority missing skills right now and why?',
  },
  {
    id: 'next_action',
    label: 'Suggest Next Best Action',
    prompt:
      'Based on my exact current progress, what is the single highest-leverage next action I should complete in the next 48 hours?',
  },
  {
    id: 'weekly_plan',
    label: 'Generate Weekly Action Plan',
    prompt:
      'Build a realistic 7-day weekly action plan tailored to my daily study hours, active project tasks, and remaining skill gaps.',
  },
  {
    id: 'stay_on_track',
    label: 'Help Me Stay on Track',
    prompt:
      'Review my overall progress across skills, projects, and weekly goals, and give me practical advice to stay consistent this week.',
  },
];

export default function CareerAgentView({
  profile,
  selectedCareer,
  metrics,
  weeklyGoals = [],
  nextRecommendedAction = '',
  messages,
  isLoading,
  error,
  onSendMessage,
  onClearChat,
  onApplyWeeklyPlan,
  onSetNextAction,
  onLoadDemo,
}) {
  const [input, setInput] = useState('');
  const scrollRef = useRef(null);
  const inputId = useId();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInput('');
    onSendMessage(trimmed, 'chat');
  };

  const handleQuickPrompt = (qp) => {
    if (isLoading) return;
    onSendMessage(qp.prompt, qp.id);
  };

  return (
    <section className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <header
        className="card card-hero"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ maxInlineSize: '740px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap', marginBottom: '0.55rem' }}>
            <span className="badge badge-purple">
              <Bot size={14} aria-hidden="true" />
              Gemini AI Career Agent
            </span>
            <span className="badge badge-blue">
              Target: {selectedCareer?.title || profile.careerGoal || 'Undecided'}
            </span>
            <span className="badge badge-verified mono">
              {metrics.overallProgress}% OS Progress &middot; {profile.studyHoursPerDay}h/day
            </span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.45rem, 2.6vw, 2rem)', marginBottom: '0.4rem' }}>
            Personal Career Mentor &amp; Strategist
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
            Context-aware assistant synced with your saved profile, {metrics.skillsCompleted}/{metrics.skillsTotal} skills,{' '}
            {metrics.projectsCompleted}/{metrics.projectsTotal} projects, and weekly goals.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onClearChat}
          disabled={messages.length === 0 || isLoading}
        >
          <Trash2 size={15} aria-hidden="true" /> Reset Chat
        </button>
      </header>

      <ErrorBanner error={error} onLoadDemo={onLoadDemo} />

      {/* Quick Actions */}
      <div className="chip-row" role="group" aria-label="Career Agent quick actions">
        {QUICK_PROMPTS.map((qp) => (
          <button
            key={qp.id}
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={isLoading}
            onClick={() => handleQuickPrompt(qp)}
          >
            <Sparkles size={14} style={{ color: 'var(--accent-purple)' }} aria-hidden="true" />
            {qp.label}
          </button>
        ))}
      </div>

      {/* Chat Workspace */}
      <div className="card chat-shell">
        <div ref={scrollRef} className="chat-messages" aria-live="polite">
          {messages.length === 0 && (
            <div style={{ margin: 'auto', textAlign: 'center', maxInlineSize: '500px', padding: '1.5rem' }}>
              <div className="brand-mark" style={{ marginInline: 'auto', marginBottom: '0.85rem' }} aria-hidden="true">
                <Bot size={20} />
              </div>
              <h2 style={{ fontSize: '1.15rem', marginBottom: '0.4rem' }}>Ask PathPilot Anything</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Use one of the quick actions above or ask about skill gaps, project architecture, hackathon strategy,
                or weekly scheduling.
              </p>
            </div>
          )}

          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            const isActionPinned = Boolean(
              msg.nextBestAction && nextRecommendedAction === msg.nextBestAction
            );
            const expectedPlanTitles = (msg.weeklyActionPlan || [])
              .filter((item) => item && String(item.focus || '').trim())
              .map(formatWeeklyGoalTitle);
            const isPlanSynced =
              expectedPlanTitles.length > 0 &&
              weeklyGoals.length === expectedPlanTitles.length &&
              expectedPlanTitles.every((title, idx) => weeklyGoals[idx]?.title === title);

            return (
              <div
                key={msg.id}
                className={`chat-bubble ${isUser ? 'chat-bubble-user' : 'chat-bubble-ai'}`}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    marginBottom: '0.4rem',
                    fontSize: '0.76rem',
                    opacity: 0.85,
                  }}
                >
                  <span style={{ fontWeight: 700 }}>{isUser ? profile.name || 'You' : 'PathPilot Agent'}</span>
                  {!isUser && (
                    <span className="badge badge-verified" style={{ padding: '0.1rem 0.5rem' }}>
                      Gemini AI
                    </span>
                  )}
                </div>

                <RichText text={msg.content} />

                {/* Structured Mentorship Attachments */}
                {!isUser && (msg.missingSkills?.length > 0 || msg.nextBestAction || msg.weeklyActionPlan?.length > 0) && (
                  <div
                    style={{
                      marginTop: '0.9rem',
                      paddingTop: '0.85rem',
                      borderTop: '1px solid var(--border-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.75rem',
                    }}
                  >
                    {msg.missingSkills?.length > 0 && (
                      <div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.35rem', fontWeight: 600 }}>
                          Priority Skill Gaps
                        </div>
                        <div className="chip-row">
                          {msg.missingSkills.map((sk) => (
                            <span key={sk} className="badge badge-purple">
                              {sk}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {msg.nextBestAction && (
                      <div
                        style={{
                          padding: '0.7rem 0.85rem',
                          borderRadius: '10px',
                          background: 'rgba(59, 130, 246, 0.12)',
                          border: '1px solid rgba(59, 130, 246, 0.35)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '0.75rem',
                          flexWrap: 'wrap',
                        }}
                      >
                        <div style={{ fontSize: '0.86rem' }}>
                          <strong style={{ color: '#93c5fd', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                            <Zap size={14} aria-hidden="true" /> Next Best Action:
                          </strong>{' '}
                          {msg.nextBestAction}
                        </div>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => onSetNextAction(msg.nextBestAction)}
                        >
                          {isActionPinned ? (
                            <>
                              <Check size={14} aria-hidden="true" /> Pinned
                            </>
                          ) : (
                            <>
                              <Target size={14} aria-hidden="true" /> Pin to Dashboard
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {msg.weeklyActionPlan?.length > 0 && (
                      <div
                        style={{
                          padding: '0.75rem 0.85rem',
                          borderRadius: '10px',
                          background: 'rgba(139, 92, 246, 0.1)',
                          border: '1px solid rgba(139, 92, 246, 0.35)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.55rem',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: '0.86rem', color: '#ddd6fe', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                            <CalendarCheck size={15} aria-hidden="true" /> Generated Weekly Action Plan
                          </strong>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => onApplyWeeklyPlan(msg.weeklyActionPlan)}
                          >
                            {isPlanSynced ? (
                              <>
                                <Check size={14} aria-hidden="true" /> Synced to Dashboard
                              </>
                            ) : (
                              <>
                                <Compass size={14} aria-hidden="true" /> Sync to Dashboard Goals
                              </>
                            )}
                          </button>
                        </div>
                        <ul style={{ margin: 0, paddingInlineStart: '1.1rem', fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          {msg.weeklyActionPlan.map((step, i) => (
                            <li key={i}>
                              <strong>{step.day}</strong> ({step.durationHours}h): {step.focus}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {isLoading && (
            <div className="chat-bubble chat-bubble-ai" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <LoaderCircle size={18} style={{ animation: 'spin 1s linear infinite', color: 'var(--accent-purple)' }} aria-hidden="true" />
              <span style={{ color: 'var(--text-secondary)' }}>Gemini is analyzing your roadmap and crafting advice...</span>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="chat-compose">
          <div style={{ flex: 1 }}>
            <label htmlFor={inputId} className="visually-hidden">
              Ask PathPilot AI Career Agent
            </label>
            <textarea
              id={inputId}
              className="textarea"
              rows={2}
              style={{ minBlockSize: '52px', maxBlockSize: '140px' }}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              placeholder="Ask about missing skills, interview prep, weekly schedule, or next project..."
              disabled={isLoading}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={isLoading || !input.trim()}>
            <Send size={16} aria-hidden="true" />
            Send
          </button>
        </form>
      </div>
    </section>
  );
}
