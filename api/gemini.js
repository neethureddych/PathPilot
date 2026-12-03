import { GoogleGenAI, Type } from '@google/genai';

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body);
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

function formatProfileContext(profile = {}) {
  return [
    `Name: ${profile.name || 'Student'}`,
    `Education Level: ${profile.educationLevel || 'Not specified'}`,
    `Branch / Stream: ${profile.branch || 'Not specified'}`,
    `Current Year: ${profile.currentYear || 'Not specified'}`,
    `Interests: ${(profile.interests || []).join(', ') || 'None listed'}`,
    `Existing Skills: ${(profile.skills || []).join(', ') || 'None listed'}`,
    `Stated Career Goal: ${profile.careerGoal || 'Undecided'}`,
    `Available Study Hours Per Day: ${profile.studyHoursPerDay || 2} hours/day`,
  ].join('\n');
}

const careerDiscoverySchema = {
  type: Type.OBJECT,
  properties: {
    analysisSummary: { type: Type.STRING },
    careerPaths: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          matchScore: { type: Type.INTEGER },
          tagline: { type: Type.STRING },
          explanation: { type: Type.STRING },
          coreSkillsNeeded: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          skillGaps: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          growthOutlook: { type: Type.STRING },
          timeToReadinessWeeks: { type: Type.INTEGER },
          firstStep: { type: Type.STRING },
        },
        required: [
          'id',
          'title',
          'matchScore',
          'tagline',
          'explanation',
          'coreSkillsNeeded',
          'skillGaps',
          'growthOutlook',
          'timeToReadinessWeeks',
          'firstStep',
        ],
      },
    },
  },
  required: ['analysisSummary', 'careerPaths'],
};

const roadmapSchema = {
  type: Type.OBJECT,
  properties: {
    careerTitle: { type: Type.STRING },
    overview: { type: Type.STRING },
    estimatedWeeks: { type: Type.INTEGER },
    skillsToLearn: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          name: { type: Type.STRING },
          category: { type: Type.STRING },
          priority: { type: Type.STRING },
          whyItMatters: { type: Type.STRING },
        },
        required: ['id', 'name', 'category', 'priority', 'whyItMatters'],
      },
    },
    learningResources: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          provider: { type: Type.STRING },
          type: { type: Type.STRING },
          topic: { type: Type.STRING },
          searchUrl: { type: Type.STRING },
        },
        required: ['id', 'title', 'provider', 'type', 'topic', 'searchUrl'],
      },
    },
    certifications: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          name: { type: Type.STRING },
          provider: { type: Type.STRING },
          level: { type: Type.STRING },
          focus: { type: Type.STRING },
        },
        required: ['id', 'name', 'provider', 'level', 'focus'],
      },
    },
    weeklyMilestones: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          weekRange: { type: Type.STRING },
          title: { type: Type.STRING },
          hoursPerWeek: { type: Type.INTEGER },
          goals: { type: Type.ARRAY, items: { type: Type.STRING } },
          deliverables: { type: Type.STRING },
        },
        required: ['id', 'weekRange', 'title', 'hoursPerWeek', 'goals', 'deliverables'],
      },
    },
    practicalAssignments: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          skillFocus: { type: Type.STRING },
          estimatedHours: { type: Type.INTEGER },
          description: { type: Type.STRING },
        },
        required: ['id', 'title', 'skillFocus', 'estimatedHours', 'description'],
      },
    },
    careerMilestones: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          stage: { type: Type.STRING },
          criteria: { type: Type.STRING },
        },
        required: ['id', 'title', 'stage', 'criteria'],
      },
    },
  },
  required: [
    'careerTitle',
    'overview',
    'estimatedWeeks',
    'skillsToLearn',
    'learningResources',
    'certifications',
    'weeklyMilestones',
    'practicalAssignments',
    'careerMilestones',
  ],
};

const projectsSchema = {
  type: Type.OBJECT,
  properties: {
    projects: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          level: { type: Type.STRING },
          summary: { type: Type.STRING },
          techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
          estimatedHours: { type: Type.INTEGER },
          learningOutcomes: { type: Type.ARRAY, items: { type: Type.STRING } },
          tasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
              },
              required: ['id', 'title'],
            },
          },
        },
        required: [
          'id',
          'title',
          'level',
          'summary',
          'techStack',
          'estimatedHours',
          'learningOutcomes',
          'tasks',
        ],
      },
    },
  },
  required: ['projects'],
};

const agentSchema = {
  type: Type.OBJECT,
  properties: {
    reply: { type: Type.STRING },
    missingSkills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    nextBestAction: { type: Type.STRING },
    weeklyActionPlan: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          day: { type: Type.STRING },
          focus: { type: Type.STRING },
          durationHours: { type: Type.NUMBER },
        },
        required: ['day', 'focus', 'durationHours'],
      },
    },
  },
  required: ['reply', 'missingSkills', 'nextBestAction', 'weeklyActionPlan'],
};

/**
 * Parse a structured JSON response from Gemini, throwing a clear error if empty or malformed.
 */
function parseStructuredJson(response) {
  const raw = typeof response?.text === 'string' ? response.text.trim() : '';
  if (!raw) {
    const err = new Error('Gemini API returned an empty response.');
    err.status = 502;
    throw err;
  }
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

/**
 * Call Gemini with structured JSON output enforcement (compatible with Gemini 3.5 Flash-Lite).
 * Retries once on transient 503/429 capacity spikes.
 */
async function generateStructuredJson({ ai, model, contents, systemInstruction, responseSchema }) {
  const maxAttempts = 2;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema,
        },
      });
      return parseStructuredJson(response);
    } catch (err) {
      const transient = err?.status === 503 || err?.status === 429;
      if (!transient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 1200 * attempt));
    }
  }
}

const AGENT_ACTION_GUIDANCE = {
  missing_skills:
    'Quick Action Focus (Identify Missing Skills): Compare the student\'s saved Existing Skills and [completed] Roadmap Skills against their Selected Career Path and [pending] Roadmap Skills. List the 3-5 highest-priority uncompleted or missing skills and explain why each matters for their exact target role.',
  next_action:
    'Quick Action Focus (Suggest Next Best Action): Identify the single highest-leverage action they should complete in the next 48 hours based on their exact [pending] roadmap items, incomplete project tasks, and [pending] weekly goals (or recommend generating a roadmap/projects if none exist yet).',
  weekly_plan:
    'Quick Action Focus (Generate Weekly Action Plan): Create a realistic 5-7 day schedule matching their exact studyHoursPerDay, prioritizing their actual [pending] skills, incomplete project tasks, and saved weekly goals.',
  stay_on_track:
    'Quick Action Focus (Help Me Stay on Track): Review their exact current progress across skills, roadmap milestones, projects, and weekly goals using ONLY the real counts/percentages in PROGRESS SUMMARY, and provide practical pacing advice for their daily study hours.',
  chat:
    'Request Focus (Custom Question): Answer the student\'s question directly using only their saved Student Profile, Roadmap, Projects, Weekly Goals, and Progress Summary.',
};

function computeAgentProgressSummary(payload = {}) {
  const roadmap = payload.roadmap || null;
  const projects = Array.isArray(payload.projects) ? payload.projects : [];
  const weeklyGoals = Array.isArray(payload.weeklyGoals) ? payload.weeklyGoals : [];

  const hasRawData = Boolean(roadmap) || projects.length > 0 || weeklyGoals.length > 0;
  if (!hasRawData && payload.progressSummary && typeof payload.progressSummary === 'object') {
    return payload.progressSummary;
  }

  const skills = roadmap?.skillsToLearn || [];
  const weeklyMilestones = roadmap?.weeklyMilestones || [];
  const assignments = roadmap?.practicalAssignments || [];
  const careerMilestones = roadmap?.careerMilestones || [];

  const skillsCompleted = skills.filter((s) => Boolean(s?.completed)).length;
  const skillsTotal = skills.length;
  const roadmapItemsTotal =
    skillsTotal + weeklyMilestones.length + assignments.length + careerMilestones.length;
  const roadmapItemsCompleted =
    skillsCompleted +
    weeklyMilestones.filter((m) => Boolean(m?.completed)).length +
    assignments.filter((a) => Boolean(a?.completed)).length +
    careerMilestones.filter((c) => Boolean(c?.completed)).length;

  let projectTasksTotal = 0;
  let projectTasksCompleted = 0;
  let projectsCompleted = 0;
  for (const proj of projects) {
    const tasks = proj?.tasks || [];
    const done = tasks.filter((t) => Boolean(t?.completed)).length;
    projectTasksTotal += tasks.length;
    projectTasksCompleted += done;
    if (tasks.length > 0 && done === tasks.length) {
      projectsCompleted += 1;
    }
  }

  const weeklyGoalsCompleted = weeklyGoals.filter((g) => Boolean(g?.done)).length;
  const weeklyGoalsTotal = weeklyGoals.length;

  const combinedTotal = roadmapItemsTotal + projectTasksTotal + weeklyGoalsTotal;
  const combinedDone = roadmapItemsCompleted + projectTasksCompleted + weeklyGoalsCompleted;
  const overallProgress = combinedTotal > 0 ? Math.round((combinedDone / combinedTotal) * 100) : 0;

  return {
    overallProgress,
    skillsCompleted,
    skillsTotal,
    projectsCompleted,
    projectsTotal: projects.length,
    projectTasksCompleted,
    projectTasksTotal,
    roadmapItemsCompleted,
    roadmapItemsTotal,
    weeklyGoalsCompleted,
    weeklyGoalsTotal,
  };
}

function formatRoadmapChecklist(items = [], getLabel) {
  if (!Array.isArray(items) || items.length === 0) return 'None';
  return items
    .map((item) => `- [${item?.completed ? 'completed' : 'pending'}] ${getLabel(item)}`)
    .join('\n');
}

function buildCareerAgentPrompt(payload = {}) {
  const profileText = formatProfileContext(payload.profile);
  const selectedCareer = payload.selectedCareer || null;
  const careerTitle =
    selectedCareer?.title || payload.profile?.careerGoal || 'Undecided / Software & AI Engineer';
  const careerDetails = [
    `Title: ${careerTitle}`,
    selectedCareer?.tagline ? `Tagline: ${selectedCareer.tagline}` : null,
    selectedCareer?.coreSkillsNeeded?.length
      ? `Core Skills Needed: ${selectedCareer.coreSkillsNeeded.join(', ')}`
      : null,
    selectedCareer?.skillGaps?.length
      ? `Identified Skill Gaps: ${selectedCareer.skillGaps.join(', ')}`
      : null,
  ]
    .filter(Boolean)
    .join('\n');

  const progressSummary = computeAgentProgressSummary(payload);
  const progressText = JSON.stringify(progressSummary, null, 2);

  const roadmap = payload.roadmap || null;
  const roadmapSection = roadmap
    ? [
        `Career Title: ${roadmap.careerTitle || careerTitle}`,
        `Skills to Learn (${progressSummary.skillsCompleted}/${progressSummary.skillsTotal} completed):`,
        formatRoadmapChecklist(
          roadmap.skillsToLearn,
          (s) => `${s.name} (priority: ${s.priority || 'core'})`
        ),
        `Weekly Milestones:`,
        formatRoadmapChecklist(
          roadmap.weeklyMilestones,
          (w) => `${w.weekRange ? `${w.weekRange}: ` : ''}${w.title}`
        ),
        `Practical Assignments:`,
        formatRoadmapChecklist(
          roadmap.practicalAssignments,
          (a) => `${a.title}${a.skillFocus ? ` (${a.skillFocus})` : ''}`
        ),
        `Career Milestones:`,
        formatRoadmapChecklist(
          roadmap.careerMilestones,
          (c) => `${c.title}${c.stage ? ` [${c.stage}]` : ''}`
        ),
      ].join('\n')
    : 'No roadmap generated yet (0/0 skills, 0/0 roadmap items).';

  const projects = Array.isArray(payload.projects) ? payload.projects : [];
  const projectsSection =
    projects.length > 0
      ? projects
          .map((p) => {
            const tasks = p.tasks || [];
            const done = tasks.filter((t) => t.completed).length;
            const taskLines = tasks
              .map((t) => `  - [${t.completed ? 'completed' : 'pending'}] ${t.title}`)
              .join('\n');
            return `- ${p.title} (${p.level || 'project'}): ${done}/${tasks.length} tasks done\n${taskLines}`;
          })
          .join('\n')
      : 'No projects generated yet (0/0 projects, 0/0 tasks).';

  const weeklyGoals = Array.isArray(payload.weeklyGoals) ? payload.weeklyGoals : [];
  const weeklyGoalsSection =
    weeklyGoals.length > 0
      ? weeklyGoals
          .map((g) => `- [${g.done ? 'done' : 'pending'}] ${g.title}`)
          .join('\n')
      : 'No weekly goals saved yet (0/0 weekly goals).';

  const historyText = (Array.isArray(payload.messages) ? payload.messages : [])
    .filter((m) => m && m.source !== 'demo' && m.id !== 'msg-welcome' && m.content)
    .slice(-8)
    .map((m) => `${m.role === 'user' ? 'Student' : 'PathPilot'}: ${m.content}`)
    .join('\n');

  const promptType = payload.promptType || 'chat';
  const actionGuidance = AGENT_ACTION_GUIDANCE[promptType] || AGENT_ACTION_GUIDANCE.chat;

  return [
    `STUDENT PROFILE:\n${profileText}`,
    `SELECTED CAREER PATH:\n${careerDetails}`,
    `AUTHORITATIVE PROGRESS SUMMARY (exact real metrics, overallProgress=${progressSummary.overallProgress}%):\n${progressText}`,
    `SAVED ROADMAP STATUS:\n${roadmapSection}`,
    `SAVED PROJECTS & TASKS STATUS:\n${projectsSection}`,
    `SAVED WEEKLY GOALS STATUS:\n${weeklyGoalsSection}`,
    `CURRENT PINNED NEXT RECOMMENDED ACTION:\n${payload.nextRecommendedAction || 'None set yet'}`,
    `RECENT CONVERSATION:\n${historyText || 'No prior messages'}`,
    `${actionGuidance}\n\nCURRENT REQUEST (${promptType}):\n${payload.userMessage || ''}`,
  ].join('\n\n');
}

export default async function handler(req, res) {
  const method = req.method || 'GET';
  const model = (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim() || DEFAULT_MODEL;
  const apiKey = process.env.GEMINI_API_KEY;

  if (method === 'GET') {
    return sendJson(res, 200, {
      ok: true,
      configured: Boolean(apiKey && apiKey !== 'your_gemini_api_key_here'),
      model,
    });
  }

  if (method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return sendJson(res, 405, { error: 'METHOD_NOT_ALLOWED', message: 'Use POST /api/gemini.' });
  }

  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return sendJson(res, 503, {
      error: 'GEMINI_API_KEY_MISSING',
      message:
        'GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY to your .env file locally or Vercel Environment Variables in production.',
    });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return sendJson(res, 400, { error: 'INVALID_JSON', message: 'Request body must be valid JSON.' });
  }

  const { action, payload = {} } = body;
  const ai = new GoogleGenAI({ apiKey });

  try {
    if (action === 'discover_careers') {
      const profileText = formatProfileContext(payload.profile);
      const parsed = await generateStructuredJson({
        ai,
        model,
        contents: `Analyze this student profile and recommend 4 realistic, well-matched technology/career paths:\n\n${profileText}`,
        systemInstruction:
          'You are PathPilot AI, an expert technical career strategist for students. Recommend 4 distinct, realistic career paths tailored to the student profile. Keep matchScore between 68 and 98. Explanations must reference their specific branch, year, skills, interests, and study hours. Never invent fake salary promises or fake deadlines.',
        responseSchema: careerDiscoverySchema,
      });
      return sendJson(res, 200, { ok: true, model, data: parsed });
    }

    if (action === 'generate_roadmap') {
      const profileText = formatProfileContext(payload.profile);
      const careerTitle =
        payload.selectedCareer?.title || payload.profile?.careerGoal || 'Software & AI Engineer';
      const parsed = await generateStructuredJson({
        ai,
        model,
        contents: `Create a practical, structured personalized learning & career roadmap for:\n\n${profileText}\n\nTarget Career Path: ${careerTitle}`,
        systemInstruction:
          'You are PathPilot AI. Build an actionable, realistic student roadmap scaled to their daily study hours. Provide 6-8 skillsToLearn, 5-6 learningResources (use valid search/documentation URLs like https://developer.mozilla.org/, https://react.dev/, https://ai.google.dev/gemini-api/docs, or https://www.google.com/search?q=... rather than guessing deep private links), 3-4 real industry certifications, 4-6 weeklyMilestones, 4-5 practicalAssignments, and 4 careerMilestones. Give every item a unique kebab-case id.',
        responseSchema: roadmapSchema,
      });
      return sendJson(res, 200, { ok: true, model, data: parsed });
    }

    if (action === 'generate_projects') {
      const profileText = formatProfileContext(payload.profile);
      const careerTitle =
        payload.selectedCareer?.title || payload.profile?.careerGoal || 'Software & AI Engineer';
      const parsed = await generateStructuredJson({
        ai,
        model,
        contents: `Generate 6 hands-on portfolio projects (exactly 2 beginner, 2 intermediate, 2 advanced) for:\n\n${profileText}\n\nTarget Career Path: ${careerTitle}`,
        systemInstruction:
          'You are PathPilot AI. Design 6 portfolio-worthy engineering projects: 2 with level="beginner", 2 with level="intermediate", 2 with level="advanced". Each project must include 4-5 concrete, checkable build tasks with unique ids. Tailor techStack to the student skills and career path.',
        responseSchema: projectsSchema,
      });
      return sendJson(res, 200, { ok: true, model, data: parsed });
    }

    if (action === 'career_agent') {
      const prompt = buildCareerAgentPrompt(payload);
      const studyHours = payload.profile?.studyHoursPerDay || 2;

      const parsed = await generateStructuredJson({
        ai,
        model,
        contents: prompt,
        systemInstruction:
          `You are PathPilot Career Agent, a focused, encouraging, deeply technical mentor inside a Career OS. Strictly ground every recommendation in the provided STUDENT PROFILE, AUTHORITATIVE PROGRESS SUMMARY, SAVED ROADMAP STATUS, SAVED PROJECTS & TASKS STATUS, and SAVED WEEKLY GOALS STATUS. NEVER invent, assume, or fabricate completed skills, completed projects, completed tasks, weekly goals, or progress percentages. Only cite progress percentages and completion counts that appear verbatim in AUTHORITATIVE PROGRESS SUMMARY, and only treat items explicitly marked [completed] or [done] as finished. If a roadmap, project list, or weekly goal list has 0 items, state accurately that none have been generated or saved yet and guide the student using their saved profile (Existing Skills, Interests, Career Goal, ${studyHours}h/day). Return JSON with: reply (clear markdown with concrete, data-grounded steps), missingSkills (3-5 highest-priority uncompleted/missing skills), nextBestAction (one crisp, immediate action for today), and weeklyActionPlan (5-7 day schedule totaling/matching ${studyHours} hours/day). Never invent fake real-world event deadlines.`,
        responseSchema: agentSchema,
      });
      return sendJson(res, 200, { ok: true, model, data: parsed });
    }

    return sendJson(res, 400, {
      error: 'UNKNOWN_ACTION',
      message: `Unsupported action "${action}".`,
    });
  } catch (err) {
    console.error('[api/gemini] error:', err);
    const status = err?.status && Number.isInteger(err.status) ? err.status : 500;
    return sendJson(res, status, {
      error: 'GEMINI_REQUEST_FAILED',
      message: err?.message || 'Failed to generate response from Gemini API.',
    });
  }
}
