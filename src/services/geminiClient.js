export async function checkGeminiStatus() {
  try {
    const res = await fetch('/api/gemini', { method: 'GET' });
    if (!res.ok) return { ok: false, configured: false };
    return await res.json();
  } catch {
    return { ok: false, configured: false };
  }
}

async function postGemini(action, payload) {
  const response = await fetch('/api/gemini', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, payload }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const err = new Error(data.message || `Gemini request failed (${response.status}).`);
    err.code = data.error || 'GEMINI_ERROR';
    err.status = response.status;
    throw err;
  }

  return data;
}

export async function discoverCareersWithAI(profile) {
  const res = await postGemini('discover_careers', { profile });
  return {
    source: 'gemini',
    model: res.model,
    generatedAt: new Date().toISOString(),
    ...res.data,
  };
}

export async function generateRoadmapWithAI(profile, selectedCareer) {
  const res = await postGemini('generate_roadmap', { profile, selectedCareer });
  const raw = res.data || {};
  return {
    source: 'gemini',
    model: res.model,
    generatedAt: new Date().toISOString(),
    careerTitle: raw.careerTitle || selectedCareer?.title || profile.careerGoal,
    overview: raw.overview || '',
    estimatedWeeks: raw.estimatedWeeks || 8,
    skillsToLearn: (raw.skillsToLearn || []).map((item, idx) => ({
      ...item,
      id: item.id || `skill-${idx + 1}`,
      completed: false,
    })),
    learningResources: (raw.learningResources || []).map((item, idx) => ({
      ...item,
      id: item.id || `res-${idx + 1}`,
    })),
    certifications: (raw.certifications || []).map((item, idx) => ({
      ...item,
      id: item.id || `cert-${idx + 1}`,
    })),
    weeklyMilestones: (raw.weeklyMilestones || []).map((item, idx) => ({
      ...item,
      id: item.id || `week-${idx + 1}`,
      completed: false,
    })),
    practicalAssignments: (raw.practicalAssignments || []).map((item, idx) => ({
      ...item,
      id: item.id || `assign-${idx + 1}`,
      completed: false,
    })),
    careerMilestones: (raw.careerMilestones || []).map((item, idx) => ({
      ...item,
      id: item.id || `cm-${idx + 1}`,
      completed: false,
    })),
  };
}

export async function generateProjectsWithAI(profile, selectedCareer) {
  const res = await postGemini('generate_projects', { profile, selectedCareer });
  const projects = res.data?.projects || [];
  return {
    model: res.model,
    projects: projects.map((proj, pIdx) => ({
      ...proj,
      id: proj.id || `proj-${pIdx + 1}`,
      level: ['beginner', 'intermediate', 'advanced'].includes((proj.level || '').toLowerCase())
        ? proj.level.toLowerCase()
        : pIdx < 2
          ? 'beginner'
          : pIdx < 4
            ? 'intermediate'
            : 'advanced',
      tasks: (proj.tasks || []).map((t, tIdx) => ({
        id: t.id || `proj-${pIdx + 1}-t-${tIdx + 1}`,
        title: t.title,
        completed: false,
      })),
    })),
  };
}

export async function askCareerAgentWithAI({
  profile,
  selectedCareer,
  roadmap,
  projects,
  weeklyGoals,
  nextRecommendedAction,
  progressSummary,
  messages,
  userMessage,
  promptType = 'chat',
}) {
  const res = await postGemini('career_agent', {
    profile,
    selectedCareer,
    roadmap,
    projects,
    weeklyGoals,
    nextRecommendedAction,
    progressSummary,
    messages,
    userMessage,
    promptType,
  });
  return {
    source: 'gemini',
    model: res.model,
    ...res.data,
  };
}
