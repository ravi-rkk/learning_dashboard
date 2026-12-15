export const NOTES_UPDATED_EVENT = 'devatlas-notes-updated';

export function isAdmin(user) {
  return user === 'admin';
}

function isNonEmptyObject(val) {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val) && Object.keys(val).length > 0;
}

let persistQueue = Promise.resolve();

function enqueuePersist(task) {
  const run = persistQueue.then(task, task);
  persistQueue = run.catch(() => {});
  return run;
}

async function parseError(res) {
  const text = await res.text().catch(() => '');
  try {
    const parsed = JSON.parse(text);
    return { status: res.status, code: parsed.code, message: parsed.error || `Save failed (${res.status})` };
  } catch {
    if (res.status === 413) {
      return { status: 413, message: 'Note payload is too large (>6 MB). Remove or compress large uploaded images.' };
    }
    return { status: res.status, message: text || `Save failed (${res.status})` };
  }
}

async function sendNotesRequest(method, bodyObj) {
  const res = await fetch('/api/notes', {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(bodyObj),
  });
  if (!res.ok) {
    throw await parseError(res);
  }
  return true;
}

function detectSingleNotePatch(slug, prevList, nextList) {
  if (!Array.isArray(prevList) || !Array.isArray(nextList)) return null;

  const prevById = new Map(prevList.map((n, i) => [String(n.id), { n, i }]));
  const nextById = new Map(nextList.map((n, i) => [String(n.id), { n, i }]));

  // Single deletion
  if (prevList.length === nextList.length + 1) {
    const removed = prevList.filter(n => !nextById.has(String(n.id)));
    if (removed.length === 1) {
      const stillSame = nextList.every(n => prevById.get(String(n.id))?.n === n);
      if (stillSame) {
        return { slug, op: 'delete', noteId: removed[0].id };
      }
    }
    return null;
  }

  // Single addition
  if (nextList.length === prevList.length + 1) {
    const added = nextList.filter(n => !prevById.has(String(n.id)));
    if (added.length === 1) {
      const stillSame = prevList.every(n => nextById.get(String(n.id))?.n === n);
      if (stillSame) {
        return { slug, op: 'upsert', note: added[0] };
      }
    }
    return null;
  }

  // Single update in place
  if (prevList.length === nextList.length) {
    const changed = [];
    for (let i = 0; i < nextList.length; i++) {
      if (prevList[i] !== nextList[i]) {
        if (String(prevList[i]?.id) !== String(nextList[i]?.id)) return null;
        changed.push(nextList[i]);
      }
    }
    if (changed.length === 1) {
      return { slug, op: 'upsert', note: changed[0] };
    }
  }

  return null;
}

/** Load notebook from API (Supabase / dev file) or static copy */
export async function fetchNotes(fallback) {
  try {
    const res = await fetch('/api/notes', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (isNonEmptyObject(data)) {
        return isNonEmptyObject(fallback) ? { ...fallback, ...data } : data;
      }
    }
  } catch {
    /* dev server / API unavailable */
  }

  try {
    const res = await fetch('/notes-store.json', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (isNonEmptyObject(data)) return data;
    }
  } catch {
    /* ignore */
  }

  return fallback;
}

/** Admin: persist only changed keys / single note cleanly in order */
export function persistNotesChange(prev, next) {
  return enqueuePersist(async () => {
    if (!isNonEmptyObject(next)) return true;

    const changedKeys = {};
    const allKeys = new Set([...Object.keys(prev || {}), ...Object.keys(next)]);
    for (const key of allKeys) {
      if ((prev || {})[key] !== next[key] && next[key] !== undefined) {
        changedKeys[key] = next[key];
      }
    }

    const keysList = Object.keys(changedKeys);
    if (keysList.length === 0) return true;

    if (keysList.length === 1) {
      const onlyKey = keysList[0];
      if (!onlyKey.startsWith('_')) {
        const notePatch = detectSingleNotePatch(onlyKey, prev?.[onlyKey], next[onlyKey]);
        if (notePatch) {
          try {
            return await sendNotesRequest('PATCH', { notePatch });
          } catch (err) {
            if (err?.status === 404 && err?.code === 'ROW_MISSING') {
              return await sendNotesRequest('PATCH', { keys: changedKeys });
            }
            if (err?.status === 405) {
              return await sendNotesRequest('PUT', next);
            }
            throw new Error(err?.message || 'Save failed', { cause: err });
          }
        }
      }
    }

    try {
      return await sendNotesRequest('PATCH', { keys: changedKeys });
    } catch (err) {
      if (err?.status === 405) {
        return await sendNotesRequest('PUT', next);
      }
      throw new Error(err?.message || 'Save failed', { cause: err });
    }
  });
}

/** Admin: full-object save helper */
export function persistNotes(notes) {
  return enqueuePersist(async () => {
    try {
      return await sendNotesRequest('PUT', notes);
    } catch (err) {
      throw new Error(err?.message || 'Save failed', { cause: err });
    }
  });
}
