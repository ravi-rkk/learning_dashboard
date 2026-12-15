import { useState, useRef, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  PanelLeft,
  CheckCircle2,
  Circle,
  PlayCircle,
  Copy,
  Check,
  Pencil,
  Save,
  RotateCcw,
  Trash2,
  Clock,
  Lightbulb,
  BookOpen,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronRight,
  GraduationCap,
} from 'lucide-react';
import { T, FONTS } from '../tokens';
import {
  normalizeImages,
  NoteImageGallery,
  NoteImageEditor,
  ImageLightbox,
} from './NoteReferenceImages';
import NoteFormatToolbar from './NoteFormatToolbar';
import NoteFormattedContent from './NoteFormattedContent';
import NoteMetaEditor from './NoteMetaEditor';
import { formatTopicTitle } from '../utils/formatTopicTitle';

const STATUS_STYLE = {
  Complete: {
    pillClass: 'da-status-complete',
    label: 'Completed',
  },
  'In Progress': {
    pillClass: 'da-status-progress',
    label: 'In Progress',
  },
  Pending: {
    pillClass: 'da-status-pending',
    label: 'Not Started',
  },
};

const STATUS_CYCLE = {
  Pending: 'In Progress',
  'In Progress': 'Complete',
  Complete: 'Pending',
};

function estimateMinutes(text = '') {
  const words = (text || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 160));
}

function StatusIcon({ status, size = 14 }) {
  if (status === 'Complete') return <CheckCircle2 size={size} color="#0e8a4b" strokeWidth={2.2} />;
  if (status === 'In Progress') return <PlayCircle size={size} color="#0056d2" strokeWidth={2.2} />;
  return <Circle size={size} color="#9ca3af" strokeWidth={2} />;
}

function extractHeadings(markdown = '') {
  const headings = [];
  const lines = markdown.split(/\r?\n/);
  let inFence = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const m = line.match(/^(#{1,3})\s+(.+)$/);
    if (m) {
      headings.push({
        level: m[1].length,
        text: m[2].replace(/[*_`]/g, '').trim(),
      });
    }
  }
  return headings.slice(0, 12);
}

export default function NoteReader({
  note,
  domain,
  indexMeta,
  courseNotes = [],
  availableStacks = [],
  prevNote,
  nextNote,
  onBack,
  onSelectNote,
  onPrev,
  onNext,
  onCompleteAndNext,
  onSaveNote,
  onPatchNote,
  onDeleteNote,
  canEdit = false,
  initialEditMode = false,
}) {
  const [editing, setEditing] = useState(canEdit && initialEditMode);
  const [draftTopic, setDraftTopic] = useState(note.topic || '');
  const [draftPreview, setDraftPreview] = useState(note.preview || '');
  const [draftTags, setDraftTags] = useState((note.tags || []).join(', '));
  const [draftStatus, setDraftStatus] = useState(note.status || 'Pending');
  const [draftContent, setDraftContent] = useState(note.content || '');
  const [draftImages, setDraftImages] = useState(() => normalizeImages(note.images));
  const [lightboxUrl, setLightboxUrl] = useState(null);
  const [showPreview, setShowPreview] = useState(true);
  const [copied, setCopied] = useState(false);
  const [fontSizeLevel, setFontSizeLevel] = useState('normal');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [syllabusOpen, setSyllabusOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > 960 : true
  );
  const [collapsedModules, setCollapsedModules] = useState({});

  const containerRef = useRef(null);
  const textareaRef = useRef(null);

  const title = formatTopicTitle(note.topic);
  const readMinutes = estimateMinutes(note.content || note.preview);
  const wordCount = (note.content || note.preview || '').trim().split(/\s+/).filter(Boolean).length;
  const s = STATUS_STYLE[note.status] || STATUS_STYLE.Pending;
  const hasImages = normalizeImages(note.images).length > 0;

  const courseDoneCount = courseNotes.filter(n => n.status === 'Complete').length;
  const coursePct = courseNotes.length ? Math.round((courseDoneCount / courseNotes.length) * 100) : 0;

  const syllabusModules = useMemo(() => {
    const list = courseNotes.length > 0 ? courseNotes : [note];
    if (availableStacks.length > 0) {
      const grouped = [];
      availableStacks.forEach((stk, i) => {
        const items = list.filter(n => (n.stack || 'react') === stk.id);
        if (items.length > 0) {
          grouped.push({ id: stk.id, title: `Module ${i + 1}: ${stk.label}`, items });
        }
      });
      if (grouped.length > 0) return grouped;
    }
    if (list.length <= 8) {
      return [{ id: 'core', title: `Module 1: ${domain.label}`, items: list }];
    }
    const mid = Math.ceil(list.length / 2);
    return [
      { id: 'm1', title: 'Module 1: Core Concepts', items: list.slice(0, mid) },
      { id: 'm2', title: 'Module 2: Advanced & Patterns', items: list.slice(mid) },
    ];
  }, [courseNotes, note, availableStacks, domain.label]);

  function resetDrafts() {
    setDraftTopic(note.topic || '');
    setDraftPreview(note.preview || '');
    setDraftTags((note.tags || []).join(', '));
    setDraftStatus(note.status || 'Pending');
    setDraftContent(note.content || '');
    setDraftImages(normalizeImages(note.images));
  }

  useEffect(() => {
    setEditing(canEdit && initialEditMode);
    resetDrafts();
  }, [note.id, initialEditMode, canEdit]); // eslint-disable-line

  useEffect(() => {
    if (editing) return;
    setDraftTopic(note.topic || '');
    setDraftPreview(note.preview || '');
    setDraftTags((note.tags || []).join(', '));
    setDraftStatus(note.status || 'Pending');
    setDraftContent(note.content || '');
    setDraftImages(normalizeImages(note.images));
  }, [note, editing]);

  useEffect(() => {
    if (!canEdit) setEditing(false);
  }, [canEdit]);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [note.id]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handleScroll = () => {
      const total = el.scrollHeight - el.clientHeight;
      if (total > 0) {
        setScrollProgress(Math.min(100, Math.round((el.scrollTop / total) * 100)));
      } else {
        setScrollProgress(0);
      }
    };
    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = e => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;

      if (e.key === 'ArrowLeft' && indexMeta?.hasPrev) {
        e.preventDefault();
        onPrev?.();
      } else if (e.key === 'ArrowRight' && indexMeta?.hasNext) {
        e.preventDefault();
        onNext?.();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onBack?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [indexMeta, onPrev, onNext, onBack]);

  function autoResize() {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.max(320, el.scrollHeight) + 'px';
  }

  useEffect(() => {
    autoResize();
  }, [draftContent, editing]);

  function handleSave() {
    if (!canEdit) return;
    const images = draftImages.filter(img => img.url);
    const tags = draftTags
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);
    onSaveNote(note.id, {
      topic: draftTopic.trim() || 'Untitled',
      preview: draftPreview.trim(),
      tags: tags.length ? tags : ['General'],
      status: draftStatus,
      content: draftContent,
      images,
    });
    setEditing(false);
  }

  function handleCopyNote() {
    const textToCopy = `# ${title}\n\n${note.preview ? note.preview + '\n\n' : ''}${note.content || ''}`;
    navigator.clipboard?.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleStatusCycle() {
    const nextStatus = STATUS_CYCLE[note.status] || 'In Progress';
    onPatchNote?.(note.id, 'status', nextStatus);
  }

  const contentFontSize = {
    compact: '14.5px',
    normal: '16px',
    large: '17.5px',
  }[fontSizeLevel];

  const sanitizedContent = useMemo(() => {
    let text = note.content || '';
    text = text.replace(/\.([a-z])/g, (m, char) => `. ${char.toUpperCase()}`);
    return text;
  }, [note.content]);

  const tocHeadings = useMemo(() => extractHeadings(sanitizedContent), [sanitizedContent]);

  return (
    <div className="note-reader" style={{ fontFamily: FONTS.body }}>
      {/* ── UDEMY-STYLE DARK TOP UTILITY BAR ── */}
      <header
        className="note-reader-header flex items-center justify-between gap-3 flex-wrap relative"
        style={{ flexShrink: 0 }}
      >
        {/* Scroll progress bar along bottom border */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            height: 3,
            width: `${scrollProgress}%`,
            background: T.primary,
            transition: 'width 0.1s ease-out',
          }}
        />

        {/* Left: Brand + Back + Toggle Syllabus */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="hidden sm:flex items-center gap-2 pr-3" style={{ borderRight: '1px solid rgba(255,255,255,0.14)' }}>
            <span
              style={{
                width: 28,
                height: 28,
                borderRadius: 7,
                background: T.primary,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
              }}
            >
              <GraduationCap size={16} />
            </span>
            <span style={{ fontFamily: FONTS.heading, fontWeight: 800, fontSize: 15, color: '#ffffff' }}>
              DevAtlas
            </span>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="da-btn da-btn-dark-ghost da-btn-sm"
          >
            <ArrowLeft size={14} />
            <span>Back to {domain.label}</span>
          </button>

          <button
            type="button"
            onClick={() => setSyllabusOpen(v => !v)}
            className="da-btn da-btn-dark-ghost da-btn-sm"
            style={{ background: syllabusOpen ? 'rgba(255,255,255,0.16)' : 'transparent' }}
            title="Toggle syllabus sidebar"
          >
            <PanelLeft size={15} />
            <span className="hidden md:inline">Curriculum</span>
          </button>

          <span className="hidden lg:inline truncate" style={{ fontSize: 13, color: '#d1d5db', fontWeight: 500 }}>
            {domain.label} › Lesson {indexMeta?.num || '01'} of {String(indexMeta?.total || 1).padStart(2, '0')}
          </span>
        </div>

        {/* Right: Progress + Font + Copy + Edit/Save */}
        <div className="flex items-center gap-2 flex-wrap">
          <div
            className="hidden md:inline-flex items-center gap-2"
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: '#d1d5db',
              padding: '4px 10px',
              borderRadius: 999,
              background: 'rgba(255,255,255,0.08)',
            }}
          >
            <CheckCircle2 size={14} color="#34d399" />
            <span>{coursePct}% complete</span>
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              background: 'rgba(255,255,255,0.08)',
              borderRadius: 7,
              padding: 2,
            }}
          >
            {[
              { id: 'compact', label: 'A-' },
              { id: 'normal', label: 'A' },
              { id: 'large', label: 'A+' },
            ].map(sz => (
              <button
                key={sz.id}
                type="button"
                onClick={() => setFontSizeLevel(sz.id)}
                style={{
                  padding: '4px 8px',
                  fontSize: 11.5,
                  fontWeight: fontSizeLevel === sz.id ? 700 : 500,
                  border: 'none',
                  borderRadius: 5,
                  cursor: 'pointer',
                  background: fontSizeLevel === sz.id ? 'rgba(255,255,255,0.18)' : 'transparent',
                  color: fontSizeLevel === sz.id ? '#ffffff' : '#9ca3af',
                }}
              >
                {sz.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopyNote}
            className="da-btn da-btn-dark-ghost da-btn-sm"
            style={{ color: copied ? '#34d399' : '#f3f4f6' }}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>

          {canEdit &&
            (editing ? (
              <>
                <button
                  type="button"
                  onClick={handleSave}
                  className="da-btn da-btn-success da-btn-sm"
                >
                  <Save size={14} />
                  <span>Save Lesson</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetDrafts();
                    setEditing(false);
                  }}
                  className="da-btn da-btn-dark-ghost da-btn-sm"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="da-btn da-btn-primary da-btn-sm"
              >
                <Pencil size={13} />
                <span>Edit Lesson</span>
              </button>
            ))}

          {canEdit && onDeleteNote && !editing && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm(`Delete "${title}"?`)) onDeleteNote();
              }}
              style={{
                background: 'rgba(239, 68, 68, 0.14)',
                border: '1px solid rgba(239, 68, 68, 0.25)',
                color: '#fca5a5',
                borderRadius: 7,
                padding: '6px 9px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
              }}
              title="Delete this lesson"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </header>

      {/* ── SPLIT-PANE COURSE PLAYER BODY ── */}
      <div className="course-player-layout">
        {syllabusOpen && (
          <div
            className="course-player-backdrop"
            onClick={() => setSyllabusOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* LEFT COLLAPSIBLE SYLLABUS SIDEBAR */}
        {syllabusOpen && (
          <aside className="course-player-syllabus">
            <div style={{ padding: '16px 18px', borderBottom: `1px solid ${T.border}` }}>
              <div className="flex items-center justify-between mb-1.5">
                <span style={{ fontFamily: FONTS.heading, fontSize: 14, fontWeight: 700, color: T.text }}>
                  Course Content
                </span>
                <span style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 600, color: T.muted }}>
                  {courseDoneCount}/{courseNotes.length || 1}
                </span>
              </div>
              <div style={{ height: 5, background: T.surface2, borderRadius: 999, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${coursePct}%`,
                    height: '100%',
                    background: coursePct === 100 ? T.green : T.primary,
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {syllabusModules.map(mod => {
                const isCollapsed = Boolean(collapsedModules[mod.id]);
                return (
                  <div key={mod.id} style={{ borderBottom: `1px solid ${T.surface2}` }}>
                    <button
                      type="button"
                      onClick={() =>
                        setCollapsedModules(prev => ({ ...prev, [mod.id]: !prev[mod.id] }))
                      }
                      className="w-full flex items-center justify-between gap-2 text-left"
                      style={{
                        padding: '11px 16px',
                        background: '#fafbfc',
                        border: 'none',
                        cursor: 'pointer',
                        fontFamily: FONTS.heading,
                        fontSize: 12.5,
                        fontWeight: 700,
                        color: T.text,
                      }}
                    >
                      <span className="truncate">{mod.title}</span>
                      {isCollapsed ? <ChevronRight size={15} color={T.muted} /> : <ChevronDown size={15} color={T.muted} />}
                    </button>

                    {!isCollapsed &&
                      mod.items.map((item, idx) => {
                        const isActive = String(item.id) === String(note.id);
                        const mins = estimateMinutes(item.content || item.preview);
                        return (
                          <button
                            key={item.id || idx}
                            type="button"
                            onClick={() => {
                              onSelectNote?.(item);
                              if (typeof window !== 'undefined' && window.innerWidth <= 960) {
                                setSyllabusOpen(false);
                              }
                            }}
                            className="w-full flex items-start gap-2.5 text-left"
                            style={{
                              padding: '10px 16px',
                              border: 'none',
                              borderLeft: isActive ? `3px solid ${T.primary}` : '3px solid transparent',
                              background: isActive ? '#eff6ff' : 'transparent',
                              cursor: 'pointer',
                              transition: 'background 0.14s ease',
                            }}
                            onMouseEnter={e => {
                              if (!isActive) e.currentTarget.style.background = '#f8fafc';
                            }}
                            onMouseLeave={e => {
                              if (!isActive) e.currentTarget.style.background = 'transparent';
                            }}
                          >
                            <span style={{ marginTop: 2, flexShrink: 0 }}>
                              <StatusIcon status={item.status} size={14} />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div
                                style={{
                                  fontSize: 12.5,
                                  fontWeight: isActive ? 700 : 500,
                                  color: isActive ? T.primary : T.text,
                                  lineHeight: 1.35,
                                }}
                              >
                                {String(idx + 1).padStart(2, '0')}. {formatTopicTitle(item.topic)}
                              </div>
                              <div
                                className="inline-flex items-center gap-1 mt-1"
                                style={{ fontSize: 11, color: T.muted }}
                              >
                                <Clock size={11} />
                                <span>{mins} min</span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                  </div>
                );
              })}
            </div>
          </aside>
        )}

        {/* RIGHT MAIN PLAYER COLUMN */}
        <div className="course-player-main">
          <div ref={containerRef} className="course-player-scroll">
            <div className="flex items-start justify-center gap-8" style={{ maxWidth: 1080, margin: '0 auto' }}>
              {/* MAIN READING ARTICLE CARD */}
              <article className="course-player-article">
                {/* Eyebrow */}
                <div className="flex items-center gap-2 text-xs mb-3" style={{ color: T.primary, fontWeight: 600 }}>
                  <BookOpen size={14} />
                  <span>{domain.label}</span>
                  <span style={{ color: T.dim }}>·</span>
                  <span style={{ color: T.muted }}>
                    Lesson {indexMeta?.num || '01'} of {String(indexMeta?.total || 1).padStart(2, '0')}
                  </span>
                </div>

                {editing && canEdit ? (
                  <NoteMetaEditor
                    topic={draftTopic}
                    preview={draftPreview}
                    tags={draftTags}
                    status={draftStatus}
                    onTopicChange={setDraftTopic}
                    onPreviewChange={setDraftPreview}
                    onTagsChange={setDraftTags}
                    onStatusChange={setDraftStatus}
                  />
                ) : (
                  <>
                    <h1
                      className="note-reader-title"
                      style={{
                        fontFamily: FONTS.heading,
                        fontSize: 30,
                        fontWeight: 800,
                        color: '#111827',
                        lineHeight: 1.22,
                        margin: '0 0 16px',
                        letterSpacing: '-0.02em',
                      }}
                    >
                      {title}
                    </h1>

                    {/* Metadata strip */}
                    <div className="flex flex-wrap items-center gap-2 mb-6">
                      {(note.tags || []).map(tag => (
                        <span
                          key={tag}
                          style={{
                            fontSize: 11.5,
                            fontWeight: 500,
                            padding: '3px 10px',
                            background: T.surface2,
                            border: `1px solid ${T.border}`,
                            borderRadius: 999,
                            color: '#4b5563',
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                      <span className="inline-flex items-center gap-1" style={{ fontSize: 12, color: T.muted, marginLeft: 4 }}>
                        <Clock size={13} /> {readMinutes} min read
                      </span>
                      <span style={{ fontSize: 12, color: T.dim }}>·</span>
                      <span style={{ fontSize: 12, color: T.muted }}>{wordCount} words</span>
                      <span style={{ fontSize: 11.5, color: T.dim, marginLeft: 'auto' }}>
                        Updated {note.updatedAt || 'Recently'}
                      </span>
                    </div>

                    {/* Key Takeaway Callout */}
                    {note.preview && (
                      <div
                        style={{
                          background: '#eff6ff',
                          border: '1px solid #bfdbfe',
                          borderRadius: 10,
                          padding: '14px 18px',
                          marginBottom: 26,
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 12,
                        }}
                      >
                        <Lightbulb size={18} color={T.primary} style={{ flexShrink: 0, marginTop: 2 }} />
                        <div>
                          <div
                            style={{
                              fontFamily: FONTS.heading,
                              fontSize: 12,
                              fontWeight: 700,
                              color: T.primary,
                              textTransform: 'uppercase',
                              letterSpacing: '0.04em',
                              marginBottom: 3,
                            }}
                          >
                            Key Takeaway
                          </div>
                          <div style={{ fontSize: 14.5, color: '#1e3a8a', lineHeight: 1.55, fontWeight: 500 }}>
                            {note.preview}
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* Images */}
                {editing ? (
                  <NoteImageEditor images={draftImages} onChange={setDraftImages} />
                ) : hasImages ? (
                  <div style={{ marginBottom: 24 }}>
                    <NoteImageGallery images={note.images} onImageClick={setLightboxUrl} />
                  </div>
                ) : null}

                {/* Body / Editor */}
                {editing ? (
                  <div>
                    <NoteFormatToolbar
                      textareaRef={textareaRef}
                      onChange={val => {
                        setDraftContent(val);
                        autoResize();
                      }}
                    />
                    <div
                      className="flex items-center justify-between gap-2 flex-wrap"
                      style={{
                        background: '#f8fafc',
                        borderLeft: `1px solid ${T.border}`,
                        borderRight: `1px solid ${T.border}`,
                        padding: '6px 12px',
                      }}
                    >
                      <button
                        type="button"
                        onClick={resetDrafts}
                        className="inline-flex items-center gap-1"
                        style={{
                          fontFamily: FONTS.mono,
                          fontSize: 11,
                          padding: '4px 10px',
                          borderRadius: 6,
                          border: `1px solid ${T.border2}`,
                          background: '#ffffff',
                          color: T.muted,
                          cursor: 'pointer',
                        }}
                      >
                        <RotateCcw size={12} /> Reset draft
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowPreview(v => !v)}
                        className="inline-flex items-center gap-1"
                        style={{
                          fontFamily: FONTS.mono,
                          fontSize: 11,
                          padding: '4px 10px',
                          borderRadius: 6,
                          border: `1px solid ${T.border}`,
                          background: showPreview ? '#eff6ff' : '#ffffff',
                          color: showPreview ? T.primary : T.muted,
                          cursor: 'pointer',
                        }}
                      >
                        {showPreview ? <Eye size={12} /> : <EyeOff size={12} />}
                        <span>{showPreview ? 'Preview on' : 'Preview off'}</span>
                      </button>
                    </div>
                    <textarea
                      ref={textareaRef}
                      value={draftContent}
                      onChange={e => {
                        setDraftContent(e.target.value);
                        autoResize();
                      }}
                      placeholder={'# Section heading\n## Subheading\n\nWrite your detailed notes, code blocks, and examples here...'}
                      style={{
                        width: '100%',
                        background: '#ffffff',
                        border: `1px solid ${T.border2}`,
                        borderRadius: showPreview ? 0 : '0 0 12px 12px',
                        borderTop: 'none',
                        color: T.text,
                        fontSize: 14,
                        lineHeight: 1.7,
                        padding: '18px 20px',
                        outline: 'none',
                        resize: 'vertical',
                        minHeight: 280,
                        fontFamily: FONTS.mono,
                        boxSizing: 'border-box',
                      }}
                    />
                    {showPreview && (
                      <div
                        style={{
                          background: '#ffffff',
                          border: `1px solid ${T.border2}`,
                          borderTop: `1px dashed ${T.border}`,
                          borderRadius: '0 0 12px 12px',
                          padding: '24px 28px',
                          minHeight: 120,
                        }}
                      >
                        <div
                          style={{
                            fontFamily: FONTS.mono,
                            fontSize: 10.5,
                            color: T.dim,
                            letterSpacing: '0.08em',
                            marginBottom: 14,
                            fontWeight: 700,
                          }}
                        >
                          LIVE PREVIEW
                        </div>
                        <NoteFormattedContent content={draftContent} />
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={{ fontSize: contentFontSize, lineHeight: 1.75, color: '#1f2937' }}>
                    <NoteFormattedContent content={sanitizedContent} />
                  </div>
                )}
              </article>

              {/* RIGHT MARGIN "ON THIS PAGE" OUTLINE */}
              {!editing && tocHeadings.length > 0 && (
                <aside className="course-player-toc">
                  <div
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 10.5,
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      color: T.muted,
                      marginBottom: 10,
                    }}
                  >
                    On This Page
                  </div>
                  <div style={{ borderLeft: `2px solid ${T.border}`, paddingLeft: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {tocHeadings.map((h, i) => (
                      <div
                        key={`${h.text}-${i}`}
                        style={{
                          fontSize: 12.5,
                          fontWeight: h.level === 1 ? 600 : 500,
                          color: i === 0 ? T.primary : T.muted,
                          paddingLeft: (h.level - 1) * 10,
                          lineHeight: 1.35,
                        }}
                      >
                        {h.text}
                      </div>
                    ))}
                  </div>
                </aside>
              )}
            </div>
          </div>

          {/* ── STICKY BOTTOM LESSON NAVIGATION BAR ── */}
          <footer className="course-player-footer">
            <button
              type="button"
              onClick={onPrev}
              disabled={!indexMeta?.hasPrev}
              className="da-btn da-btn-secondary"
              title={prevNote ? formatTopicTitle(prevNote.topic) : undefined}
            >
              <ArrowLeft size={15} />
              <span>Previous Lesson</span>
            </button>

            <button
              type="button"
              onClick={handleStatusCycle}
              title="Click to cycle status"
              className={`da-pill ${s.pillClass}`}
              style={{ cursor: 'pointer', fontSize: 12.5, padding: '6px 14px' }}
            >
              <StatusIcon status={note.status} size={14} />
              <span>{s.label}</span>
            </button>

            <button
              type="button"
              onClick={onCompleteAndNext || onNext}
              className="da-btn da-btn-primary"
              title={nextNote ? `Next: ${formatTopicTitle(nextNote.topic)}` : 'Mark complete & return to syllabus'}
            >
              <span>{nextNote ? 'Complete and Continue' : 'Complete & Finish'}</span>
              <ArrowRight size={15} />
            </button>
          </footer>
        </div>
      </div>

      <ImageLightbox url={lightboxUrl} onClose={() => setLightboxUrl(null)} />
    </div>
  );
}
