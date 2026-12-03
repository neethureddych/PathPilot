import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import CareerAgentView from '../components/CareerAgentView';
import { formatWeeklyGoalTitle } from '../utils/storage';

const sampleProfile = {
  name: 'Riya Patel',
  educationLevel: 'Undergraduate (B.Tech / B.E.)',
  branch: 'Computer Science',
  currentYear: '3rd Year',
  interests: ['AI Systems'],
  skills: ['Python', 'React'],
  careerGoal: 'AI Backend Engineer',
  studyHoursPerDay: 2,
};

const sampleMetrics = {
  overallProgress: 38,
  skillsCompleted: 1,
  skillsTotal: 2,
  projectsCompleted: 0,
  projectsTotal: 1,
  projectTasksCompleted: 1,
  projectTasksTotal: 2,
  roadmapItemsCompleted: 2,
  roadmapItemsTotal: 5,
  weeklyGoalsCompleted: 0,
  weeklyGoalsTotal: 1,
};

describe('Career Agent error handling and live synchronization', () => {
  it('renders empty, loading, and API error states cleanly in CareerAgentView', () => {
    const { rerender } = render(
      <CareerAgentView
        profile={sampleProfile}
        selectedCareer={{ title: 'AI Backend Engineer' }}
        metrics={sampleMetrics}
        weeklyGoals={[]}
        nextRecommendedAction=""
        messages={[]}
        isLoading={false}
        error={null}
        onSendMessage={vi.fn()}
        onClearChat={vi.fn()}
        onApplyWeeklyPlan={vi.fn()}
        onSetNextAction={vi.fn()}
        onLoadDemo={vi.fn()}
      />
    );

    expect(screen.getByText('Ask PathPilot Anything')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Send/i })).toBeDisabled();

    // Loading state disables controls and shows progress indicator
    rerender(
      <CareerAgentView
        profile={sampleProfile}
        selectedCareer={{ title: 'AI Backend Engineer' }}
        metrics={sampleMetrics}
        weeklyGoals={[]}
        nextRecommendedAction=""
        messages={[{ id: 'u-1', role: 'user', content: 'What should I focus on?' }]}
        isLoading={true}
        error={null}
        onSendMessage={vi.fn()}
        onClearChat={vi.fn()}
        onApplyWeeklyPlan={vi.fn()}
        onSetNextAction={vi.fn()}
        onLoadDemo={vi.fn()}
      />
    );

    expect(screen.getByText('Gemini is analyzing your roadmap and crafting advice...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Identify Missing Skills/i })).toBeDisabled();

    // Missing API key error state
    rerender(
      <CareerAgentView
        profile={sampleProfile}
        selectedCareer={{ title: 'AI Backend Engineer' }}
        metrics={sampleMetrics}
        weeklyGoals={[]}
        nextRecommendedAction=""
        messages={[{ id: 'u-1', role: 'user', content: 'What should I focus on?' }]}
        isLoading={false}
        error={{
          code: 'GEMINI_API_KEY_MISSING',
          message: 'GEMINI_API_KEY is not configured on the server.',
        }}
        onSendMessage={vi.fn()}
        onClearChat={vi.fn()}
        onApplyWeeklyPlan={vi.fn()}
        onSetNextAction={vi.fn()}
        onLoadDemo={vi.fn()}
      />
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Gemini API Key Not Configured on Server');
    expect(screen.getByRole('alert')).toHaveTextContent('GEMINI_API_KEY is not configured on the server.');
    expect(screen.getByText('What should I focus on?')).toBeInTheDocument();

    // Generic Gemini request error state
    rerender(
      <CareerAgentView
        profile={sampleProfile}
        selectedCareer={{ title: 'AI Backend Engineer' }}
        metrics={sampleMetrics}
        weeklyGoals={[]}
        nextRecommendedAction=""
        messages={[{ id: 'u-1', role: 'user', content: 'What should I focus on?' }]}
        isLoading={false}
        error={{
          code: 'GEMINI_REQUEST_FAILED',
          message: 'Model capacity exceeded (503).',
        }}
        onSendMessage={vi.fn()}
        onClearChat={vi.fn()}
        onApplyWeeklyPlan={vi.fn()}
        onSetNextAction={vi.fn()}
        onLoadDemo={vi.fn()}
      />
    );

    expect(screen.getByRole('alert')).toHaveTextContent('AI Generation Issue');
    expect(screen.getByRole('alert')).toHaveTextContent('Model capacity exceeded (503).');
  });

  it('triggers all four quick actions, custom chat, Pin to Dashboard, and Sync to Dashboard Goals', async () => {
    const user = userEvent.setup();
    const onSendMessage = vi.fn();
    const onSetNextAction = vi.fn();
    const onApplyWeeklyPlan = vi.fn();

    const plan = [
      { day: 'Mon', durationHours: 2, focus: 'Review PostgreSQL indexes' },
      { day: 'Tue', durationHours: 2, focus: 'Add streaming endpoint' },
    ];
    const nextAction = 'Complete streaming endpoint task in Doc Q&A Service.';

    const { rerender } = render(
      <CareerAgentView
        profile={sampleProfile}
        selectedCareer={{ title: 'AI Backend Engineer' }}
        metrics={sampleMetrics}
        weeklyGoals={[]}
        nextRecommendedAction=""
        messages={[
          {
            id: 'a-1',
            role: 'assistant',
            source: 'gemini',
            content: 'You are at **38%** progress.',
            missingSkills: ['PostgreSQL Indexing'],
            nextBestAction: nextAction,
            weeklyActionPlan: plan,
          },
        ]}
        isLoading={false}
        error={null}
        onSendMessage={onSendMessage}
        onClearChat={vi.fn()}
        onApplyWeeklyPlan={onApplyWeeklyPlan}
        onSetNextAction={onSetNextAction}
        onLoadDemo={vi.fn()}
      />
    );

    expect(screen.getByText('Gemini AI')).toBeInTheDocument();
    expect(screen.queryByText('Demo Seed')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Identify Missing Skills/i }));
    await user.click(screen.getByRole('button', { name: /Suggest Next Best Action/i }));
    await user.click(screen.getByRole('button', { name: /Generate Weekly Action Plan/i }));
    await user.click(screen.getByRole('button', { name: /Help Me Stay on Track/i }));

    expect(onSendMessage.mock.calls.map((c) => c[1])).toEqual([
      'missing_skills',
      'next_action',
      'weekly_plan',
      'stay_on_track',
    ]);

    await user.type(screen.getByLabelText('Ask PathPilot AI Career Agent'), 'How should I prep?{enter}');
    expect(onSendMessage).toHaveBeenLastCalledWith('How should I prep?', 'chat');

    await user.click(screen.getByRole('button', { name: /Pin to Dashboard/i }));
    expect(onSetNextAction).toHaveBeenCalledWith(nextAction);

    await user.click(screen.getByRole('button', { name: /Sync to Dashboard Goals/i }));
    expect(onApplyWeeklyPlan).toHaveBeenCalledWith(plan);

    // Persisted props reflect Pinned and Synced states across re-renders
    rerender(
      <CareerAgentView
        profile={sampleProfile}
        selectedCareer={{ title: 'AI Backend Engineer' }}
        metrics={sampleMetrics}
        weeklyGoals={plan.map((item, idx) => ({
          id: `wg-${idx}`,
          title: formatWeeklyGoalTitle(item),
          done: true,
        }))}
        nextRecommendedAction={nextAction}
        messages={[
          {
            id: 'a-1',
            role: 'assistant',
            source: 'gemini',
            content: 'You are at **38%** progress.',
            missingSkills: ['PostgreSQL Indexing'],
            nextBestAction: nextAction,
            weeklyActionPlan: plan,
          },
        ]}
        isLoading={false}
        error={null}
        onSendMessage={onSendMessage}
        onClearChat={vi.fn()}
        onApplyWeeklyPlan={onApplyWeeklyPlan}
        onSetNextAction={onSetNextAction}
        onLoadDemo={vi.fn()}
      />
    );

    expect(screen.getByRole('button', { name: /Pinned/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Synced to Dashboard/i })).toBeInTheDocument();
  });

  it('handles /api/gemini errors and recovery end-to-end in App with mocked fetch', async () => {
    const user = userEvent.setup();
    let agentAttempt = 0;

    const fetchMock = vi.fn(async (url, options = {}) => {
      if (url === '/api/gemini' && (!options.method || options.method === 'GET')) {
        return {
          ok: true,
          json: async () => ({ ok: true, configured: true, model: 'gemini-3.5-flash-lite' }),
        };
      }

      const body = JSON.parse(options.body || '{}');
      if (body.action === 'discover_careers') {
        return {
          ok: true,
          json: async () => ({
            ok: true,
            model: 'gemini-3.5-flash-lite',
            data: {
              analysisSummary: 'Great fit for AI Backend Engineer.',
              careerPaths: [
                {
                  id: 'ai-backend',
                  title: 'AI Backend Engineer',
                  matchScore: 91,
                  tagline: 'Build resilient AI services.',
                  explanation: 'Matches Python skills.',
                  coreSkillsNeeded: ['FastAPI'],
                  skillGaps: ['PostgreSQL'],
                  growthOutlook: 'Strong',
                  timeToReadinessWeeks: 8,
                  firstStep: 'Design FastAPI schema.',
                },
              ],
            },
          }),
        };
      }

      if (body.action === 'career_agent') {
        agentAttempt += 1;
        if (agentAttempt === 1) {
          return {
            ok: false,
            status: 500,
            json: async () => ({
              error: 'GEMINI_REQUEST_FAILED',
              message: 'Temporary Gemini API outage.',
            }),
          };
        }
        return {
          ok: true,
          json: async () => ({
            ok: true,
            model: 'gemini-3.5-flash-lite',
            data: {
              reply: 'Here is your personalized recovery plan.',
              missingSkills: ['PostgreSQL'],
              nextBestAction: 'Write PostgreSQL migration script.',
              weeklyActionPlan: [
                { day: 'Mon', durationHours: 2, focus: 'Write PostgreSQL migration script' },
              ],
            },
          }),
        };
      }

      return { ok: false, status: 400, json: async () => ({ message: 'Unexpected call' }) };
    });

    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    // Wait for status check badge
    expect(await screen.findByText('Gemini Ready (gemini-3.5-flash-lite)')).toBeInTheDocument();

    // Complete onboarding
    await user.type(screen.getByLabelText(/Full Name/i), 'Riya Patel');
    await user.type(screen.getByLabelText(/Branch \/ Stream/i), 'Computer Science');
    await user.click(screen.getByRole('button', { name: 'Machine Learning Engineer' }));
    await user.click(screen.getByRole('button', { name: /Launch AI Career Discovery/i }));

    expect(await screen.findByText('Great fit for AI Backend Engineer.')).toBeInTheDocument();

    // Navigate to AI Career Agent
    await user.click(screen.getByRole('button', { name: /AI Career Agent/i }));

    // First quick action triggers mocked 500 error
    await user.click(screen.getByRole('button', { name: /Identify Missing Skills/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Temporary Gemini API outage.');

    // Second quick action succeeds and pins/syncs to Dashboard + LocalStorage
    await user.click(screen.getByRole('button', { name: /Suggest Next Best Action/i }));
    expect(await screen.findByText('Here is your personalized recovery plan.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Pin to Dashboard/i }));
    await user.click(screen.getByRole('button', { name: /Sync to Dashboard Goals/i }));

    await waitFor(() => {
      const saved = JSON.parse(window.localStorage.getItem('pathpilot_career_os_v1'));
      expect(saved.nextRecommendedAction).toBe('Write PostgreSQL migration script.');
      expect(saved.weeklyGoals[0].title).toBe('Mon (2h): Write PostgreSQL migration script');
    });
  });
});
