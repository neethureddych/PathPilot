import { createEmptyState } from '../data/demoJourney.js';

export const STORAGE_KEY = 'pathpilot_career_os_v1';

export function formatWeeklyGoalTitle(item) {
  const day = String(item?.day || 'Day').trim();
  const hours = Number(item?.durationHours);
  const duration = Number.isFinite(hours) && hours > 0 ? hours : 1;
  const focus = String(item?.focus || '').trim();
  return `${day} (${duration}h): ${focus}`;
}

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return createEmptyState();
    const empty = createEmptyState();
    return {
      ...empty,
      ...parsed,
      profile: {
        ...empty.profile,
        ...(parsed.profile || {}),
      },
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      savedOpportunityIds: Array.isArray(parsed.savedOpportunityIds) ? parsed.savedOpportunityIds : [],
      weeklyGoals: Array.isArray(parsed.weeklyGoals) ? parsed.weeklyGoals : [],
      agentMessages: Array.isArray(parsed.agentMessages)
        ? parsed.agentMessages.filter((m) => m && m.source !== 'demo' && m.id !== 'msg-welcome')
        : [],
    };
  } catch {
    return createEmptyState();
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
  return createEmptyState();
}

export function computeProgressMetrics(state) {
  const skills = state?.roadmap?.skillsToLearn || [];
  const skillsCompleted = skills.filter((s) => s.completed).length;
  const skillsTotal = skills.length;

  const weeklyMilestones = state?.roadmap?.weeklyMilestones || [];
  const assignments = state?.roadmap?.practicalAssignments || [];
  const careerMilestones = state?.roadmap?.careerMilestones || [];
  const roadmapItemsTotal =
    skillsTotal + weeklyMilestones.length + assignments.length + careerMilestones.length;
  const roadmapItemsCompleted =
    skillsCompleted +
    weeklyMilestones.filter((m) => m.completed).length +
    assignments.filter((a) => a.completed).length +
    careerMilestones.filter((c) => c.completed).length;

  const projects = state?.projects || [];
  let projectTasksTotal = 0;
  let projectTasksCompleted = 0;
  let projectsCompleted = 0;

  for (const proj of projects) {
    const tasks = proj.tasks || [];
    const doneCount = tasks.filter((t) => t.completed).length;
    projectTasksTotal += tasks.length;
    projectTasksCompleted += doneCount;
    if (tasks.length > 0 && doneCount === tasks.length) {
      projectsCompleted += 1;
    }
  }

  const weeklyGoals = state?.weeklyGoals || [];
  const weeklyGoalsCompleted = weeklyGoals.filter((g) => g.done).length;

  const combinedTotal = roadmapItemsTotal + projectTasksTotal + weeklyGoals.length;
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
    weeklyGoalsTotal: weeklyGoals.length,
  };
}
