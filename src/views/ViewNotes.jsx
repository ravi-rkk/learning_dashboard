import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { DOMAINS, FULL_STACK_STACKS } from '../data';
import NotesView from '../components/NotesView';
import NoteReader from '../components/NoteReader';

const INDEX_STATUS_ORDER = ['Complete', 'In Progress', 'Pending'];

function buildIndexOrder(notes) {
  const ordered = [];
  INDEX_STATUS_ORDER.forEach(status => {
    notes.filter(n => n.status === status).forEach(n => ordered.push(n));
  });
  const indexed = new Set(ordered.map(n => n.id));
  notes.filter(n => !indexed.has(n.id)).forEach(n => ordered.push(n));
  return ordered;
}

export default function ViewNotes({ view, notes, setNotes, canEdit = false, pendingDrawerNote, clearPendingDrawer, domains = [] }) {
  const dom = domains.find(d => d.key === view) || domains[0] || DOMAINS[0];
  const slug = dom?.slug || 'full-stack';
  const isFullStack = view === 'notes-fs';
  const allDomNotes = (notes && notes[slug]) || [];

  const [editMode,       setEditMode]       = useState(false);
  const [readingNote,    setReadingNote]    = useState(() => {
    try {
      const saved = sessionStorage.getItem('devatlas-active-note');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed._slug === slug) {
          return allDomNotes.find(n => n.id === parsed.id) || parsed;
        }
      }
    } catch {}
    return null;
  });
  const [readerEditMode, setReaderEditMode] = useState(() => {
    return sessionStorage.getItem('devatlas-active-note-edit') === 'true';
  });
  const [selectedStack,  setSelectedStack]  = useState(null);

  useEffect(() => {
    if (readingNote) {
      sessionStorage.setItem('devatlas-active-note', JSON.stringify({ id: readingNote.id, _slug: slug }));
      sessionStorage.setItem('devatlas-active-note-edit', String(readerEditMode));
      try {
        localStorage.setItem('devatlas-last-note', JSON.stringify({ id: readingNote.id, slug }));
      } catch {
        /* ignore */
      }
    } else {
      sessionStorage.removeItem('devatlas-active-note');
      sessionStorage.removeItem('devatlas-active-note-edit');
    }
  }, [readingNote, readerEditMode, slug]);

  const stackMeta = isFullStack && selectedStack
    ? FULL_STACK_STACKS.find(s => s.id === selectedStack)
    : null;

  const domNotes = isFullStack && selectedStack
    ? allDomNotes.filter(n => (n.stack || 'react') === selectedStack)
    : allDomNotes;

  const indexOrder = buildIndexOrder(domNotes);

  useEffect(() => {
    // Only reset if view changes to a different tab after initial mount
    if (sessionStorage.getItem('devatlas-prev-view') !== view) {
      setReadingNote(null);
      setReaderEditMode(false);
      setEditMode(false);
      if (view !== 'notes-fs') setSelectedStack(null);
    }
    sessionStorage.setItem('devatlas-prev-view', view);
  }, [view]);

  useEffect(() => {
    if (!canEdit) {
      setEditMode(false);
      setReaderEditMode(false);
    }
  }, [canEdit]);

  /* Keep open reader in sync with saved notes (after save / refresh in parent state) */
  useEffect(() => {
    if (!readingNote || readerEditMode) return;
    const fresh = allDomNotes.find(n => n.id === readingNote.id);
    if (fresh && fresh !== readingNote) {
      setReadingNote(fresh);
    }
  }, [allDomNotes, readingNote, readerEditMode]);

  useEffect(() => {
    if (pendingDrawerNote) {
      if (pendingDrawerNote.stack) setSelectedStack(pendingDrawerNote.stack);
      setReadingNote(pendingDrawerNote);
      setReaderEditMode(false);
      clearPendingDrawer?.();
    }
  }, [pendingDrawerNote]); // eslint-disable-line

  const selectedIndex = readingNote
    ? indexOrder.findIndex(n => n.id === readingNote.id)
    : -1;

  const indexMeta = selectedIndex >= 0 ? {
    num:   String(selectedIndex + 1).padStart(2, '0'),
    total: indexOrder.length,
    hasPrev: selectedIndex > 0,
    hasNext: selectedIndex < indexOrder.length - 1,
  } : null;

  function openNote(note, startInEdit = false) {
    setReadingNote(note);
    setReaderEditMode(canEdit && startInEdit);
  }

  function closeReader() {
    setReadingNote(null);
    setReaderEditMode(false);
  }

  function saveNoteFields(noteId, fields) {
    if (!canEdit) return;

    const normalized = {
      ...fields,
      updatedAt: 'just now',
    };
    if ('images' in normalized) {
      normalized.images = Array.isArray(normalized.images) ? normalized.images : [];
    }

    const existing = allDomNotes.find(n => n.id === noteId);
    const savedNote = existing ? { ...existing, ...normalized } : null;

    setNotes(prev => ({
      ...prev,
      [slug]: (prev[slug] || []).map(n => (n.id !== noteId ? n : { ...n, ...normalized })),
    }));

    if (savedNote) {
      setReadingNote(savedNote);
    }
    setReaderEditMode(false);
  }

  function patchNote(noteId, field, val) {
    if (!canEdit && field !== 'status') return;
    setNotes(prev => ({
      ...prev,
      [slug]: (prev[slug] || []).map(n =>
        n.id !== noteId ? n : { ...n, [field]: val, updatedAt: 'just now' }
      ),
    }));
    if (readingNote?.id === noteId) {
      setReadingNote(prev => (prev ? { ...prev, [field]: val, updatedAt: 'just now' } : prev));
    }
  }

  function deleteNote(noteId) {
    if (!canEdit) return;
    setNotes(prev => ({
      ...prev,
      [slug]: (prev[slug] || []).filter(n => n.id !== noteId),
    }));
    if (readingNote?.id === noteId) closeReader();
  }

  function addNote() {
    if (!canEdit) return;
    const newId = Date.now().toString();
    const blank = {
      id:        newId,
      stack:     isFullStack ? (selectedStack || 'react') : undefined,
      topic:     'New Topic',
      tags:      [],
      status:    'Pending',
      preview:   '',
      content:   '',
      images:    [],
      updatedAt: 'just now',
    };
    setNotes(prev => ({ ...prev, [slug]: [...(prev[slug] || []), blank] }));
    setReadingNote(blank);
    setReaderEditMode(true);
  }

  function toggleEdit() {
    if (!canEdit) return;
    setEditMode(v => !v);
  }

  function goToAdjacent(delta) {
    if (selectedIndex < 0) return;
    const next = indexOrder[selectedIndex + delta];
    if (next) openNote(next, false);
  }

  const readerDomain = stackMeta
    ? { ...dom, label: stackMeta.label, icon: stackMeta.icon, color: stackMeta.color }
    : dom;

  const prevNote = selectedIndex > 0 ? indexOrder[selectedIndex - 1] : null;
  const nextNote = selectedIndex >= 0 && selectedIndex < indexOrder.length - 1 ? indexOrder[selectedIndex + 1] : null;

  const reader = readingNote ? (
    <NoteReader
      key={readingNote.id}
      note={readingNote}
      domain={readerDomain}
      indexMeta={indexMeta}
      courseNotes={indexOrder}
      availableStacks={isFullStack && !selectedStack ? FULL_STACK_STACKS : []}
      prevNote={prevNote}
      nextNote={nextNote}
      onBack={closeReader}
      onSelectNote={(n) => openNote(n, false)}
      onPrev={() => goToAdjacent(-1)}
      onNext={() => goToAdjacent(1)}
      onCompleteAndNext={() => {
        if (readingNote.status !== 'Complete') {
          patchNote(readingNote.id, 'status', 'Complete');
        }
        if (nextNote) {
          openNote(nextNote, false);
        } else {
          closeReader();
        }
      }}
      onSaveNote={saveNoteFields}
      onPatchNote={patchNote}
      onDeleteNote={canEdit ? () => deleteNote(readingNote.id) : undefined}
      canEdit={canEdit}
      initialEditMode={readerEditMode}
    />
  ) : null;

  return (
    <>
      {reader && createPortal(reader, document.body)}
      <NotesView
        domain={dom}
        stackMeta={stackMeta}
        selectedStack={selectedStack}
        onBackToStacks={isFullStack && selectedStack ? () => setSelectedStack(null) : undefined}
        onSelectStack={isFullStack ? setSelectedStack : undefined}
        availableStacks={isFullStack ? FULL_STACK_STACKS : []}
        allDomNotes={allDomNotes}
        notes={domNotes}
        canEdit={canEdit}
        editMode={editMode}
        onToggleEdit={toggleEdit}
        onAddNote={addNote}
        onViewNote={note => openNote(note, false)}
        onEditNote={canEdit ? note => openNote(note, true) : undefined}
        onPatchNote={patchNote}
        onDeleteNote={deleteNote}
      />
    </>
  );
}
