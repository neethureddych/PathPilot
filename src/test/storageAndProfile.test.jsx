import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import OnboardingView from '../components/OnboardingView';
import { createDemoState, createEmptyState } from '../data/demoJourney';
import {
  STORAGE_KEY,
  clearState,
  computeProgressMetrics,
  formatWeeklyGoalTitle,
  loadState,
  saveState,
} from '../utils/storage';

describe('LocalStorage persistence and student profile data', () => {
  it('returns a fresh empty state when localStorage is empty or contains invalid JSON', () => {
    expect(loadState()).toEqual(createEmptyState());

    window.localStorage.setItem(STORAGE_KEY, '{corrupted-json');
    expect(loadState()).toEqual(createEmptyState());

    window.localStorage.setItem(STORAGE_KEY, 'null');
    expect(loadState()).toEqual(createEmptyState());
  });

  it('saves and restores student profile, roadmap, projects, and weekly goals', () => {
    const customState = {
      ...createEmptyState(),
      onboarded: true,
      profile: {
        name: 'Priya Nair',
        educationLevel: 'Undergraduate (B.Tech / B.E.)',
        branch: 'Computer Science',
        currentYear: '3rd Year',
        interests: ['AI Systems', 'Full-Stack Web'],
        skills: ['Python', 'React', 'SQL'],
        careerGoal: 'Full-Stack AI Engineer',
        studyHoursPerDay: 3.5,
        updatedAt: '2026-12-01T10:00:00.000Z',
      },
      weeklyGoals: [
        {
          id: 'wg-1',
          title: formatWeeklyGoalTitle({ day: 'Mon', durationHours: 3.5, focus: 'Build API routes' }),
          done: true,
        },
      ],
      nextRecommendedAction: 'Ship the API proxy endpoint.',
    };

    expect(saveState(customState)).toBe(true);
    const loaded = loadState();
    expect(loaded.onboarded).toBe(true);
    expect(loaded.profile).toEqual(customState.profile);
    expect(loaded.weeklyGoals).toEqual(customState.weeklyGoals);
    expect(loaded.nextRecommendedAction).toBe('Ship the API proxy endpoint.');
  });

  it('strips legacy Demo Seed agent messages while keeping real Gemini messages on load', () => {
    const stateWithLegacyDemo = {
      ...createDemoState(),
      agentMessages: [
        { id: 'msg-welcome', role: 'assistant', source: 'demo', content: 'Hardcoded demo seed' },
        { id: 'u-1', role: 'user', content: 'What should I study next?' },
        { id: 'a-1', role: 'assistant', source: 'gemini', content: 'Focus on PostgreSQL indexing.' },
      ],
    };

    saveState(stateWithLegacyDemo);
    const loaded = loadState();

    expect(loaded.agentMessages).toHaveLength(2);
    expect(loaded.agentMessages.some((m) => m.source === 'demo' || m.id === 'msg-welcome')).toBe(false);
    expect(loaded.agentMessages[1].source).toBe('gemini');
    expect(createDemoState().agentMessages).toEqual([]);
  });

  it('clears saved localStorage state and resets to empty defaults', () => {
    saveState(createDemoState());
    expect(window.localStorage.getItem(STORAGE_KEY)).not.toBeNull();

    const cleared = clearState();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(cleared).toEqual(createEmptyState());
  });

  it('computes accurate progress metrics for empty and populated Career OS states', () => {
    const emptyMetrics = computeProgressMetrics(createEmptyState());
    expect(emptyMetrics).toEqual({
      overallProgress: 0,
      skillsCompleted: 0,
      skillsTotal: 0,
      projectsCompleted: 0,
      projectsTotal: 0,
      projectTasksCompleted: 0,
      projectTasksTotal: 0,
      roadmapItemsCompleted: 0,
      roadmapItemsTotal: 0,
      weeklyGoalsCompleted: 0,
      weeklyGoalsTotal: 0,
    });

    const populated = {
      roadmap: {
        skillsToLearn: [{ id: 's1', completed: true }, { id: 's2', completed: false }],
        weeklyMilestones: [{ id: 'w1', completed: true }],
        practicalAssignments: [{ id: 'a1', completed: false }],
        careerMilestones: [{ id: 'c1', completed: false }],
      },
      projects: [
        {
          id: 'p1',
          tasks: [{ id: 't1', completed: true }, { id: 't2', completed: true }],
        },
        {
          id: 'p2',
          tasks: [{ id: 't3', completed: true }, { id: 't4', completed: false }],
        },
      ],
      weeklyGoals: [{ id: 'wg1', title: 'Goal 1', done: false }],
    };

    const metrics = computeProgressMetrics(populated);
    expect(metrics.skillsCompleted).toBe(1);
    expect(metrics.skillsTotal).toBe(2);
    expect(metrics.roadmapItemsCompleted).toBe(2);
    expect(metrics.roadmapItemsTotal).toBe(5);
    expect(metrics.projectsCompleted).toBe(1);
    expect(metrics.projectsTotal).toBe(2);
    expect(metrics.projectTasksCompleted).toBe(3);
    expect(metrics.projectTasksTotal).toBe(4);
    expect(metrics.weeklyGoalsCompleted).toBe(0);
    expect(metrics.weeklyGoalsTotal).toBe(1);
    // 5 done out of 10 total items = 50%
    expect(metrics.overallProgress).toBe(50);
  });

  it('validates required student profile fields and submits normalized profile data', async () => {
    const user = userEvent.setup();
    const onSubmitProfile = vi.fn();
    const onLoadDemo = vi.fn();

    render(
      <OnboardingView
        initialProfile={createEmptyState().profile}
        onSubmitProfile={onSubmitProfile}
        onLoadDemo={onLoadDemo}
      />
    );

    // Submit empty form -> validation errors appear, submit callback not called
    await user.click(screen.getByRole('button', { name: /Launch AI Career Discovery/i }));
    expect(screen.getByText('Enter your full name or preferred name.')).toBeInTheDocument();
    expect(screen.getByText('Enter your academic branch, stream, or major.')).toBeInTheDocument();
    expect(screen.getByText('Enter a career goal or pick a preset below.')).toBeInTheDocument();
    expect(onSubmitProfile).not.toHaveBeenCalled();

    // Fill valid student profile + custom skill
    await user.type(screen.getByLabelText(/Full Name/i), '  Ananya Rao  ');
    await user.type(screen.getByLabelText(/Branch \/ Stream/i), 'Artificial Intelligence');
    await user.click(screen.getByRole('button', { name: 'Python' }));
    await user.type(screen.getByLabelText('Add custom skill'), 'FastAPI');
    await user.click(screen.getAllByRole('button', { name: /Add/i })[1]);
    await user.click(screen.getByRole('button', { name: 'Machine Learning Engineer' }));

    await user.click(screen.getByRole('button', { name: /Launch AI Career Discovery/i }));

    expect(onSubmitProfile).toHaveBeenCalledTimes(1);
    const submitted = onSubmitProfile.mock.calls[0][0];
    expect(submitted.name).toBe('Ananya Rao');
    expect(submitted.branch).toBe('Artificial Intelligence');
    expect(submitted.careerGoal).toBe('Machine Learning Engineer');
    expect(submitted.skills).toEqual(['Python', 'FastAPI']);
    expect(submitted.studyHoursPerDay).toBe(2);
    expect(typeof submitted.updatedAt).toBe('string');
  });
});
