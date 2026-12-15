import { createClient } from '@supabase/supabase-js';

const headers = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store, no-cache, must-revalidate',
};

function applyNotePatch(list, patch) {
  const items = Array.isArray(list) ? list : [];
  if (patch.op === 'delete') {
    return items.filter(item => String(item.id) !== String(patch.noteId));
  }
  const idx = items.findIndex(item => String(item.id) === String(patch.note?.id));
  if (idx >= 0) {
    return items.map((item, i) => (i === idx ? patch.note : item));
  }
  return [...items, patch.note];
}

function isPlainObject(val) {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

export async function handler(event) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: 'SUPABASE_URL or SUPABASE_SERVICE_KEY is missing in Netlify Environment Variables.',
      }),
    };
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  // GET — fetch all notes
  if (event.httpMethod === 'GET') {
    const { data, error } = await supabase
      .from('notes')
      .select('id, data');
    if (error) return { statusCode: 500, headers, body: JSON.stringify({ error: error.message }) };
    if (!data || data.length === 0) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ error: 'No notes found in Supabase' }),
      };
    }
    const notes = Object.fromEntries(data.map(row => [row.id, row.data]));
    return { statusCode: 200, headers, body: JSON.stringify(notes) };
  }

  // PATCH — atomic single-note or changed-key upsert
  if (event.httpMethod === 'PATCH') {
    try {
      const payload = JSON.parse(event.body || '{}');

      if (payload?.notePatch) {
        const { slug, op, note, noteId } = payload.notePatch;
        if (!slug || (op !== 'delete' && !note) || (op === 'delete' && noteId == null)) {
          return { statusCode: 400, headers, body: JSON.stringify({ error: 'Invalid notePatch payload' }) };
        }

        const { data: existing, error: fetchError } = await supabase
          .from('notes')
          .select('data')
          .eq('id', slug)
          .maybeSingle();

        if (fetchError) {
          return { statusCode: 500, headers, body: JSON.stringify({ error: fetchError.message }) };
        }
        if (!existing) {
          return {
            statusCode: 404,
            headers,
            body: JSON.stringify({ error: `Domain "${slug}" not seeded in Supabase`, code: 'ROW_MISSING' }),
          };
        }

        const updatedList = applyNotePatch(existing.data, { op, note, noteId });
        const { error: upsertError } = await supabase
          .from('notes')
          .upsert([{ id: slug, data: updatedList }], { onConflict: 'id' });

        if (upsertError) {
          return { statusCode: 500, headers, body: JSON.stringify({ error: upsertError.message }) };
        }
        return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
      }

      const changedKeys = isPlainObject(payload?.keys) ? payload.keys : payload;
      if (!isPlainObject(changedKeys)) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: 'Expected JSON object for PATCH' }) };
      }

      const rows = Object.entries(changedKeys).map(([id, data]) => ({ id, data }));
      if (rows.length === 0) {
        return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
      }

      const { error } = await supabase.from('notes').upsert(rows, { onConflict: 'id' });
      if (error) return { statusCode: 500, headers, body: JSON.stringify({ error: error.message }) };
      return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
    } catch (err) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: err.message }) };
    }
  }

  // PUT — save full notes object
  if (event.httpMethod === 'PUT') {
    try {
      const notes = JSON.parse(event.body || '{}');
      if (!isPlainObject(notes)) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: 'Expected JSON object for PUT' }) };
      }
      const rows = Object.entries(notes).map(([id, data]) => ({ id, data }));
      if (rows.length === 0) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: 'Refusing to save empty notes object' }) };
      }
      const { error } = await supabase.from('notes').upsert(rows, { onConflict: 'id' });
      if (error) return { statusCode: 500, headers, body: JSON.stringify({ error: error.message }) };
      return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
    } catch (err) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: err.message }) };
    }
  }

  return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method not allowed' }) };
}
