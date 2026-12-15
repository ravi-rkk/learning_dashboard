import { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  X,
  List,
  LayoutGrid,
  Table2,
  Clock,
  CheckCircle2,
  Circle,
  PlayCircle,
  BookOpen,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronRight,
  Image as ImageIcon,
  Check,
} from 'lucide-react';
import { T, FONTS } from '../tokens';
import { normalizeImages } from './NoteReferenceImages';
import { formatTopicTitle } from '../utils/formatTopicTitle';

function estimateReadTime(text = '') {
  const words = (text || '').trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 160));
  return `${minutes} min read`;
}

const STATUS_META = {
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

const FILTER_OPTIONS = [
  { key: 'all', label: 'All' },
  { key: 'Pending', label: 'Not Started' },
  { key: 'In Progress', label: 'In Progress' },
  { key: 'Complete', label: 'Completed' },
];

function StatusIcon({ status, size = 13 }) {
  if (status === 'Complete') return <CheckCircle2 size={size} strokeWidth={2.2} />;
  if (status === 'In Progress') return <PlayCircle size={size} strokeWidth={2.2} />;
  return <Circle size={size} strokeWidth={2} />;
}

const inputBase = {
  background: T.surface2,
  border: `1px solid ${T.border2}`,
  color: T.text,
  borderRadius: 8,
  padding: '6px 10px',
  fontSize: 13,
  outline: 'none',
  width: '100%',
  fontFamily: FONTS.body,
};

function EditInput({ value, onChange, placeholder }) {
  return (
    <input
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      style={inputBase}
      onFocus={e => {
        e.target.style.borderColor = T.primary;
        e.target.style.boxShadow = '0 0 0 2px rgba(0, 86, 210, 0.14)';
      }}
      onBlur={e => {
        e.target.style.borderColor = T.border2;
        e.target.style.boxShadow = 'none';
      }}
    />
  );
}

/* ─── Collapsible Syllabus Module Group ─── */
function SyllabusModule({
  title,
  items,
  defaultOpen = true,
  onSelectNote,
  onEditNote,
  onToggleStatus,
  canEdit,
}) {
  const [open, setOpen] = useState(defaultOpen);
  const doneCount = items.filter(n => n.status === 'Complete').length;

  return (
    <div
      style={{
        background: T.surface,
        border: `1px solid ${T.border}`,
        borderRadius: 12,
        overflow: 'hidden',
        marginBottom: 16,
        boxShadow: '0 1px 2px rgba(15, 23, 42, 0.03)',
      }}
    >
      {/* Module Header */}
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between gap-3 text-left"
        style={{
          padding: '15px 20px',
          background: '#fafbfc',
          border: 'none',
          borderBottom: open ? `1px solid ${T.border}` : 'none',
          cursor: 'pointer',
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span style={{ color: T.muted, display: 'flex', alignItems: 'center' }}>
            {open ? <ChevronDown size={17} /> : <ChevronRight size={17} />}
          </span>
          <span
            style={{
              fontFamily: FONTS.heading,
              fontSize: 15,
              fontWeight: 700,
              color: T.text,
            }}
          >
            {title}
          </span>
        </div>

        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: 11,
            fontWeight: 600,
            color: doneCount === items.length && items.length > 0 ? T.green : T.muted,
            background: '#ffffff',
            border: `1px solid ${T.border}`,
            borderRadius: 999,
            padding: '3px 10px',
            whiteSpace: 'nowrap',
          }}
        >
          {doneCount} of {items.length} lessons complete
        </span>
      </button>

      {/* Lesson Rows */}
      {open && (
        <div>
          {items.map((note, idx) => {
            const s = STATUS_META[note.status] || STATUS_META.Pending;
            const num = String(idx + 1).padStart(2, '0');
            const titleText = formatTopicTitle(note.topic);
            const readTime = estimateReadTime(note.content || note.preview);
            const imageCount = normalizeImages(note.images).length;

            return (
              <div
                key={note.id || idx}
                onClick={() => onSelectNote(note)}
                className="notes-syllabus-row flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                style={{
                  borderBottom: idx < items.length - 1 ? `1px solid ${T.surface2}` : 'none',
                  cursor: 'pointer',
                  transition: 'background 0.14s ease',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                {/* Left: Number + Title + Tags */}
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      border: `1px solid ${T.border2}`,
                      background: note.status === 'Complete' ? '#ecfdf5' : '#ffffff',
                      color: note.status === 'Complete' ? T.green : T.muted,
                      fontFamily: FONTS.mono,
                      fontSize: 11,
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {num}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div
                      style={{
                        fontFamily: FONTS.heading,
                        fontSize: 14.5,
                        fontWeight: 600,
                        color: T.text,
                        lineHeight: 1.35,
                      }}
                    >
                      {titleText}
                    </div>
                    {note.preview && (
                      <div
                        style={{
                          fontSize: 12.5,
                          color: T.muted,
                          marginTop: 2,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {note.preview}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Tags, Read Time, Status Pill, Actions */}
                <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap flex-shrink-0 pl-10 sm:pl-0">
                  <div className="hidden md:flex items-center gap-1.5">
                    {(note.tags || []).slice(0, 2).map(tag => (
                      <span
                        key={tag}
                        style={{
                          fontFamily: FONTS.body,
                          fontSize: 11,
                          fontWeight: 500,
                          padding: '2px 8px',
                          borderRadius: 6,
                          background: T.surface2,
                          color: '#4b5563',
                          border: `1px solid ${T.border}`,
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {imageCount > 0 && (
                    <span
                      className="inline-flex items-center gap-1"
                      style={{ fontSize: 11.5, color: T.primary, fontWeight: 500 }}
                      title={`${imageCount} reference image(s)`}
                    >
                      <ImageIcon size={13} />
                      <span>{imageCount}</span>
                    </span>
                  )}

                  <span
                    className="inline-flex items-center gap-1"
                    style={{
                      fontSize: 12,
                      color: T.muted,
                      whiteSpace: 'nowrap',
                      minWidth: 78,
                    }}
                  >
                    <Clock size={13} />
                    <span>{readTime}</span>
                  </span>

                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      onToggleStatus?.(note);
                    }}
                    title="Click to cycle status"
                    className={`da-pill ${s.pillClass}`}
                    style={{ cursor: 'pointer' }}
                  >
                    <StatusIcon status={note.status} size={13} />
                    <span>{s.label}</span>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation();
                        onSelectNote(note);
                      }}
                      className="da-btn da-btn-ghost da-btn-sm"
                    >
                      <BookOpen size={14} />
                      <span>Read</span>
                    </button>

                    {canEdit && onEditNote && (
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          onEditNote(note);
                        }}
                        className="da-btn da-btn-ghost da-btn-sm"
                      >
                        <Pencil size={13} />
                        <span>Edit</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ─── Card Grid Item ─── */
function NoteCard({ note, index, onView, onEdit, canEdit, editMode, onDeleteNote, onToggleStatus }) {
  const s = STATUS_META[note.status] || STATUS_META.Pending;
  const num = String(index + 1).padStart(2, '0');
  const thumbs = normalizeImages(note.images);
  const thumbUrl = thumbs[0]?.url;
  const title = formatTopicTitle(note.topic);
  const readTime = estimateReadTime(note.content || note.preview);

  return (
    <div
      className="flex flex-col justify-between"
      style={{
        background: T.surface,
        border: `1px solid ${T.border}`,
        borderRadius: 12,
        padding: '18px 20px',
        transition: 'transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease',
        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.03)',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = '#cbd5e1';
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = '0 10px 24px -8px rgba(15, 23, 42, 0.08)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = T.border;
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 1px 3px rgba(15, 23, 42, 0.03)';
      }}
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 11,
              fontWeight: 700,
              color: T.muted,
              background: T.surface2,
              borderRadius: 6,
              padding: '2px 8px',
            }}
          >
            Lesson {num}
          </span>
          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              onToggleStatus?.(note);
            }}
            className={`da-pill ${s.pillClass}`}
            style={{ cursor: 'pointer', fontSize: 11, padding: '3px 9px' }}
          >
            <StatusIcon status={note.status} size={12} />
            <span>{s.label}</span>
          </button>
        </div>

        <div
          onClick={() => onView(note)}
          style={{
            fontFamily: FONTS.heading,
            fontSize: 15.5,
            fontWeight: 700,
            color: T.text,
            marginBottom: 8,
            lineHeight: 1.35,
            cursor: 'pointer',
          }}
        >
          {title}
        </div>

        {thumbUrl && (
          <div style={{ marginBottom: 10, borderRadius: 8, overflow: 'hidden', border: `1px solid ${T.border}` }}>
            <img src={thumbUrl} alt="" style={{ width: '100%', height: 110, objectFit: 'cover', display: 'block' }} />
          </div>
        )}

        <p
          style={{
            fontSize: 12.5,
            color: T.muted,
            lineHeight: 1.55,
            margin: '0 0 12px',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {note.preview || 'Click to open full study notes and examples.'}
        </p>

        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          <span className="inline-flex items-center gap-1" style={{ fontSize: 11, color: T.muted }}>
            <Clock size={12} /> {readTime}
          </span>
          {(note.tags || []).slice(0, 3).map(tag => (
            <span
              key={tag}
              style={{
                fontSize: 10.5,
                padding: '2px 7px',
                borderRadius: 6,
                background: T.surface2,
                color: '#4b5563',
                border: `1px solid ${T.border}`,
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div
        className="flex items-center justify-between pt-3"
        style={{ borderTop: `1px solid ${T.surface2}` }}
      >
        <button
          type="button"
          onClick={() => onView(note)}
          style={{
            background: 'none',
            border: 'none',
            color: T.primary,
            fontSize: 12.5,
            fontWeight: 600,
            cursor: 'pointer',
            padding: 0,
          }}
        >
          Open Lesson →
        </button>

        <div className="flex items-center gap-1.5">
          {canEdit && onEdit && (
            <button
              type="button"
              onClick={() => onEdit(note)}
              className="da-btn da-btn-secondary da-btn-sm"
            >
              <Pencil size={12} /> Edit
            </button>
          )}
          {canEdit && editMode && onDeleteNote && (
            <button
              type="button"
              onClick={() => onDeleteNote(note.id)}
              className="da-btn da-btn-danger-soft da-btn-sm"
              title="Delete lesson"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Admin Inline Table ─── */
function NotesTable({ notes, editMode, onOpenDrawer, onPatchNote, onDeleteNote, onToggleStatus }) {
  return (
    <div
      className="table-scroll"
      style={{
        background: T.surface,
        border: `1px solid ${T.border}`,
        borderRadius: 12,
        overflow: 'hidden',
      }}
    >
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: '#fafbfc', borderBottom: `1px solid ${T.border}` }}>
            {['#', 'Lesson Topic', 'Tags', 'Status', 'Read Time', ...(editMode ? ['Delete'] : [])].map(h => (
              <th
                key={h}
                style={{
                  padding: '12px 16px',
                  textAlign: 'left',
                  fontFamily: FONTS.mono,
                  fontSize: 11,
                  fontWeight: 700,
                  color: T.muted,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {notes.map((n, idx) => {
            const s = STATUS_META[n.status] || STATUS_META.Pending;
            const title = formatTopicTitle(n.topic);
            const readTime = estimateReadTime(n.content || n.preview);
            return (
              <tr key={n.id || idx} style={{ borderBottom: `1px solid ${T.surface2}` }}>
                <td style={{ padding: '12px 16px', fontFamily: FONTS.mono, fontSize: 12, color: T.muted }}>
                  {String(idx + 1).padStart(2, '0')}
                </td>
                <td style={{ padding: '12px 16px', minWidth: 220 }}>
                  {editMode ? (
                    <EditInput
                      value={n.topic}
                      placeholder="Topic title…"
                      onChange={val => onPatchNote(n.id, 'topic', val)}
                    />
                  ) : (
                    <span
                      onClick={() => onOpenDrawer(n)}
                      style={{ fontWeight: 600, fontSize: 13.5, color: T.text, cursor: 'pointer' }}
                    >
                      {title}
                    </span>
                  )}
                </td>
                <td style={{ padding: '12px 16px', minWidth: 160 }}>
                  {editMode ? (
                    <EditInput
                      value={(n.tags || []).join(', ')}
                      placeholder="tag1, tag2…"
                      onChange={val =>
                        onPatchNote(
                          n.id,
                          'tags',
                          val.split(',').map(t => t.trim()).filter(Boolean)
                        )
                      }
                    />
                  ) : (
                    <div className="flex flex-wrap gap-1">
                      {(n.tags || []).map(t => (
                        <span
                          key={t}
                          style={{
                            fontSize: 11,
                            padding: '2px 7px',
                            borderRadius: 5,
                            background: T.surface2,
                            color: '#4b5563',
                          }}
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <button
                    type="button"
                    onClick={() => onToggleStatus?.(n)}
                    className={`da-pill ${s.pillClass}`}
                    style={{ cursor: 'pointer' }}
                  >
                    <StatusIcon status={n.status} size={12} />
                    <span>{s.label}</span>
                  </button>
                </td>
                <td style={{ padding: '12px 16px', fontSize: 12, color: T.muted }}>{readTime}</td>
                {editMode && (
                  <td style={{ padding: '12px 16px' }}>
                    <button
                      type="button"
                      onClick={() => onDeleteNote?.(n.id)}
                      style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', padding: 4 }}
                      title="Delete Lesson"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function NotesView({
  domain,
  stackMeta,
  selectedStack,
  onSelectStack,
  availableStacks = [],
  allDomNotes = [],
  notes = [],
  canEdit = false,
  editMode = false,
  onToggleEdit,
  onAddNote,
  onViewNote,
  onEditNote,
  onPatchNote,
  onDeleteNote,
}) {
  const [viewMode, setViewMode] = useState('index'); // 'index' | 'cards' | 'table'
  const [activeFilter, setActiveFilter] = useState('all');
  const [notebookSearch, setNotebookSearch] = useState('');

  const completed = notes.filter(n => n.status === 'Complete').length;
  const inProgress = notes.filter(n => n.status === 'In Progress').length;
  const pending = notes.filter(n => n.status === 'Pending').length;
  const completionRate = notes.length ? Math.round((completed / notes.length) * 100) : 0;

  const counts = useMemo(
    () => ({
      all: notes.length,
      Complete: completed,
      'In Progress': inProgress,
      Pending: pending,
    }),
    [notes.length, completed, inProgress, pending]
  );

  const filteredNotes = useMemo(() => {
    return notes
      .filter(n => (activeFilter === 'all' ? true : n.status === activeFilter))
      .filter(n => {
        if (!notebookSearch.trim()) return true;
        const q = notebookSearch.toLowerCase();
        return (
          (n.topic || '').toLowerCase().includes(q) ||
          (n.preview || '').toLowerCase().includes(q) ||
          (n.tags || []).some(t => t.toLowerCase().includes(q))
        );
      });
  }, [notes, activeFilter, notebookSearch]);

  // Group into Coursera-style modules
  const moduleGroups = useMemo(() => {
    if (availableStacks.length > 0 && !selectedStack) {
      const grouped = [];
      availableStacks.forEach((stk, i) => {
        const list = filteredNotes.filter(n => (n.stack || 'react') === stk.id);
        if (list.length > 0) {
          grouped.push({
            id: stk.id,
            title: `Module ${i + 1}: ${stk.label}`,
            items: list,
          });
        }
      });
      return grouped;
    }

    if (filteredNotes.length <= 8) {
      return [{ id: 'core', title: `Module 1: ${stackMeta?.label || domain.label} Curriculum`, items: filteredNotes }];
    }

    const mid = Math.ceil(filteredNotes.length / 2);
    return [
      {
        id: 'm1',
        title: `Module 1: ${stackMeta?.label || domain.label} Fundamentals`,
        items: filteredNotes.slice(0, mid),
      },
      {
        id: 'm2',
        title: `Module 2: Advanced Patterns & Deep Dives`,
        items: filteredNotes.slice(mid),
      },
    ];
  }, [availableStacks, selectedStack, filteredNotes, stackMeta, domain.label]);

  const handleToggleStatus = note => {
    const nextStatus = STATUS_CYCLE[note.status] || 'In Progress';
    onPatchNote?.(note.id, 'status', nextStatus);
  };

  return (
    <div className="notes-view-root" style={{ width: '100%', maxWidth: 1180, margin: '0 auto', paddingBottom: 40 }}>
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs mb-3" style={{ color: T.muted, fontWeight: 500 }}>
        <span>Learning Tracks</span>
        <span>/</span>
        <span style={{ color: T.text, fontWeight: 600 }}>{domain.label}</span>
        {stackMeta && (
          <>
            <span>/</span>
            <span style={{ color: T.primary, fontWeight: 600 }}>{stackMeta.label}</span>
          </>
        )}
      </div>

      {/* ── COURSE HEADER CARD ── */}
      <div className="notes-header-card">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-5">
          <div>
            <h1
              style={{
                fontFamily: FONTS.heading,
                fontSize: 24,
                fontWeight: 800,
                color: T.text,
                margin: '0 0 4px',
                letterSpacing: '-0.02em',
              }}
            >
              {stackMeta ? `${stackMeta.label} (${domain.label})` : `${domain.label} Development`}
            </h1>
            <p style={{ fontSize: 13.5, color: T.muted, margin: 0 }}>
              {stackMeta?.description || domain.subtitle || 'Structured lessons, examples, and interview notes.'}
            </p>
          </div>

          {canEdit && (
            <div className="flex items-center gap-2.5 flex-shrink-0">
              <button
                type="button"
                onClick={onToggleEdit}
                className={`da-btn ${editMode ? 'da-btn-success-soft' : 'da-btn-secondary'}`}
              >
                {editMode ? <Check size={14} /> : <Pencil size={14} />}
                <span>{editMode ? 'Done Editing' : 'Quick Edit'}</span>
              </button>

              <button
                type="button"
                onClick={onAddNote}
                className="da-btn da-btn-primary"
              >
                <Plus size={15} />
                <span>New Lesson</span>
              </button>
            </div>
          )}
        </div>

        {/* Overall Track Progress */}
        <div className="mb-5">
          <div className="flex items-center justify-between text-xs mb-2">
            <span style={{ fontWeight: 600, color: T.text }}>
              {completed} of {notes.length} lessons complete ({completionRate}%)
            </span>
            <span style={{ color: T.muted }}>
              {inProgress} in progress · {pending} not started
            </span>
          </div>
          <div className="da-progress-track">
            <div
              className={`da-progress-fill ${completionRate === 100 && notes.length > 0 ? 'is-complete' : ''}`}
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>

        {/* Inline Stack Tabs (Full Stack) */}
        {availableStacks.length > 0 && onSelectStack ? (
          <div
            className="flex items-center gap-6 overflow-x-auto"
            style={{ borderTop: `1px solid ${T.surface2}`, paddingTop: 2 }}
          >
            <button
              type="button"
              onClick={() => onSelectStack(null)}
              style={{
                background: 'none',
                border: 'none',
                borderBottom: !selectedStack ? `2px solid ${T.primary}` : '2px solid transparent',
                padding: '12px 2px',
                fontSize: 13,
                fontWeight: !selectedStack ? 700 : 500,
                color: !selectedStack ? T.primary : T.muted,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              All ({allDomNotes.length})
            </button>

            {availableStacks.map(stk => {
              const active = stk.id === selectedStack;
              const count = allDomNotes.filter(n => (n.stack || 'react') === stk.id).length;
              return (
                <button
                  key={stk.id}
                  type="button"
                  onClick={() => onSelectStack(stk.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    borderBottom: active ? `2px solid ${T.primary}` : '2px solid transparent',
                    padding: '12px 2px',
                    fontSize: 13,
                    fontWeight: active ? 700 : 500,
                    color: active ? T.primary : T.muted,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {stk.label} ({count})
                </button>
              );
            })}
          </div>
        ) : (
          <div style={{ height: 20 }} />
        )}
      </div>

      {/* ── TOOLBAR: Status Pills + Topic Search + List/Grid/Table Toggle ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2 flex-wrap">
          {FILTER_OPTIONS.map(({ key, label }) => {
            const isActive = activeFilter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveFilter(key)}
                style={{
                  fontSize: 12.5,
                  fontWeight: isActive ? 600 : 500,
                  borderRadius: 999,
                  padding: '6px 14px',
                  cursor: 'pointer',
                  background: isActive ? '#111827' : '#ffffff',
                  border: `1px solid ${isActive ? '#111827' : T.border}`,
                  color: isActive ? '#ffffff' : '#4b5563',
                  transition: 'all 0.15s ease',
                }}
              >
                {label} ({counts[key]})
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          {/* Topic filter */}
          <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: 260 }}>
            <Search
              size={14}
              color={T.dim}
              style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
            />
            <input
              type="text"
              value={notebookSearch}
              onChange={e => setNotebookSearch(e.target.value)}
              placeholder="Filter lessons..."
              style={{
                width: '100%',
                padding: '7px 28px 7px 32px',
                borderRadius: 8,
                border: `1px solid ${notebookSearch ? T.primary : T.border}`,
                background: '#ffffff',
                fontSize: 12.5,
                color: T.text,
                outline: 'none',
              }}
            />
            {notebookSearch && (
              <button
                type="button"
                onClick={() => setNotebookSearch('')}
                style={{
                  position: 'absolute',
                  right: 8,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: T.dim,
                  cursor: 'pointer',
                  display: 'flex',
                  padding: 2,
                }}
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Segmented View Toggle */}
          <div
            style={{
              display: 'inline-flex',
              background: '#ffffff',
              border: `1px solid ${T.border}`,
              borderRadius: 8,
              padding: 3,
            }}
          >
            {[
              { key: 'index', label: 'List', icon: <List size={14} /> },
              { key: 'cards', label: 'Grid', icon: <LayoutGrid size={14} /> },
              { key: 'table', label: 'Table', icon: <Table2 size={14} /> },
            ].map(({ key, label, icon }) => {
              const active = viewMode === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setViewMode(key)}
                  className="inline-flex items-center gap-1.5"
                  style={{
                    fontSize: 12,
                    fontWeight: active ? 600 : 500,
                    padding: '5px 10px',
                    borderRadius: 6,
                    border: 'none',
                    cursor: 'pointer',
                    background: active ? T.surface2 : 'transparent',
                    color: active ? T.text : T.muted,
                  }}
                >
                  {icon}
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── MAIN CONTENT ── */}
      {filteredNotes.length === 0 ? (
        <div
          style={{
            background: T.surface,
            border: `1px solid ${T.border}`,
            borderRadius: 12,
            padding: '56px 24px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontFamily: FONTS.heading, fontSize: 17, fontWeight: 700, color: T.text, marginBottom: 6 }}>
            No lessons match this filter
          </div>
          <div style={{ fontSize: 13.5, color: T.muted }}>
            Try clearing your search or switching status filters.
          </div>
        </div>
      ) : (
        <>
          {viewMode === 'index' &&
            moduleGroups.map((group, idx) => (
              <SyllabusModule
                key={group.id}
                title={group.title}
                items={group.items}
                defaultOpen={idx < 2 || Boolean(selectedStack) || Boolean(notebookSearch)}
                onSelectNote={onViewNote}
                onEditNote={onEditNote}
                onToggleStatus={handleToggleStatus}
                canEdit={canEdit}
              />
            ))}

          {viewMode === 'cards' && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredNotes.map((note, idx) => (
                <NoteCard
                  key={note.id || idx}
                  note={note}
                  index={idx}
                  onView={onViewNote}
                  onEdit={onEditNote}
                  canEdit={canEdit}
                  editMode={editMode}
                  onDeleteNote={onDeleteNote}
                  onToggleStatus={handleToggleStatus}
                />
              ))}
            </div>
          )}

          {viewMode === 'table' && (
            <NotesTable
              notes={filteredNotes}
              editMode={canEdit && editMode}
              onOpenDrawer={onViewNote}
              onPatchNote={onPatchNote}
              onDeleteNote={onDeleteNote}
              onToggleStatus={handleToggleStatus}
            />
          )}
        </>
      )}
    </div>
  );
}
