import { useMemo } from 'react';
import {
  ArrowRight,
  Award,
  Clock,
  MessageSquareText,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';
import { T, FONTS } from '../tokens';
import { DOMAINS, IQ } from '../data';
import { DomainIcon } from '../components/DomainIcon';

function estimateMinutes(note) {
  const words = ((note?.content || '') + ' ' + (note?.preview || '')).trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.ceil(words / 160));
}

function getSavedLastNote() {
  try {
    const raw = localStorage.getItem('devatlas-last-note');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function resolveResumeTarget(notes, trackList) {
  const savedMeta = getSavedLastNote();

  if (savedMeta?.slug && savedMeta?.id) {
    const list = notes?.[savedMeta.slug];
    const match = Array.isArray(list) ? list.find(n => String(n.id) === String(savedMeta.id)) : null;
    if (match) {
      const dom = trackList.find(d => d.slug === savedMeta.slug) || trackList[0];
      return { note: match, slug: savedMeta.slug, domain: dom };
    }
  }

  for (const dom of trackList) {
    const list = Array.isArray(notes?.[dom.slug]) ? notes[dom.slug] : [];
    const active = list.find(n => n.status === 'In Progress') || list.find(n => n.status === 'Pending') || list[0];
    if (active) {
      return { note: active, slug: dom.slug, domain: dom };
    }
  }
  return null;
}

export default function ViewHome({ onNav, notes = {}, domains = [], onResumeNote }) {
  const trackList = domains.length > 0 ? domains : DOMAINS;

  const stats = useMemo(() => {
    const allNotes = Object.entries(notes).flatMap(([slug, arr]) => {
      if (slug.startsWith('_')) return [];
      return Array.isArray(arr) ? arr : [];
    });
    const total = allNotes.length;
    const completed = allNotes.filter(n => n.status === 'Complete').length;
    const inProgress = allNotes.filter(n => n.status === 'In Progress').length;
    const pending = allNotes.filter(n => n.status === 'Pending').length;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

    const iqGroups = Array.isArray(notes?._iq) ? notes._iq : IQ;
    const iqCount = iqGroups.reduce((acc, curr) => acc + (curr.questions?.length || 0), 0);

    return { total, completed, inProgress, pending, pct, iqCount };
  }, [notes]);

  const resumeTarget = resolveResumeTarget(notes, trackList);

  const resumeDomainStats = (() => {
    if (!resumeTarget) return { pct: 0, done: 0, total: 0 };
    const list = Array.isArray(notes?.[resumeTarget.slug]) ? notes[resumeTarget.slug] : [];
    const done = list.filter(n => n.status === 'Complete').length;
    const total = list.length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { pct, done, total };
  })();

  const kpiCards = [
    {
      label: 'Lessons Completed',
      value: `${stats.completed} / ${stats.total}`,
      sub: `${stats.pct}% overall mastery`,
      icon: <Award size={18} strokeWidth={1.8} />,
      accent: T.primary,
      bg: '#eff6ff',
    },
    {
      label: 'In Progress',
      value: String(stats.inProgress),
      sub: `${stats.pending} queued next`,
      icon: <Clock size={18} strokeWidth={1.8} />,
      accent: '#d97706',
      bg: '#fffbeb',
    },
    {
      label: 'Interview Q&As',
      value: String(stats.iqCount),
      sub: 'Practice flashcards ready',
      icon: <MessageSquareText size={18} strokeWidth={1.8} />,
      accent: T.green,
      bg: '#ecfdf5',
    },
  ];

  return (
    <div style={{ fontFamily: FONTS.body, color: T.text, paddingBottom: 40 }}>
      {/* ─── ROW 1: Continue Where You Left Off + 3 KPI Cards ─── */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 mb-8 items-stretch">
        {/* Hero Resume Card */}
        <div
          className="xl:col-span-6 da-card flex flex-col justify-between"
          style={{ padding: '24px 26px' }}
        >
          <div>
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 10.5,
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: T.primary,
                marginBottom: 10,
              }}
            >
              Continue Where You Left Off
            </div>

            {resumeTarget ? (
              <>
                <div className="flex items-center gap-2 text-xs mb-1.5" style={{ color: T.muted, fontWeight: 500 }}>
                  <span>{resumeTarget.domain?.label}</span>
                  {resumeTarget.note.stack && (
                    <>
                      <span>›</span>
                      <span style={{ textTransform: 'capitalize' }}>{resumeTarget.note.stack}</span>
                    </>
                  )}
                  <span>·</span>
                  <span>{estimateMinutes(resumeTarget.note)} min read</span>
                </div>
                <h1
                  style={{
                    fontFamily: FONTS.heading,
                    fontSize: 22,
                    fontWeight: 800,
                    color: T.text,
                    margin: '0 0 18px',
                    lineHeight: 1.3,
                    letterSpacing: '-0.015em',
                  }}
                >
                  {resumeTarget.note.topic}
                </h1>
              </>
            ) : (
              <h1
                style={{
                  fontFamily: FONTS.heading,
                  fontSize: 22,
                  fontWeight: 800,
                  color: T.text,
                  margin: '0 0 18px',
                }}
              >
                Start Your First Learning Track
              </h1>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div style={{ flex: '1 1 200px', minWidth: 180 }}>
              <div className="da-progress-track mb-2">
                <div
                  className={`da-progress-fill ${resumeDomainStats.pct === 100 && resumeDomainStats.total > 0 ? 'is-complete' : ''}`}
                  style={{ width: `${resumeDomainStats.pct}%` }}
                />
              </div>
              <div style={{ fontSize: 12, color: T.muted, fontWeight: 500 }}>
                {resumeDomainStats.pct}% complete · {resumeDomainStats.done} of {resumeDomainStats.total} lessons
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (resumeTarget && onResumeNote) {
                  onResumeNote(resumeTarget.note, resumeTarget.slug);
                } else {
                  onNav('domains');
                }
              }}
              className="da-btn da-btn-primary da-btn-lg"
            >
              <span>{resumeTarget ? 'Resume Lesson' : 'Browse Tracks'}</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>

        {/* 3 Compact KPI Cards */}
        <div className="xl:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {kpiCards.map(card => (
            <div
              key={card.label}
              className="da-card flex flex-col justify-between"
              style={{ padding: '20px 20px' }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  background: card.bg,
                  color: card.accent,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 14,
                }}
              >
                {card.icon}
              </div>
              <div>
                <div
                  style={{
                    fontFamily: FONTS.heading,
                    fontSize: 24,
                    fontWeight: 800,
                    color: T.text,
                    lineHeight: 1.15,
                    marginBottom: 4,
                  }}
                >
                  {card.value}
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: T.text, marginBottom: 2 }}>
                  {card.label}
                </div>
                <div style={{ fontSize: 11.5, color: T.muted }}>
                  {card.sub}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ─── ROW 2: My Learning Tracks Header ─── */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <h2
            style={{
              fontFamily: FONTS.heading,
              fontSize: 18,
              fontWeight: 800,
              color: T.text,
              margin: 0,
            }}
          >
            My Learning Tracks
          </h2>
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 11,
              fontWeight: 600,
              padding: '2px 9px',
              borderRadius: 999,
              background: T.surface2,
              color: T.muted,
              border: `1px solid ${T.border}`,
            }}
          >
            {trackList.length} tracks
          </span>
        </div>

        <button
          type="button"
          onClick={() => onNav('domains')}
          className="da-btn da-btn-ghost da-btn-sm"
          style={{ color: T.primary }}
        >
          <span>View all tracks</span>
          <ArrowRight size={14} />
        </button>
      </div>

      {/* ─── ROW 2: 3-Column Learning Tracks Grid ─── */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {trackList.map(dom => {
          const domNotes = Array.isArray(notes?.[dom.slug]) ? notes[dom.slug] : [];
          const total = domNotes.length;
          const done = domNotes.filter(n => n.status === 'Complete').length;
          const pct = total > 0 ? Math.round((done / total) * 100) : 0;
          const accent = dom.color || T.primary;

          return (
            <div
              key={dom.id}
              onClick={() => onNav(dom.key)}
              className="da-card da-card-interactive overflow-hidden cursor-pointer flex flex-col justify-between"
            >
              {/* Thin top color strip */}
              <div style={{ height: 4, background: accent }} />

              <div style={{ padding: '18px 20px 20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      style={{
                        fontFamily: FONTS.mono,
                        fontSize: 10,
                        fontWeight: 700,
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                        padding: '3px 8px',
                        borderRadius: 6,
                        background: `${accent}14`,
                        color: accent,
                      }}
                    >
                      {dom.tag || dom.label}
                    </span>
                    <div
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 8,
                        background: `${accent}12`,
                        color: accent,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <DomainIcon slug={dom.slug} size={16} color={accent} />
                    </div>
                  </div>

                  <h3
                    style={{
                      fontFamily: FONTS.heading,
                      fontSize: 16.5,
                      fontWeight: 700,
                      color: T.text,
                      margin: '0 0 4px',
                    }}
                  >
                    {dom.label}
                  </h3>
                  <p style={{ fontSize: 12.5, color: T.muted, margin: '0 0 16px', lineHeight: 1.45 }}>
                    {dom.subtitle}
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5" style={{ color: T.muted }}>
                    <span className="inline-flex items-center gap-1.5" style={{ fontWeight: 500 }}>
                      <BookOpen size={13} />
                      {done} / {total} lessons
                    </span>
                    <span style={{ fontFamily: FONTS.mono, fontWeight: 700, color: pct === 100 && total > 0 ? T.green : T.text }}>
                      {pct}%
                    </span>
                  </div>

                  <div style={{ height: 6, background: T.surface2, borderRadius: 999, overflow: 'hidden', marginBottom: 14 }}>
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        background: pct === 100 && total > 0 ? T.green : accent,
                        borderRadius: 999,
                        transition: 'width 0.4s ease',
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-xs" style={{ color: pct === 100 && total > 0 ? T.green : T.muted, fontWeight: 500 }}>
                      {pct === 100 && total > 0 ? (
                        <>
                          <CheckCircle2 size={14} /> Completed
                        </>
                      ) : (
                        `${total - done} remaining`
                      )}
                    </span>
                    <span className="da-btn da-btn-secondary da-btn-sm">
                      {done > 0 ? 'Continue' : 'Start'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
