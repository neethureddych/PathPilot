import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Compass,
  Hammer,
  LayoutDashboard,
  Layers,
  Menu,
  RotateCcw,
  Rocket,
  Sparkles,
  Trophy,
  UserCog,
  X,
} from 'lucide-react';
import CareerAgentView from './components/CareerAgentView';
import CareerDiscoveryView from './components/CareerDiscoveryView';
import DashboardView from './components/DashboardView';
import OnboardingView from './components/OnboardingView';
import OpportunitiesView from './components/OpportunitiesView';
import ProjectsView from './components/ProjectsView';
import RoadmapView from './components/RoadmapView';
import { createDemoState } from './data/demoJourney';
import {
  askCareerAgentWithAI,
  checkGeminiStatus,
  discoverCareersWithAI,
  generateProjectsWithAI,
  generateRoadmapWithAI,
} from './services/geminiClient';
import { clearState, computeProgressMetrics, formatWeeklyGoalTitle, loadState, saveState } from './utils/storage';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'discovery', label: 'AI Career Discovery', icon: Compass },
  { id: 'roadmap', label: 'Roadmap', icon: Layers },
  { id: 'projects', label: 'Learn & Build', icon: Hammer },
  { id: 'opportunities', label: 'Opportunities', icon: Trophy },
  { id: 'agent', label: 'AI Career Agent', icon: Bot },
  { id: 'onboarding', label: 'Student Profile', icon: UserCog },
];

export default function App() {
  const [state, setState] = useState(() => loadState());
  const [activeView, setActiveView] = useState(() => (loadState().onboarded ? 'dashboard' : 'onboarding'));
  const [geminiStatus, setGeminiStatus] = useState({ checked: false, configured: false, model: 'gemini-3.5-flash-lite' });

  const [discoveryLoading, setDiscoveryLoading] = useState(false);
  const [discoveryError, setDiscoveryError] = useState(null);

  const [roadmapLoading, setRoadmapLoading] = useState(false);
  const [roadmapError, setRoadmapError] = useState(null);

  const [projectsLoading, setProjectsLoading] = useState(false);
  const [projectsError, setProjectsError] = useState(null);

  const [agentLoading, setAgentLoading] = useState(false);
  const [agentError, setAgentError] = useState(null);

  const [refreshingAction, setRefreshingAction] = useState(false);

  const mobileDrawerRef = useRef(null);
  const resetDialogRef = useRef(null);
  const resetTitleId = useId();

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    checkGeminiStatus().then((status) => {
      setGeminiStatus({ checked: true, ...status });
    });
  }, []);

  useEffect(() => {
    const current = NAV_ITEMS.find((n) => n.id === activeView);
    document.title = `${current ? current.label : 'Career OS'} | PathPilot`;
  }, [activeView]);

  const metrics = useMemo(() => computeProgressMetrics(state), [state]);
  const selectedCareer = useMemo(
    () => (state.careerDiscovery?.careerPaths || []).find((p) => p.id === state.selectedCareerId) || null,
    [state.careerDiscovery, state.selectedCareerId]
  );

  const navigate = (viewId) => {
    setActiveView(viewId);
    mobileDrawerRef.current?.close();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadDemo = () => {
    const demo = createDemoState();
    setState(demo);
    setDiscoveryError(null);
    setRoadmapError(null);
    setProjectsError(null);
    setAgentError(null);
    setActiveView('dashboard');
    mobileDrawerRef.current?.close();
  };

  const handleConfirmReset = () => {
    const fresh = clearState();
    setState(fresh);
    setDiscoveryError(null);
    setRoadmapError(null);
    setProjectsError(null);
    setAgentError(null);
    resetDialogRef.current?.close();
    setActiveView('onboarding');
  };

  const runDiscovery = async (profileOverride) => {
    const targetProfile = profileOverride || state.profile;
    setDiscoveryLoading(true);
    setDiscoveryError(null);
    try {
      const discovery = await discoverCareersWithAI(targetProfile);
      setState((prev) => ({
        ...prev,
        isDemoMode: false,
        careerDiscovery: discovery,
        selectedCareerId: discovery.careerPaths?.[0]?.id || prev.selectedCareerId,
        nextRecommendedAction:
          discovery.careerPaths?.[0]?.firstStep ||
          'Review your recommended career paths and generate a personalized roadmap.',
      }));
    } catch (err) {
      setDiscoveryError({ code: err.code, message: err.message });
    } finally {
      setDiscoveryLoading(false);
    }
  };

  const handleSubmitProfile = async (nextProfile) => {
    setState((prev) => ({
      ...prev,
      onboarded: true,
      isDemoMode: false,
      profile: nextProfile,
    }));
    setActiveView('discovery');
    await runDiscovery(nextProfile);
  };

  const handleSelectCareerAndBuild = async (careerPath) => {
    const updatedProfile = {
      ...state.profile,
      careerGoal: careerPath.title,
    };
    setState((prev) => ({
      ...prev,
      selectedCareerId: careerPath.id,
      profile: {
        ...prev.profile,
        careerGoal: careerPath.title,
      },
    }));

    setRoadmapLoading(true);
    setProjectsLoading(true);
    setRoadmapError(null);
    setProjectsError(null);
    setActiveView('roadmap');

    try {
      const [roadmap, projectRes] = await Promise.all([
        generateRoadmapWithAI(updatedProfile, careerPath),
        generateProjectsWithAI(updatedProfile, careerPath),
      ]);

      const derivedWeeklyGoals = (roadmap.weeklyMilestones?.[0]?.goals || []).map((g, idx) => ({
        id: `wg-${Date.now()}-${idx}`,
        title: g,
        done: false,
      }));

      setState((prev) => ({
        ...prev,
        isDemoMode: false,
        roadmap,
        projects: projectRes.projects,
        weeklyGoals: derivedWeeklyGoals.length > 0 ? derivedWeeklyGoals : prev.weeklyGoals,
        nextRecommendedAction:
          careerPath.firstStep ||
          `Start ${roadmap.skillsToLearn?.[0]?.name || 'your first roadmap skill'} and begin ${
            projectRes.projects?.[0]?.title || 'your starter project'
          }.`,
      }));
    } catch (err) {
      setRoadmapError({ code: err.code, message: err.message });
      setProjectsError({ code: err.code, message: err.message });
    } finally {
      setRoadmapLoading(false);
      setProjectsLoading(false);
    }
  };

  const handleRegenerateRoadmap = async () => {
    setRoadmapLoading(true);
    setRoadmapError(null);
    try {
      const roadmap = await generateRoadmapWithAI(state.profile, selectedCareer);
      setState((prev) => ({
        ...prev,
        isDemoMode: false,
        roadmap,
      }));
    } catch (err) {
      setRoadmapError({ code: err.code, message: err.message });
    } finally {
      setRoadmapLoading(false);
    }
  };

  const handleGenerateProjects = async () => {
    setProjectsLoading(true);
    setProjectsError(null);
    try {
      const res = await generateProjectsWithAI(state.profile, selectedCareer);
      setState((prev) => ({
        ...prev,
        isDemoMode: false,
        projects: res.projects,
      }));
    } catch (err) {
      setProjectsError({ code: err.code, message: err.message });
    } finally {
      setProjectsLoading(false);
    }
  };

  const handleToggleRoadmapItem = (collectionKey, itemId) => {
    setState((prev) => {
      if (!prev.roadmap) return prev;
      const list = prev.roadmap[collectionKey] || [];
      return {
        ...prev,
        roadmap: {
          ...prev.roadmap,
          [collectionKey]: list.map((item) =>
            item.id === itemId ? { ...item, completed: !item.completed } : item
          ),
        },
      };
    });
  };

  const handleToggleProjectTask = (projectId, taskId) => {
    setState((prev) => ({
      ...prev,
      projects: (prev.projects || []).map((proj) =>
        proj.id !== projectId
          ? proj
          : {
              ...proj,
              tasks: (proj.tasks || []).map((task) =>
                task.id === taskId ? { ...task, completed: !task.completed } : task
              ),
            }
      ),
    }));
  };

  const handleToggleSaveOpportunity = (oppId) => {
    setState((prev) => {
      const exists = prev.savedOpportunityIds.includes(oppId);
      return {
        ...prev,
        savedOpportunityIds: exists
          ? prev.savedOpportunityIds.filter((id) => id !== oppId)
          : [...prev.savedOpportunityIds, oppId],
      };
    });
  };

  const handleToggleWeeklyGoal = (goalId) => {
    setState((prev) => ({
      ...prev,
      weeklyGoals: prev.weeklyGoals.map((g) => (g.id === goalId ? { ...g, done: !g.done } : g)),
    }));
  };

  const handleAddWeeklyGoal = (title) => {
    setState((prev) => ({
      ...prev,
      weeklyGoals: [...prev.weeklyGoals, { id: `wg-${Date.now()}`, title, done: false }],
    }));
  };

  const handleDeleteWeeklyGoal = (goalId) => {
    setState((prev) => ({
      ...prev,
      weeklyGoals: prev.weeklyGoals.filter((g) => g.id !== goalId),
    }));
  };

  const handleSendAgentMessage = async (userText, promptType = 'chat') => {
    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: userText,
    };
    const priorMessages = state.agentMessages || [];

    setState((prev) => ({
      ...prev,
      agentMessages: [...(prev.agentMessages || []), userMsg],
    }));
    setAgentLoading(true);
    setAgentError(null);

    try {
      const res = await askCareerAgentWithAI({
        profile: state.profile,
        selectedCareer,
        roadmap: state.roadmap,
        projects: state.projects,
        weeklyGoals: state.weeklyGoals,
        nextRecommendedAction: state.nextRecommendedAction,
        progressSummary: metrics,
        messages: priorMessages,
        userMessage: userText,
        promptType,
      });

      const assistantMsg = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        source: 'gemini',
        content: res.reply,
        missingSkills: res.missingSkills || [],
        nextBestAction: res.nextBestAction || '',
        weeklyActionPlan: res.weeklyActionPlan || [],
      };

      setState((prev) => ({
        ...prev,
        agentMessages: [...(prev.agentMessages || []), assistantMsg],
      }));
    } catch (err) {
      setAgentError({ code: err.code, message: err.message });
    } finally {
      setAgentLoading(false);
    }
  };

  const handleApplyWeeklyPlan = (planItems) => {
    if (!Array.isArray(planItems) || planItems.length === 0) return;
    const now = Date.now();
    const mapped = planItems
      .filter((item) => item && String(item.focus || '').trim())
      .map((item, idx) => ({
        id: `wg-ai-${now}-${idx}`,
        title: formatWeeklyGoalTitle(item),
        done: false,
      }));
    if (mapped.length === 0) return;
    setState((prev) => ({
      ...prev,
      weeklyGoals: mapped,
    }));
  };

  const handleRefreshNextAction = async () => {
    setRefreshingAction(true);
    try {
      const res = await askCareerAgentWithAI({
        profile: state.profile,
        selectedCareer,
        roadmap: state.roadmap,
        projects: state.projects,
        weeklyGoals: state.weeklyGoals,
        nextRecommendedAction: state.nextRecommendedAction,
        progressSummary: metrics,
        messages: [],
        userMessage: 'Suggest one concise next best action for today based on my current progress.',
        promptType: 'next_action',
      });
      if (res.nextBestAction) {
        setState((prev) => ({
          ...prev,
          nextRecommendedAction: res.nextBestAction,
        }));
      }
    } catch {
      // Keep current action if API key is absent; user can inspect full error in Agent tab
      setActiveView('agent');
    } finally {
      setRefreshingAction(false);
    }
  };

  const renderSidebarNav = () => (
    <>
      <div className="brand-lockup">
        <div className="brand-mark" aria-hidden="true">
          <Rocket size={20} />
        </div>
        <div>
          <div className="brand-name">PathPilot</div>
          <div className="brand-sub">AI Career OS</div>
        </div>
      </div>

      <nav aria-label="Primary">
        <ul className="nav-list">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            const disabled = !state.onboarded && item.id !== 'onboarding' && item.id !== 'opportunities';

            return (
              <li key={item.id}>
                <button
                  type="button"
                  className="nav-item"
                  aria-current={isActive ? 'page' : undefined}
                  disabled={disabled}
                  onClick={() => navigate(item.id)}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.id === 'dashboard' && state.onboarded && (
                    <span className="nav-badge">{metrics.overallProgress}%</span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="sidebar-footer">
        {state.onboarded && (
          <div className="mini-profile">
            <strong style={{ fontSize: '0.9rem' }}>{state.profile.name}</strong>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              {selectedCareer?.title || state.profile.careerGoal}
            </span>
            <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {metrics.skillsCompleted}/{metrics.skillsTotal} skills &middot; {metrics.projectsCompleted}/
              {metrics.projectsTotal} projects
            </span>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleLoadDemo}>
            <Sparkles size={14} aria-hidden="true" /> Demo Journey
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => resetDialogRef.current?.showModal()}
          >
            <RotateCcw size={14} aria-hidden="true" /> Reset Progress
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      {/* Desktop Sidebar */}
      <aside className="sidebar">{renderSidebarNav()}</aside>

      {/* Main Column */}
      <div className="main-column">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm mobile-menu-btn"
              onClick={() => mobileDrawerRef.current?.showModal()}
              aria-label="Open navigation menu"
            >
              <Menu size={18} aria-hidden="true" />
            </button>
            <div style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              {NAV_ITEMS.find((i) => i.id === activeView)?.label || 'PathPilot'}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <span
              className={`badge ${geminiStatus.configured ? 'badge-verified' : 'badge-sample'}`}
              title="Server-side Gemini API status"
            >
              <Sparkles size={13} aria-hidden="true" />
              {geminiStatus.checked
                ? geminiStatus.configured
                  ? `Gemini Ready (${geminiStatus.model})`
                  : 'Server Key Missing (.env)'
                : 'Checking AI Server...'}
            </span>
            {!state.onboarded && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleLoadDemo}>
                Try Demo Journey
              </button>
            )}
          </div>
        </header>

        <main id="main-content" className="main-content" tabIndex={-1}>
          {activeView === 'onboarding' && (
            <OnboardingView
              initialProfile={state.profile}
              isEditing={state.onboarded}
              isLoading={discoveryLoading}
              onSubmitProfile={handleSubmitProfile}
              onLoadDemo={handleLoadDemo}
            />
          )}

          {activeView === 'dashboard' && (
            <DashboardView
              state={state}
              metrics={metrics}
              isRefreshingAction={refreshingAction}
              onNavigate={navigate}
              onToggleWeeklyGoal={handleToggleWeeklyGoal}
              onAddWeeklyGoal={handleAddWeeklyGoal}
              onDeleteWeeklyGoal={handleDeleteWeeklyGoal}
              onRefreshNextAction={handleRefreshNextAction}
            />
          )}

          {activeView === 'discovery' && (
            <CareerDiscoveryView
              profile={state.profile}
              discovery={state.careerDiscovery}
              selectedCareerId={state.selectedCareerId}
              isLoading={discoveryLoading}
              isBuildingRoadmap={roadmapLoading || projectsLoading}
              error={discoveryError}
              onRunDiscovery={() => runDiscovery()}
              onSelectCareerAndBuild={handleSelectCareerAndBuild}
              onLoadDemo={handleLoadDemo}
            />
          )}

          {activeView === 'roadmap' && (
            <RoadmapView
              profile={state.profile}
              roadmap={state.roadmap}
              metrics={metrics}
              isLoading={roadmapLoading}
              error={roadmapError}
              onRegenerate={handleRegenerateRoadmap}
              onToggleRoadmapItem={handleToggleRoadmapItem}
              onNavigate={navigate}
              onLoadDemo={handleLoadDemo}
            />
          )}

          {activeView === 'projects' && (
            <ProjectsView
              profile={state.profile}
              projects={state.projects}
              metrics={metrics}
              isLoading={projectsLoading}
              error={projectsError}
              onToggleProjectTask={handleToggleProjectTask}
              onGenerateProjects={handleGenerateProjects}
              onLoadDemo={handleLoadDemo}
            />
          )}

          {activeView === 'opportunities' && (
            <OpportunitiesView
              profile={state.profile}
              savedIds={state.savedOpportunityIds}
              onToggleSave={handleToggleSaveOpportunity}
            />
          )}

          {activeView === 'agent' && (
            <CareerAgentView
              profile={state.profile}
              selectedCareer={selectedCareer}
              metrics={metrics}
              weeklyGoals={state.weeklyGoals}
              nextRecommendedAction={state.nextRecommendedAction}
              messages={state.agentMessages}
              isLoading={agentLoading}
              error={agentError}
              onSendMessage={handleSendAgentMessage}
              onClearChat={() => setState((prev) => ({ ...prev, agentMessages: [] }))}
              onApplyWeeklyPlan={handleApplyWeeklyPlan}
              onSetNextAction={(act) =>
                setState((prev) => ({ ...prev, nextRecommendedAction: act }))
              }
              onLoadDemo={handleLoadDemo}
            />
          )}
        </main>
      </div>

      {/* Native <dialog> Mobile Navigation Drawer */}
      <dialog
        ref={mobileDrawerRef}
        className="drawer-modal"
        aria-label="Mobile navigation"
        onClick={(e) => {
          if (e.target === mobileDrawerRef.current) {
            mobileDrawerRef.current?.close();
          }
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem', blockSize: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => mobileDrawerRef.current?.close()}
              aria-label="Close navigation menu"
              autoFocus
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
          {renderSidebarNav()}
        </div>
      </dialog>

      {/* Native <dialog> Reset Confirmation */}
      <dialog ref={resetDialogRef} className="modal" aria-labelledby={resetTitleId}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h1 id={resetTitleId} style={{ fontSize: '1.25rem' }}>
            Reset all PathPilot progress?
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            This clears your saved student profile, AI roadmap, completed project tasks, and Career Agent chat from
            LocalStorage. You can always reload the Demo Journey or complete onboarding again.
          </p>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => resetDialogRef.current?.close()}
              autoFocus
            >
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={handleConfirmReset}>
              Reset Everything
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
