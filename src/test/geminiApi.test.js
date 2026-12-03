import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const generateContentMock = vi.fn();
const googleGenAIConstructorMock = vi.fn();

vi.mock('@google/genai', () => {
  class GoogleGenAI {
    constructor(opts) {
      googleGenAIConstructorMock(opts);
      this.models = {
        generateContent: generateContentMock,
      };
    }
  }

  return {
    GoogleGenAI,
    Type: {
      OBJECT: 'OBJECT',
      STRING: 'STRING',
      INTEGER: 'INTEGER',
      NUMBER: 'NUMBER',
      ARRAY: 'ARRAY',
    },
  };
});

import handler from '../../api/gemini.js';

function createMockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: '',
    setHeader(key, value) {
      this.headers[key] = value;
    },
    end(payload) {
      this.body = payload;
    },
  };
}

async function invokeHandler({ method = 'POST', body } = {}) {
  const res = createMockRes();
  await handler({ method, body }, res);
  return {
    status: res.statusCode,
    headers: res.headers,
    json: res.body ? JSON.parse(res.body) : null,
  };
}

describe('Gemini API serverless handler validation and error responses', () => {
  const originalKey = process.env.GEMINI_API_KEY;
  const originalModel = process.env.GEMINI_MODEL;

  beforeEach(() => {
    generateContentMock.mockReset();
    googleGenAIConstructorMock.mockReset();
    process.env.GEMINI_API_KEY = 'test-only-dummy-key';
    delete process.env.GEMINI_MODEL;
  });

  afterEach(() => {
    if (originalKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalKey;

    if (originalModel === undefined) delete process.env.GEMINI_MODEL;
    else process.env.GEMINI_MODEL = originalModel;
  });

  it('returns health-check metadata for GET without exposing the API key', async () => {
    delete process.env.GEMINI_API_KEY;
    const unconfigured = await invokeHandler({ method: 'GET' });
    expect(unconfigured.status).toBe(200);
    expect(unconfigured.json).toEqual({
      ok: true,
      configured: false,
      model: 'gemini-3.5-flash-lite',
    });

    process.env.GEMINI_API_KEY = 'your_gemini_api_key_here';
    const placeholder = await invokeHandler({ method: 'GET' });
    expect(placeholder.json.configured).toBe(false);

    process.env.GEMINI_API_KEY = 'test-only-dummy-key';
    const configured = await invokeHandler({ method: 'GET' });
    expect(configured.status).toBe(200);
    expect(configured.json).toEqual({
      ok: true,
      configured: true,
      model: 'gemini-3.5-flash-lite',
    });
    expect(JSON.stringify(configured.json)).not.toContain('test-only-dummy-key');
  });

  it('rejects unsupported HTTP methods with 405 and Allow header', async () => {
    const res = await invokeHandler({ method: 'DELETE' });
    expect(res.status).toBe(405);
    expect(res.headers.Allow).toBe('GET, POST');
    expect(res.json.error).toBe('METHOD_NOT_ALLOWED');
  });

  it('returns 503 GEMINI_API_KEY_MISSING when server API key is absent or placeholder', async () => {
    delete process.env.GEMINI_API_KEY;
    const res = await invokeHandler({
      method: 'POST',
      body: { action: 'discover_careers', payload: { profile: {} } },
    });
    expect(res.status).toBe(503);
    expect(res.json.error).toBe('GEMINI_API_KEY_MISSING');
    expect(generateContentMock).not.toHaveBeenCalled();
  });

  it('returns 400 INVALID_JSON when request body string is malformed JSON', async () => {
    const res = await invokeHandler({
      method: 'POST',
      body: '{invalid-json',
    });
    expect(res.status).toBe(400);
    expect(res.json.error).toBe('INVALID_JSON');
  });

  it('returns 400 UNKNOWN_ACTION for unsupported actions', async () => {
    const res = await invokeHandler({
      method: 'POST',
      body: { action: 'invalid_action', payload: {} },
    });
    expect(res.status).toBe(400);
    expect(res.json.error).toBe('UNKNOWN_ACTION');
    expect(res.json.message).toContain('invalid_action');
  });

  it('executes discover_careers, generate_roadmap, and generate_projects with structured JSON and no deprecated temperature', async () => {
    generateContentMock.mockResolvedValue({
      text: '```json\n{"analysisSummary":"ok","careerPaths":[]}\n```',
    });

    const discoveryRes = await invokeHandler({
      method: 'POST',
      body: { action: 'discover_careers', payload: { profile: { name: 'Riya', studyHoursPerDay: 2 } } },
    });
    expect(discoveryRes.status).toBe(200);
    expect(discoveryRes.json).toEqual({
      ok: true,
      model: 'gemini-3.5-flash-lite',
      data: { analysisSummary: 'ok', careerPaths: [] },
    });

    const callArg = generateContentMock.mock.calls[0][0];
    expect(callArg.model).toBe('gemini-3.5-flash-lite');
    expect(callArg.config.responseMimeType).toBe('application/json');
    expect(callArg.config.responseSchema).toBeDefined();
    expect(callArg.config.temperature).toBeUndefined();
    expect(googleGenAIConstructorMock).toHaveBeenCalledWith({ apiKey: 'test-only-dummy-key' });

    generateContentMock.mockResolvedValueOnce({ text: '{"careerTitle":"AI Eng"}' });
    const roadmapRes = await invokeHandler({
      method: 'POST',
      body: { action: 'generate_roadmap', payload: { profile: { name: 'Riya' } } },
    });
    expect(roadmapRes.status).toBe(200);
    expect(roadmapRes.json.data).toEqual({ careerTitle: 'AI Eng' });

    generateContentMock.mockResolvedValueOnce({ text: '{"projects":[]}' });
    const projectsRes = await invokeHandler({
      method: 'POST',
      body: { action: 'generate_projects', payload: { profile: { name: 'Riya' } } },
    });
    expect(projectsRes.status).toBe(200);
    expect(projectsRes.json.data).toEqual({ projects: [] });
  });

  it('passes real saved progress, weekly goals, and strips demo messages for career_agent', async () => {
    generateContentMock.mockResolvedValue({
      text: JSON.stringify({
        reply: 'Focus on PostgreSQL.',
        missingSkills: ['PostgreSQL'],
        nextBestAction: 'Finish indexing task.',
        weeklyActionPlan: [{ day: 'Mon', focus: 'Index lab', durationHours: 2 }],
      }),
    });

    const res = await invokeHandler({
      method: 'POST',
      body: {
        action: 'career_agent',
        payload: {
          profile: { name: 'Riya', branch: 'CSE', skills: ['Python'], studyHoursPerDay: 2 },
          selectedCareer: { title: 'AI Backend Engineer' },
          roadmap: {
            skillsToLearn: [
              { id: 's1', name: 'FastAPI', completed: true },
              { id: 's2', name: 'PostgreSQL', completed: false },
            ],
            weeklyMilestones: [],
            practicalAssignments: [],
            careerMilestones: [],
          },
          projects: [
            {
              id: 'p1',
              title: 'Doc Q&A',
              level: 'beginner',
              tasks: [
                { id: 't1', title: 'Ingest', completed: true },
                { id: 't2', title: 'Stream', completed: false },
              ],
            },
          ],
          weeklyGoals: [{ id: 'wg1', title: 'Complete SQL lab', done: false }],
          nextRecommendedAction: 'Finish indexing task.',
          messages: [
            { id: 'msg-welcome', role: 'assistant', source: 'demo', content: 'SECRET_DEMO_SEED' },
            { id: 'u1', role: 'user', content: 'Real question' },
          ],
          userMessage: 'Identify missing skills',
          promptType: 'missing_skills',
        },
      },
    });

    expect(res.status).toBe(200);
    const callArg = generateContentMock.mock.calls[0][0];
    expect(callArg.contents).toContain('overallProgress=40%');
    expect(callArg.contents).toContain('[completed] FastAPI');
    expect(callArg.contents).toContain('[pending] PostgreSQL');
    expect(callArg.contents).toContain('[pending] Complete SQL lab');
    expect(callArg.contents).toContain('Finish indexing task.');
    expect(callArg.contents).not.toContain('SECRET_DEMO_SEED');
  });

  it('returns 502 when Gemini returns an empty response and propagates SDK error statuses', async () => {
    generateContentMock.mockResolvedValueOnce({ text: '   ' });
    const emptyRes = await invokeHandler({
      method: 'POST',
      body: { action: 'discover_careers', payload: { profile: {} } },
    });
    expect(emptyRes.status).toBe(502);
    expect(emptyRes.json.error).toBe('GEMINI_REQUEST_FAILED');

    const notFoundErr = new Error('Model not found');
    notFoundErr.status = 404;
    generateContentMock.mockRejectedValueOnce(notFoundErr);
    const errRes = await invokeHandler({
      method: 'POST',
      body: { action: 'discover_careers', payload: { profile: {} } },
    });
    expect(errRes.status).toBe(404);
    expect(errRes.json.error).toBe('GEMINI_REQUEST_FAILED');
    expect(errRes.json.message).toBe('Model not found');
  });

  it('retries once on transient 503 errors and succeeds if second attempt recovers', async () => {
    vi.useFakeTimers();
    const transientErr = new Error('Service unavailable');
    transientErr.status = 503;

    generateContentMock
      .mockRejectedValueOnce(transientErr)
      .mockResolvedValueOnce({ text: '{"analysisSummary":"Recovered","careerPaths":[]}' });

    const pending = invokeHandler({
      method: 'POST',
      body: { action: 'discover_careers', payload: { profile: {} } },
    });
    await vi.runAllTimersAsync();
    const res = await pending;
    vi.useRealTimers();

    expect(generateContentMock).toHaveBeenCalledTimes(2);
    expect(res.status).toBe(200);
    expect(res.json.data.analysisSummary).toBe('Recovered');
  });
});
