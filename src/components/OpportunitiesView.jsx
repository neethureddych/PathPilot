import React, { useId, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  CalendarClock,
  ExternalLink,
  Info,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { OPPORTUNITIES, OPPORTUNITY_CATEGORIES } from '../data/opportunities';

export default function OpportunitiesView({ profile, savedIds, onToggleSave }) {
  const [category, setCategory] = useState('all');
  const [trustFilter, setTrustFilter] = useState('all'); // all | verified | sample | saved
  const [query, setQuery] = useState('');
  const [sampleModalItem, setSampleModalItem] = useState(null);

  const searchInputId = useId();
  const sampleTitleId = useId();
  const sampleDialogRef = useRef(null);

  const userTokens = useMemo(() => {
    const raw = [
      ...(profile.skills || []),
      ...(profile.interests || []),
      profile.careerGoal || '',
    ]
      .join(' ')
      .toLowerCase();
    return raw.split(/[\s,/&]+/).filter((t) => t.length > 2);
  }, [profile]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OPPORTUNITIES.filter((opp) => {
      if (category !== 'all' && opp.category !== category) return false;
      if (trustFilter === 'verified' && !opp.isVerifiedPortal) return false;
      if (trustFilter === 'sample' && opp.isVerifiedPortal) return false;
      if (trustFilter === 'saved' && !savedIds.includes(opp.id)) return false;
      if (q) {
        const hay = `${opp.title} ${opp.organizer} ${opp.description} ${opp.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [category, trustFilter, query, savedIds]);

  const openSampleModal = (opp) => {
    setSampleModalItem(opp);
    sampleDialogRef.current?.showModal();
  };

  return (
    <section className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <header className="card card-hero">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ maxInlineSize: '740px' }}>
            <span className="badge badge-purple" style={{ marginBottom: '0.6rem' }}>
              <Sparkles size={14} aria-hidden="true" />
              Opportunity Discovery
            </span>
            <h1 style={{ fontSize: 'clamp(1.45rem, 2.6vw, 2rem)', marginBottom: '0.45rem' }}>
              Hackathons, Internships, Scholarships &amp; Competitions
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Explore real opportunities aligned with your profile. Verified portals link directly to official
              program websites without fabricated deadlines; illustrative demo cards are explicitly labeled as Sample /
              Demo.
            </p>
          </div>
          <div className="badge badge-blue mono">
            {savedIds.length} Bookmarked
          </div>
        </div>
      </header>

      {/* Transparency Notice */}
      <div className="banner banner-info" role="note">
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
          <ShieldCheck size={20} style={{ color: '#6ee7b7', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
          <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            <strong style={{ color: 'var(--text-primary)' }}>Verification Policy:</strong> Cards marked{' '}
            <span className="badge badge-verified" style={{ padding: '0.1rem 0.5rem' }}>
              Verified Official Portal
            </span>{' '}
            link to real program hubs where you should check active cycle dates directly. Cards marked{' '}
            <span className="badge badge-sample" style={{ padding: '0.1rem 0.5rem' }}>
              Sample / Demo Opportunity
            </span>{' '}
            are illustrative examples only and do not represent live external listings or deadlines.
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <search>
          <form
            onSubmit={(e) => e.preventDefault()}
            style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}
          >
            <div style={{ flex: '1 1 260px', position: 'relative' }}>
              <label htmlFor={searchInputId} className="visually-hidden">
                Search opportunities
              </label>
              <Search
                size={17}
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  insetInlineStart: '0.85rem',
                  insetBlockStart: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none',
                }}
              />
              <input
                id={searchInputId}
                type="search"
                className="input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by keyword, skill, or organizer..."
                style={{ paddingInlineStart: '2.5rem' }}
              />
            </div>

            <div className="chip-row" role="group" aria-label="Filter by verification status">
              {[
                { id: 'all', label: 'All Listings' },
                { id: 'verified', label: 'Verified Portals Only' },
                { id: 'sample', label: 'Sample / Demo Only' },
                { id: 'saved', label: `Saved (${savedIds.length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="chip"
                  aria-pressed={trustFilter === t.id}
                  onClick={() => setTrustFilter(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </form>
        </search>

        <div className="chip-row" role="group" aria-label="Filter by opportunity category">
          {OPPORTUNITY_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className="chip"
              aria-pressed={category === cat.id}
              onClick={() => setCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
          <p style={{ color: 'var(--text-secondary)' }}>No opportunities match your current filters.</p>
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map((opp) => {
            const isSaved = savedIds.includes(opp.id);
            const matchesProfile = opp.tags.some((tag) =>
              userTokens.some((tok) => tag.toLowerCase().includes(tok))
            );

            return (
              <article
                key={opp.id}
                className="card card-interactive"
                style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    <span className={`badge ${opp.isVerifiedPortal ? 'badge-verified' : 'badge-sample'}`}>
                      {opp.isVerifiedPortal ? (
                        <ShieldCheck size={13} aria-hidden="true" />
                      ) : (
                        <Info size={13} aria-hidden="true" />
                      )}
                      {opp.verificationLabel}
                    </span>
                    <span className="badge badge-blue" style={{ textTransform: 'capitalize' }}>
                      {opp.category}
                    </span>
                    {matchesProfile && (
                      <span className="badge badge-purple">Profile Match</span>
                    )}
                  </div>

                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onToggleSave(opp.id)}
                    aria-pressed={isSaved}
                    aria-label={isSaved ? `Remove ${opp.title} from saved` : `Save ${opp.title}`}
                  >
                    {isSaved ? (
                      <>
                        <BookmarkCheck size={15} aria-hidden="true" /> Saved
                      </>
                    ) : (
                      <>
                        <Bookmark size={15} aria-hidden="true" /> Save
                      </>
                    )}
                  </button>
                </div>

                <div>
                  <h2 style={{ fontSize: '1.15rem', marginBottom: '0.2rem' }}>{opp.title}</h2>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {opp.organizer} &middot; {opp.mode}
                  </p>
                </div>

                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{opp.description}</p>

                <div className="chip-row">
                  {opp.tags.map((tag) => (
                    <span key={tag} className="badge badge-purple">
                      {tag}
                    </span>
                  ))}
                </div>

                <div
                  style={{
                    padding: '0.7rem 0.85rem',
                    borderRadius: '12px',
                    background: 'rgba(11, 19, 41, 0.72)',
                    border: '1px solid var(--border-subtle)',
                    fontSize: '0.84rem',
                    color: 'var(--text-secondary)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.28rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-primary)' }}>
                    <CalendarClock size={14} aria-hidden="true" />
                    <span>{opp.timeline}</span>
                  </div>
                  <span>
                    <strong>Eligibility:</strong> {opp.eligibility}
                  </span>
                  <span style={{ color: 'var(--text-muted)' }}>{opp.verificationNote}</span>
                </div>

                <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.82rem', color: '#a5f3fc' }}>
                    <strong>Prep tip:</strong> {opp.prepTip}
                  </span>

                  {opp.isVerifiedPortal && opp.url ? (
                    <a
                      href={opp.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary btn-sm"
                    >
                      Visit Official Portal <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => openSampleModal(opp)}
                    >
                      <Info size={14} aria-hidden="true" /> Preview Sample Brief
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Sample Opportunity Info Dialog */}
      <dialog ref={sampleDialogRef} className="modal" aria-labelledby={sampleTitleId}>
        {sampleModalItem && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
              <div>
                <span className="badge badge-sample" style={{ marginBottom: '0.45rem' }}>
                  <Info size={13} aria-hidden="true" /> Sample / Demo Opportunity
                </span>
                <h1 id={sampleTitleId} style={{ fontSize: '1.28rem' }}>
                  {sampleModalItem.title}
                </h1>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => sampleDialogRef.current?.close()}
                aria-label="Close sample brief"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="banner banner-warning">
              <p style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                This card is an <strong>illustrative sample listing</strong> included to demonstrate how PathPilot
                organizes and matches opportunities. It has no external application URL or live deadline.
              </p>
            </div>

            <p style={{ color: 'var(--text-secondary)' }}>{sampleModalItem.description}</p>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              <strong>How to prepare for similar real listings:</strong> {sampleModalItem.prepTip}
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => sampleDialogRef.current?.close()}
                autoFocus
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
