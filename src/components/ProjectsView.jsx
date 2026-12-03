import React, { useId, useRef, useState } from 'react';
import { CheckCircle2, Clock, Code2, Layers, RefreshCw, Sparkles, X } from 'lucide-react';
import { ErrorBanner, LoadingCard } from './LoadingState';

const LEVELS = [
  { id: 'all', label: 'All Levels' },
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
];

const LEVEL_BADGE_MAP = {
  beginner: 'badge-verified',
  intermediate: 'badge-blue',
  advanced: 'badge-purple',
};

export default function ProjectsView({
  profile,
  projects,
  metrics,
  isLoading,
  error,
  onToggleProjectTask,
  onGenerateProjects,
  onLoadDemo,
}) {
  const [levelFilter, setLevelFilter] = useState('all');
  const [selectedProject, setSelectedProject] = useState(null);
  const dialogRef = useRef(null);
  const modalTitleId = useId();

  const filtered =
    levelFilter === 'all' ? projects : projects.filter((p) => (p.level || '').toLowerCase() === levelFilter);

  const openDetails = (project) => {
    setSelectedProject(project);
    dialogRef.current?.showModal();
  };

  const closeDetails = () => {
    dialogRef.current?.close();
  };

  return (
    <section className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <header
        className="card card-hero"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ maxInlineSize: '700px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.6rem' }}>
            <span className="badge badge-purple">
              <Code2 size={14} aria-hidden="true" />
              Learn &amp; Build Studio
            </span>
            <span className="badge badge-blue mono">
              {metrics.projectsCompleted}/{metrics.projectsTotal} Projects Completed &middot; {metrics.projectTasksCompleted}/
              {metrics.projectTasksTotal} Tasks
            </span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.45rem, 2.6vw, 2rem)', marginBottom: '0.45rem' }}>
            Hands-On Projects for {profile.careerGoal || 'Your Target Role'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Progress from Beginner to Advanced builds tailored to your stack. Check off implementation tasks as you
            build to update your live Career OS progress.
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={onGenerateProjects} disabled={isLoading}>
          <RefreshCw size={16} aria-hidden="true" />
          {projects.length > 0 ? 'Generate New Projects with Gemini' : 'Generate Projects with Gemini'}
        </button>
      </header>

      <ErrorBanner error={error} onRetry={onGenerateProjects} onLoadDemo={onLoadDemo} />

      {isLoading && (
        <LoadingCard
          title="Designing Beginner, Intermediate & Advanced projects with Gemini..."
          subtitle="Tailoring tech stacks, deliverables, and step-by-step engineering checklists to your skills."
        />
      )}

      {/* Level Filter */}
      <div className="chip-row" role="group" aria-label="Filter projects by difficulty level">
        {LEVELS.map((lvl) => {
          const count =
            lvl.id === 'all'
              ? projects.length
              : projects.filter((p) => (p.level || '').toLowerCase() === lvl.id).length;
          return (
            <button
              key={lvl.id}
              type="button"
              className="chip"
              aria-pressed={levelFilter === lvl.id}
              onClick={() => setLevelFilter(lvl.id)}
            >
              <Layers size={14} aria-hidden="true" />
              {lvl.label} ({count})
            </button>
          );
        })}
      </div>

      {!isLoading && filtered.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
          <h2 style={{ marginBottom: '0.5rem' }}>No Projects in This View Yet</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
            Generate tailored Beginner, Intermediate, and Advanced projects with Gemini AI.
          </p>
          <button type="button" className="btn btn-primary" onClick={onGenerateProjects}>
            <Sparkles size={16} aria-hidden="true" /> Generate Projects Now
          </button>
        </div>
      )}

      {!isLoading && filtered.length > 0 && (
        <div className="grid-2">
          {filtered.map((project) => {
            const tasks = project.tasks || [];
            const done = tasks.filter((t) => t.completed).length;
            const total = tasks.length;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;
            const isComplete = total > 0 && done === total;
            const levelKey = (project.level || 'beginner').toLowerCase();

            return (
              <article
                key={project.id}
                className={`card card-interactive ${isComplete ? 'card-hero' : ''}`}
                style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
                      <span className={`badge ${LEVEL_BADGE_MAP[levelKey] || 'badge-blue'}`} style={{ textTransform: 'capitalize' }}>
                        {levelKey}
                      </span>
                      <span className="badge badge-blue mono">
                        <Clock size={12} aria-hidden="true" /> ~{project.estimatedHours}h
                      </span>
                      {isComplete && (
                        <span className="badge badge-verified">
                          <CheckCircle2 size={12} aria-hidden="true" /> Completed
                        </span>
                      )}
                    </div>
                    <h2 style={{ fontSize: '1.15rem' }}>{project.title}</h2>
                  </div>

                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => openDetails(project)}>
                    Outcomes
                  </button>
                </div>

                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{project.summary}</p>

                <div className="chip-row">
                  {(project.techStack || []).map((tech) => (
                    <span key={tech} className="badge badge-purple">
                      {tech}
                    </span>
                  ))}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    <span>Build Tasks</span>
                    <span className="mono">
                      {done}/{total} ({pct}%)
                    </span>
                  </div>
                  <div className="progress-track" aria-label={`${project.title} completion ${pct}%`}>
                    <div className="progress-fill" style={{ inlineSize: `${pct}%` }} />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {tasks.map((task) => (
                    <label key={task.id} className="check-row" style={{ cursor: 'pointer', padding: '0.6rem 0.75rem' }}>
                      <input
                        type="checkbox"
                        checked={Boolean(task.completed)}
                        onChange={() => onToggleProjectTask(project.id, task.id)}
                      />
                      <span
                        style={{
                          fontSize: '0.88rem',
                          textDecoration: task.completed ? 'line-through' : 'none',
                          color: task.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                        }}
                      >
                        {task.title}
                      </span>
                    </label>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Native <dialog> modal for Project Learning Outcomes */}
      <dialog ref={dialogRef} className="modal" aria-labelledby={modalTitleId}>
        {selectedProject && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
              <div>
                <span className="badge badge-purple" style={{ textTransform: 'capitalize', marginBottom: '0.45rem' }}>
                  {selectedProject.level} Project Brief
                </span>
                <h1 id={modalTitleId} style={{ fontSize: '1.3rem' }}>
                  {selectedProject.title}
                </h1>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={closeDetails}
                aria-label="Close project details"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <p style={{ color: 'var(--text-secondary)' }}>{selectedProject.summary}</p>

            <div>
              <h2 style={{ fontSize: '0.95rem', marginBottom: '0.45rem' }}>Key Learning Outcomes</h2>
              <ul style={{ margin: 0, paddingInlineStart: '1.2rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                {(selectedProject.learningOutcomes || []).map((o, idx) => (
                  <li key={idx}>{o}</li>
                ))}
              </ul>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-primary" onClick={closeDetails} autoFocus>
                Back to Projects
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
