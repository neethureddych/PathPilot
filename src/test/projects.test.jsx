import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ProjectsView from '../components/ProjectsView';
import { generateProjectsWithAI } from '../services/geminiClient';

const sampleProfile = {
  name: 'Riya Patel',
  careerGoal: 'AI Backend Engineer',
};

const sampleProjects = [
  {
    id: 'proj-b1',
    title: 'CLI Notes Summarizer',
    level: 'beginner',
    summary: 'Summarize markdown notes with structured outputs.',
    techStack: ['Node.js', 'Gemini API'],
    estimatedHours: 6,
    learningOutcomes: ['Prompt design', 'JSON schema validation'],
    tasks: [
      { id: 'b1-t1', title: 'Read local markdown files', completed: true },
      { id: 'b1-t2', title: 'Call serverless summary endpoint', completed: true },
    ],
  },
  {
    id: 'proj-i1',
    title: 'API Rate Limiter & Cache',
    level: 'intermediate',
    summary: 'Add Redis-style caching and rate limiting to AI endpoints.',
    techStack: ['Node.js', 'Express', 'Vitest'],
    estimatedHours: 12,
    learningOutcomes: ['Token bucket rate limiting', 'Cache invalidation'],
    tasks: [
      { id: 'i1-t1', title: 'Implement sliding window limiter', completed: true },
      { id: 'i1-t2', title: 'Write unit tests for burst traffic', completed: false },
    ],
  },
  {
    id: 'proj-a1',
    title: 'Multi-Agent Code Reviewer',
    level: 'advanced',
    summary: 'Run security and architecture checks over git diffs.',
    techStack: ['React', 'Node.js', 'AST'],
    estimatedHours: 20,
    learningOutcomes: ['Agent orchestration', 'Diff chunking'],
    tasks: [
      { id: 'a1-t1', title: 'Parse unified git diffs', completed: false },
    ],
  },
];

const sampleMetrics = {
  projectsCompleted: 1,
  projectsTotal: 3,
  projectTasksCompleted: 3,
  projectTasksTotal: 5,
};

describe('Project recommendation rendering and interactions', () => {
  it('calls /api/gemini with generate_projects and normalizes levels and tasks', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        ok: true,
        model: 'gemini-3.5-flash-lite',
        data: {
          projects: [
            {
              title: 'Starter App',
              level: 'BEGINNER',
              summary: 'Build a starter app',
              techStack: ['React'],
              estimatedHours: 5,
              learningOutcomes: ['Hooks'],
              tasks: [{ title: 'Setup Vite' }],
            },
            {
              title: 'Fallback Level App',
              level: 'unknown-tier',
              summary: 'Second project uses index fallback',
              techStack: ['Node.js'],
              estimatedHours: 8,
              learningOutcomes: ['APIs'],
              tasks: [{ title: 'Create route' }],
            },
          ],
        },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const res = await generateProjectsWithAI(sampleProfile, { title: 'AI Backend Engineer' });
    expect(res.model).toBe('gemini-3.5-flash-lite');
    expect(res.projects[0]).toMatchObject({
      id: 'proj-1',
      level: 'beginner',
      tasks: [{ id: 'proj-1-t-1', title: 'Setup Vite', completed: false }],
    });
    expect(res.projects[1].level).toBe('beginner');
  });

  it('renders empty state and triggers project generation', async () => {
    const user = userEvent.setup();
    const onGenerateProjects = vi.fn();

    render(
      <ProjectsView
        profile={sampleProfile}
        projects={[]}
        metrics={{ projectsCompleted: 0, projectsTotal: 0, projectTasksCompleted: 0, projectTasksTotal: 0 }}
        isLoading={false}
        error={null}
        onToggleProjectTask={vi.fn()}
        onGenerateProjects={onGenerateProjects}
        onLoadDemo={vi.fn()}
      />
    );

    expect(screen.getByText('No Projects in This View Yet')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Generate Projects Now/i }));
    expect(onGenerateProjects).toHaveBeenCalledTimes(1);
  });

  it('renders loading and error states', async () => {
    const user = userEvent.setup();
    const onGenerateProjects = vi.fn();

    const { rerender } = render(
      <ProjectsView
        profile={sampleProfile}
        projects={[]}
        metrics={{ projectsCompleted: 0, projectsTotal: 0, projectTasksCompleted: 0, projectTasksTotal: 0 }}
        isLoading={true}
        error={null}
        onToggleProjectTask={vi.fn()}
        onGenerateProjects={onGenerateProjects}
        onLoadDemo={vi.fn()}
      />
    );

    expect(screen.getByText('Designing Beginner, Intermediate & Advanced projects with Gemini...')).toBeInTheDocument();

    rerender(
      <ProjectsView
        profile={sampleProfile}
        projects={[]}
        metrics={{ projectsCompleted: 0, projectsTotal: 0, projectTasksCompleted: 0, projectTasksTotal: 0 }}
        isLoading={false}
        error={{ code: 'GEMINI_REQUEST_FAILED', message: 'Model temporarily unavailable.' }}
        onToggleProjectTask={vi.fn()}
        onGenerateProjects={onGenerateProjects}
        onLoadDemo={vi.fn()}
      />
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Model temporarily unavailable.');
    await user.click(screen.getByRole('button', { name: /Retry/i }));
    expect(onGenerateProjects).toHaveBeenCalledTimes(1);
  });

  it('renders project cards, filters by difficulty, toggles tasks, and opens learning outcomes dialog', async () => {
    const user = userEvent.setup();
    const onToggleProjectTask = vi.fn();

    render(
      <ProjectsView
        profile={sampleProfile}
        projects={sampleProjects}
        metrics={sampleMetrics}
        isLoading={false}
        error={null}
        onToggleProjectTask={onToggleProjectTask}
        onGenerateProjects={vi.fn()}
        onLoadDemo={vi.fn()}
      />
    );

    expect(screen.getByText('CLI Notes Summarizer')).toBeInTheDocument();
    expect(screen.getByText('API Rate Limiter & Cache')).toBeInTheDocument();
    expect(screen.getByText('Multi-Agent Code Reviewer')).toBeInTheDocument();
    expect(screen.getByText('Completed')).toBeInTheDocument();
    expect(screen.getByText('2/2 (100%)')).toBeInTheDocument();
    expect(screen.getByText('1/2 (50%)')).toBeInTheDocument();

    // Filter to Intermediate
    await user.click(screen.getByRole('button', { name: /Intermediate \(1\)/i }));
    expect(screen.getByText('API Rate Limiter & Cache')).toBeInTheDocument();
    expect(screen.queryByText('CLI Notes Summarizer')).not.toBeInTheDocument();
    expect(screen.queryByText('Multi-Agent Code Reviewer')).not.toBeInTheDocument();

    // Toggle task checkbox
    await user.click(screen.getByLabelText('Write unit tests for burst traffic'));
    expect(onToggleProjectTask).toHaveBeenCalledWith('proj-i1', 'i1-t2');

    // Open Learning Outcomes modal dialog
    await user.click(screen.getByRole('button', { name: 'Outcomes' }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('open');
    expect(within(dialog).getByText('Token bucket rate limiting')).toBeInTheDocument();
    expect(within(dialog).getByText('Cache invalidation')).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /Back to Projects/i }));
    expect(dialog).not.toHaveAttribute('open');
  });
});
