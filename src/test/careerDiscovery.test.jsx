import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import CareerDiscoveryView from '../components/CareerDiscoveryView';
import { discoverCareersWithAI } from '../services/geminiClient';

const sampleProfile = {
  name: 'Riya Patel',
  educationLevel: 'Undergraduate (B.Tech / B.E.)',
  branch: 'Computer Science',
  currentYear: '3rd Year',
  interests: ['AI Systems'],
  skills: ['Python', 'React'],
  careerGoal: 'AI Backend Engineer',
  studyHoursPerDay: 3,
};

const sampleDiscovery = {
  source: 'gemini',
  model: 'gemini-3.5-flash-lite',
  analysisSummary: 'Strong match for backend and AI API engineering.',
  careerPaths: [
    {
      id: 'ai-backend-eng',
      title: 'AI Backend Engineer',
      matchScore: 93,
      tagline: 'Build scalable LLM APIs and data pipelines.',
      explanation: 'Leverages your Python and React experience.',
      coreSkillsNeeded: ['FastAPI', 'PostgreSQL', 'Structured Outputs'],
      skillGaps: ['PostgreSQL Indexing'],
      growthOutlook: 'High industry demand across AI product teams.',
      timeToReadinessWeeks: 10,
      firstStep: 'Build a FastAPI service with schema validation.',
    },
    {
      id: 'fullstack-web',
      title: 'Full-Stack Web Engineer',
      matchScore: 86,
      tagline: 'Ship modern React and Node.js applications.',
      explanation: 'Natural fit for your frontend foundation.',
      coreSkillsNeeded: ['TypeScript', 'Node.js'],
      skillGaps: ['Testing'],
      growthOutlook: 'Steady hiring across startups and SaaS.',
      timeToReadinessWeeks: 8,
      firstStep: 'Add TypeScript to an existing React app.',
    },
  ],
};

describe('Career discovery data handling and UI states', () => {
  it('calls /api/gemini with discover_careers and normalizes response payload', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        ok: true,
        model: 'gemini-3.5-flash-lite',
        data: {
          analysisSummary: sampleDiscovery.analysisSummary,
          careerPaths: sampleDiscovery.careerPaths,
        },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await discoverCareersWithAI(sampleProfile);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/gemini',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })
    );
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).toEqual({ action: 'discover_careers', payload: { profile: sampleProfile } });
    expect(result.source).toBe('gemini');
    expect(result.model).toBe('gemini-3.5-flash-lite');
    expect(result.careerPaths).toHaveLength(2);
  });

  it('propagates API error metadata when discoverCareersWithAI fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
        json: async () => ({
          error: 'GEMINI_API_KEY_MISSING',
          message: 'GEMINI_API_KEY is not configured on the server.',
        }),
      })
    );

    await expect(discoverCareersWithAI(sampleProfile)).rejects.toMatchObject({
      code: 'GEMINI_API_KEY_MISSING',
      status: 503,
      message: 'GEMINI_API_KEY is not configured on the server.',
    });
  });

  it('renders empty state and triggers discovery on button click', async () => {
    const user = userEvent.setup();
    const onRunDiscovery = vi.fn();

    render(
      <CareerDiscoveryView
        profile={sampleProfile}
        discovery={null}
        selectedCareerId={null}
        isLoading={false}
        isBuildingRoadmap={false}
        error={null}
        onRunDiscovery={onRunDiscovery}
        onSelectCareerAndBuild={vi.fn()}
        onLoadDemo={vi.fn()}
      />
    );

    expect(screen.getByText('Ready for AI Career Analysis')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Analyze Now/i }));
    expect(onRunDiscovery).toHaveBeenCalledTimes(1);
  });

  it('renders loading states for career analysis and roadmap building', () => {
    const { rerender } = render(
      <CareerDiscoveryView
        profile={sampleProfile}
        discovery={null}
        selectedCareerId={null}
        isLoading={true}
        isBuildingRoadmap={false}
        error={null}
        onRunDiscovery={vi.fn()}
        onSelectCareerAndBuild={vi.fn()}
        onLoadDemo={vi.fn()}
      />
    );

    expect(screen.getByText('Analyzing your student profile with Gemini AI...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Analyze My Profile with Gemini/i })).toBeDisabled();

    rerender(
      <CareerDiscoveryView
        profile={sampleProfile}
        discovery={sampleDiscovery}
        selectedCareerId="ai-backend-eng"
        isLoading={false}
        isBuildingRoadmap={true}
        error={null}
        onRunDiscovery={vi.fn()}
        onSelectCareerAndBuild={vi.fn()}
        onLoadDemo={vi.fn()}
      />
    );

    expect(screen.getByText('Building your personalized Roadmap & Starter Projects...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Rebuild Roadmap & Projects for This Path/i })).toBeDisabled();
  });

  it('renders error banner and allows retry or loading demo journey', async () => {
    const user = userEvent.setup();
    const onRunDiscovery = vi.fn();
    const onLoadDemo = vi.fn();

    render(
      <CareerDiscoveryView
        profile={sampleProfile}
        discovery={null}
        selectedCareerId={null}
        isLoading={false}
        isBuildingRoadmap={false}
        error={{ code: 'GEMINI_REQUEST_FAILED', message: 'Upstream timeout from Gemini.' }}
        onRunDiscovery={onRunDiscovery}
        onSelectCareerAndBuild={vi.fn()}
        onLoadDemo={onLoadDemo}
      />
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Upstream timeout from Gemini.');
    await user.click(screen.getByRole('button', { name: /Retry/i }));
    expect(onRunDiscovery).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /Load Demo Journey/i }));
    expect(onLoadDemo).toHaveBeenCalledTimes(1);
  });

  it('renders discovered career paths and invokes selection callback', async () => {
    const user = userEvent.setup();
    const onSelectCareerAndBuild = vi.fn();

    render(
      <CareerDiscoveryView
        profile={sampleProfile}
        discovery={sampleDiscovery}
        selectedCareerId="ai-backend-eng"
        isLoading={false}
        isBuildingRoadmap={false}
        error={null}
        onRunDiscovery={vi.fn()}
        onSelectCareerAndBuild={onSelectCareerAndBuild}
        onLoadDemo={vi.fn()}
      />
    );

    expect(screen.getByText('Generated by Gemini (gemini-3.5-flash-lite)')).toBeInTheDocument();
    expect(screen.getByText('Selected Target')).toBeInTheDocument();
    expect(screen.getByText('93%')).toBeInTheDocument();
    expect(screen.getByText('AI Backend Engineer')).toBeInTheDocument();
    expect(screen.getByText('Full-Stack Web Engineer')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Select Path & Generate Roadmap/i }));
    expect(onSelectCareerAndBuild).toHaveBeenCalledWith(sampleDiscovery.careerPaths[1]);
  });
});
