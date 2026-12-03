import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import RoadmapView from '../components/RoadmapView';
import { generateRoadmapWithAI } from '../services/geminiClient';

const sampleProfile = {
  name: 'Riya Patel',
  careerGoal: 'AI Backend Engineer',
  studyHoursPerDay: 3,
};

const sampleRoadmap = {
  source: 'gemini',
  model: 'gemini-3.5-flash-lite',
  careerTitle: 'AI Backend Engineer',
  overview: 'A focused 8-week plan tailored to 3 hours/day.',
  estimatedWeeks: 8,
  skillsToLearn: [
    {
      id: 'skill-fastapi',
      name: 'FastAPI & Async Python',
      category: 'Backend',
      priority: 'High',
      whyItMatters: 'Core framework for low-latency AI services.',
      completed: true,
    },
    {
      id: 'skill-postgres',
      name: 'PostgreSQL Indexing',
      category: 'Database',
      priority: 'High',
      whyItMatters: 'Essential for vector and metadata queries.',
      completed: false,
    },
  ],
  learningResources: [
    {
      id: 'res-gemini',
      title: 'Gemini API Docs',
      provider: 'Google AI',
      type: 'Documentation',
      topic: 'Structured JSON outputs',
      searchUrl: 'https://ai.google.dev/gemini-api/docs',
    },
  ],
  certifications: [
    {
      id: 'cert-gcp',
      name: 'Associate Cloud Engineer',
      provider: 'Google Cloud',
      level: 'Associate',
      focus: 'Cloud deployment fundamentals',
    },
  ],
  weeklyMilestones: [
    {
      id: 'week-1',
      weekRange: 'Weeks 1-2',
      title: 'REST API Foundations',
      hoursPerWeek: 21,
      goals: ['Build typed FastAPI routes', 'Add unit tests'],
      deliverables: 'Deployed API service',
      completed: false,
    },
  ],
  practicalAssignments: [
    {
      id: 'assign-1',
      title: 'Schema Validator Middleware',
      skillFocus: 'API Safety',
      estimatedHours: 6,
      description: 'Validate incoming JSON payloads.',
      completed: false,
    },
  ],
  careerMilestones: [
    {
      id: 'cm-1',
      title: 'Ship 2 Production APIs',
      stage: 'Portfolio',
      criteria: 'Public GitHub repos with docs and tests',
      completed: false,
    },
  ],
};

const sampleMetrics = {
  skillsCompleted: 1,
  skillsTotal: 2,
  roadmapItemsCompleted: 1,
  roadmapItemsTotal: 5,
};

describe('Roadmap generation and display', () => {
  it('calls /api/gemini with generate_roadmap and initializes completion flags & fallback ids', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        ok: true,
        model: 'gemini-3.5-flash-lite',
        data: {
          overview: 'Structured 8-week roadmap',
          estimatedWeeks: 8,
          skillsToLearn: [{ name: 'SQL', category: 'Data', priority: 'High', whyItMatters: 'Data querying' }],
          learningResources: [{ title: 'MDN', provider: 'Mozilla', type: 'Docs', topic: 'Web', searchUrl: 'https://developer.mozilla.org/' }],
          certifications: [{ name: 'Cloud Cert', provider: 'Cloud', level: 'Foundational', focus: 'Basics' }],
          weeklyMilestones: [{ weekRange: 'Week 1', title: 'Setup', hoursPerWeek: 10, goals: ['Init'], deliverables: 'Repo' }],
          practicalAssignments: [{ title: 'Lab 1', skillFocus: 'SQL', estimatedHours: 3, description: 'Write queries' }],
          careerMilestones: [{ title: 'Ready', stage: 'Apply', criteria: '2 projects' }],
        },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const roadmap = await generateRoadmapWithAI(sampleProfile, { title: 'AI Backend Engineer' });
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.action).toBe('generate_roadmap');
    expect(roadmap.source).toBe('gemini');
    expect(roadmap.model).toBe('gemini-3.5-flash-lite');
    expect(roadmap.careerTitle).toBe('AI Backend Engineer');
    expect(roadmap.skillsToLearn[0]).toMatchObject({ id: 'skill-1', completed: false });
    expect(roadmap.weeklyMilestones[0]).toMatchObject({ id: 'week-1', completed: false });
    expect(roadmap.practicalAssignments[0]).toMatchObject({ id: 'assign-1', completed: false });
    expect(roadmap.careerMilestones[0]).toMatchObject({ id: 'cm-1', completed: false });
  });

  it('renders empty state and handles navigation or generation actions', async () => {
    const user = userEvent.setup();
    const onRegenerate = vi.fn();
    const onNavigate = vi.fn();

    render(
      <RoadmapView
        profile={sampleProfile}
        roadmap={null}
        metrics={{ skillsCompleted: 0, skillsTotal: 0, roadmapItemsCompleted: 0, roadmapItemsTotal: 0 }}
        isLoading={false}
        error={null}
        onRegenerate={onRegenerate}
        onToggleRoadmapItem={vi.fn()}
        onNavigate={onNavigate}
        onLoadDemo={vi.fn()}
      />
    );

    expect(screen.getByText('No Roadmap Generated Yet')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Generate Roadmap$/i }));
    expect(onRegenerate).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /Go to Career Discovery/i }));
    expect(onNavigate).toHaveBeenCalledWith('discovery');
  });

  it('renders loading and error states cleanly', async () => {
    const user = userEvent.setup();
    const onRegenerate = vi.fn();

    const { rerender } = render(
      <RoadmapView
        profile={sampleProfile}
        roadmap={null}
        metrics={{ skillsCompleted: 0, skillsTotal: 0, roadmapItemsCompleted: 0, roadmapItemsTotal: 0 }}
        isLoading={true}
        error={null}
        onRegenerate={onRegenerate}
        onToggleRoadmapItem={vi.fn()}
        onNavigate={vi.fn()}
        onLoadDemo={vi.fn()}
      />
    );

    expect(screen.getByText('Building your personalized roadmap with Gemini AI...')).toBeInTheDocument();

    rerender(
      <RoadmapView
        profile={sampleProfile}
        roadmap={null}
        metrics={{ skillsCompleted: 0, skillsTotal: 0, roadmapItemsCompleted: 0, roadmapItemsTotal: 0 }}
        isLoading={false}
        error={{ code: 'GEMINI_REQUEST_FAILED', message: 'Failed to parse roadmap JSON.' }}
        onRegenerate={onRegenerate}
        onToggleRoadmapItem={vi.fn()}
        onNavigate={vi.fn()}
        onLoadDemo={vi.fn()}
      />
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Failed to parse roadmap JSON.');
    await user.click(screen.getByRole('button', { name: /Retry/i }));
    expect(onRegenerate).toHaveBeenCalledTimes(1);
  });

  it('displays generated roadmap sections and toggles checklist items', async () => {
    const user = userEvent.setup();
    const onToggleRoadmapItem = vi.fn();

    render(
      <RoadmapView
        profile={sampleProfile}
        roadmap={sampleRoadmap}
        metrics={sampleMetrics}
        isLoading={false}
        error={null}
        onRegenerate={vi.fn()}
        onToggleRoadmapItem={onToggleRoadmapItem}
        onNavigate={vi.fn()}
        onLoadDemo={vi.fn()}
      />
    );

    expect(screen.getByText('Generated by Gemini (gemini-3.5-flash-lite)')).toBeInTheDocument();
    expect(screen.getByText('20% (1/5)')).toBeInTheDocument();
    expect(screen.getByText('FastAPI & Async Python')).toBeInTheDocument();
    expect(screen.getByText('PostgreSQL Indexing')).toBeInTheDocument();
    expect(screen.getByText('REST API Foundations')).toBeInTheDocument();
    expect(screen.getByText('Schema Validator Middleware')).toBeInTheDocument();
    expect(screen.getByText('Ship 2 Production APIs')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Open Gemini API Docs/i })).toHaveAttribute(
      'href',
      'https://ai.google.dev/gemini-api/docs'
    );
    expect(screen.getByText('Associate Cloud Engineer')).toBeInTheDocument();

    // Toggle an uncompleted skill and an assignment
    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[1]).not.toBeChecked();

    await user.click(checkboxes[1]);
    expect(onToggleRoadmapItem).toHaveBeenCalledWith('skillsToLearn', 'skill-postgres');

    await user.click(checkboxes[4]);
    expect(onToggleRoadmapItem).toHaveBeenCalledWith('practicalAssignments', 'assign-1');
  });
});
