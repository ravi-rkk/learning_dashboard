import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Search,
  Bell,
  ChevronDown,
  Menu,
  X,
  BarChart3,
  MessageSquareText,
  LogOut,
  Sparkles,
  Award,
  Flame,
} from 'lucide-react';
import './index.css';
import { T, FONTS } from './tokens';
import { DEFAULT_NOTES_V2, USERS, DOMAINS } from './data';
import {
  fetchNotes,
  persistNotesChange,
  isAdmin,
  NOTES_UPDATED_EVENT,
} from './utils/notesApi';

const AUTH_STORAGE_KEY = 'devatlas_user';

function getSavedUser() {
  try {
    if (typeof window !== 'undefined' && (window.location.search.includes('login') || window.location.hash.includes('login'))) {
      return null;
    }
    const username = localStorage.getItem(AUTH_STORAGE_KEY);
    if (username && USERS[username]) return username;
    if (username) localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    /* private mode / blocked storage */
  }
  return null;
}

function saveUser(username) {
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, username);
  } catch {
    /* ignore */
  }
}

function clearSavedUser() {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
import LoginPage    from './components/LoginPage';
import Sidebar      from './components/Sidebar';
import ViewHome     from './views/ViewHome';
import ViewDomains  from './views/ViewDomains';
import ViewNotes    from './views/ViewNotes';
import ViewInterview from './views/ViewInterview';
import ViewProfile  from './views/ViewProfile';

/* ─── Text highlighter ─── */
function HighlightText({ text, query }) {
  if (!query || query.length < 2) return <>{text}</>;
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} style={{
            background:  'rgba(0,86,210,0.14)',
            color:       T.primary,
            borderRadius: 3,
            padding:     '0 2px',
            fontStyle:   'normal',
          }}>{part}</mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

const STATUS_STYLE = {
  'Complete':    { bg:'rgba(14,138,75,0.1)',  color:'#0e8a4b' },
  'In Progress': { bg:'rgba(0,86,210,0.1)',   color:'#0056d2' },
  'Pending':     { bg:'rgba(107,114,128,0.1)',color:'#4b5563' },
};

/* ─── Search Results View ─── */
function SearchResults({ query, notes, onOpenDrawer, domains = [] }) {
  // Flatten all notes across domains, tagging each with its slug
  const allNotes = Object.entries(notes).flatMap(([slug, arr]) => {
    if (slug.startsWith('_')) return [];
    return arr.map(n => ({ ...n, _slug: slug }));
  });

  const q = query.toLowerCase();
  const results = allNotes.filter(n =>
    n.topic.toLowerCase().includes(q) ||
    n.tags.some(t => t.toLowerCase().includes(q)) ||
    n.preview.toLowerCase().includes(q) ||
    (n.content || '').toLowerCase().includes(q)
  );

  if (results.length === 0) {
    return (
      <div style={{ display:'flex', flexDirection:'column', alignItems:'center',
        justifyContent:'center', padding:'80px 20px', gap:14 }}>
        <div style={{
          width: 56, height: 56, borderRadius: '50%', background: '#eff6ff',
          color: T.primary, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Search size={24} />
        </div>
        <div style={{ fontFamily:FONTS.heading, fontSize:20,
          fontWeight:700, color:T.text }}>No results found</div>
        <div style={{ fontFamily:FONTS.body, fontSize:14, color:T.muted }}>
          Try searching for a topic, tag, or keyword
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom:20 }}>
        <div style={{ fontFamily:FONTS.heading, fontSize:19,
          fontWeight:700, color:T.text, marginBottom:4 }}>
          Results for &ldquo;{query}&rdquo;
        </div>
        <div style={{ fontSize:13, color:T.muted, fontFamily:FONTS.body }}>
          {results.length} result{results.length !== 1 ? 's' : ''} across all tracks
        </div>
      </div>

      {/* Cards */}
      {results.map(n => {
        const domObj = domains.find(d => d.slug === n._slug);
        const badge = domObj ? {
          label: domObj.label,
          color: domObj.color,
          bg: `${domObj.color}18`
        } : { label: 'Unknown', color: T.muted, bg: T.surface2 };
        const s     = STATUS_STYLE[n.status] || STATUS_STYLE['Pending'];
        return (
          <div
            key={n.id}
            onClick={() => onOpenDrawer(n)}
            style={{
              background:   T.surface,
              border:       `1px solid ${T.border}`,
              borderRadius: 12,
              padding:      '18px 20px',
              marginBottom: 12,
              cursor:       'pointer',
              transition:   'border-color 0.18s, background 0.18s',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = badge.color + '55';
              e.currentTarget.style.background  = T.surface2;
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = T.border;
              e.currentTarget.style.background  = T.surface;
            }}
          >
            {/* Top row: topic + domain badge */}
            <div style={{ display:'flex', alignItems:'flex-start',
              justifyContent:'space-between', gap:12, marginBottom:10 }}>
              <div style={{
                fontFamily: "'Clash Display','Outfit',sans-serif",
                fontSize:   16,
                fontWeight: 700,
                color:      T.text,
              }}>
                <HighlightText text={n.topic} query={query} />
              </div>
              <span style={{
                fontFamily:   FONTS.mono,
                fontSize:     10,
                padding:      '3px 10px',
                borderRadius: 999,
                background:   badge.bg,
                color:        badge.color,
                whiteSpace:   'nowrap',
                flexShrink:   0,
              }}>
                {badge.label}
              </span>
            </div>

            {/* Tags */}
            <div style={{ display:'flex', flexWrap:'wrap', gap:5, marginBottom:10 }}>
              {n.tags.map(t => (
                <span key={t} style={{
                  fontFamily:   FONTS.mono,
                  fontSize:     10,
                  padding:      '2px 9px',
                  background:   T.surface3 || T.surface2,
                  border:       `1px solid ${T.border}`,
                  borderRadius: 4,
                  color:        T.muted,
                }}>{t}</span>
              ))}
            </div>

            {/* Preview + status */}
            <div style={{ display:'flex', alignItems:'center',
              justifyContent:'space-between', gap:12 }}>
              <div style={{
                fontSize:       13,
                color:          T.muted,
                display:        '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient:'vertical',
                overflow:       'hidden',
                flex:           1,
              }}>
                <HighlightText text={n.preview} query={query} />
              </div>
              <span style={{
                fontFamily:   FONTS.mono,
                fontSize:     11,
                padding:      '3px 10px',
                borderRadius: 6,
                background:   s.bg,
                color:        s.color,
                whiteSpace:   'nowrap',
                flexShrink:   0,
              }}>
                {n.status}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ─── Topbar ─── */
function Topbar({ searchQuery, setSearchQuery, onMenuOpen, user, onLogout, onNav }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const isSearching = searchQuery.length >= 2;

  const displayName = user ? (user.toLowerCase() === 'admin' ? 'Admin' : user.charAt(0).toUpperCase() + user.slice(1)) : 'Admin';
  const roleName = user === 'admin' ? 'Admin' : 'Student';

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        const input = document.getElementById('global-search-input');
        if (input) input.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="topbar-row">
      {/* Left: Mobile Menu + Search */}
      <div className="flex items-center gap-3 min-w-0 flex-1" style={{ minWidth: 'min(220px, 100%)' }}>
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onMenuOpen}
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          background: '#ffffff',
          border: `1px solid ${isSearching ? T.primary : T.border}`,
          borderRadius: 10,
          padding: '2px 12px 2px 14px',
          width: '100%',
          maxWidth: 460,
          boxShadow: isSearching ? '0 0 0 3px rgba(0, 86, 210, 0.12)' : '0 1px 2px rgba(15, 23, 42, 0.03)',
          transition: 'all 0.2s ease',
        }}>
          <Search size={16} color={isSearching ? T.primary : T.dim} style={{ flexShrink: 0 }} />
          <input
            id="global-search-input"
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search courses, topics, or notes..."
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontFamily: FONTS.body,
              fontSize: 13.5,
              color: T.text,
              padding: '9px 0',
              width: '100%',
            }}
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              title="Clear search"
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: T.dim, display: 'flex', alignItems: 'center', padding: 2,
              }}
            >
              <X size={15} />
            </button>
          ) : (
            <div style={{
              fontFamily: FONTS.mono,
              fontSize: 10.5,
              fontWeight: 600,
              padding: '2px 6px',
              borderRadius: 5,
              background: T.surface2,
              color: T.dim,
              border: `1px solid ${T.border}`,
              flexShrink: 0,
              userSelect: 'none',
            }}>
              ⌘K
            </div>
          )}
        </div>
      </div>

      {/* Right: Notifications + User Profile Chip */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => setShowNotifications(v => !v)}
            aria-label="Notifications"
            style={{
              width: 38, height: 38, borderRadius: '50%',
              background: '#ffffff', border: `1px solid ${T.border}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#4b5563', cursor: 'pointer',
              position: 'relative', boxShadow: '0 1px 2px rgba(15, 23, 42, 0.03)',
            }}
          >
            <Bell size={17} strokeWidth={1.8} />
            <span style={{
              position: 'absolute', top: 6, right: 7,
              width: 8, height: 8, borderRadius: '50%',
              background: T.primary,
              boxShadow: '0 0 0 2px #ffffff',
            }} />
          </button>

          {showNotifications && (
            <div style={{
              position: 'absolute', right: 0, top: 46, width: 290, maxWidth: 'calc(100vw - 32px)',
              background: '#ffffff', border: `1px solid ${T.border}`,
              borderRadius: 12, padding: '14px 16px', zIndex: 100,
              boxShadow: '0 12px 30px rgba(15, 23, 42, 0.12)',
            }}>
              <div style={{ fontFamily: FONTS.heading, fontSize: 13, fontWeight: 700, color: T.text, marginBottom: 12 }}>
                Activity & Updates
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12.5, color: '#374151' }}>
                <div className="flex items-start gap-2.5">
                  <Sparkles size={15} color={T.primary} style={{ marginTop: 2, flexShrink: 0 }} />
                  <span><strong>New module ready:</strong> React Hooks & Router deep dive.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Flame size={15} color="#d97706" style={{ marginTop: 2, flexShrink: 0 }} />
                  <span><strong>Study streak:</strong> Keep completing daily lessons.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Award size={15} color={T.green} style={{ marginTop: 2, flexShrink: 0 }} />
                  <span><strong>Milestone:</strong> Track completion updates live.</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Chip */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => setShowProfileMenu(v => !v)}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              background: '#ffffff', border: `1px solid ${T.border}`,
              borderRadius: 999, padding: '4px 12px 4px 5px',
              cursor: 'pointer', boxShadow: '0 1px 2px rgba(15, 23, 42, 0.03)',
              userSelect: 'none',
            }}
          >
            <div style={{
              width: 30, height: 30, borderRadius: '50%',
              background: T.primary,
              color: '#ffffff', fontFamily: FONTS.heading, fontWeight: 700, fontSize: 13,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {displayName.charAt(0)}
            </div>

            <div className="hidden sm:flex flex-col text-left">
              <span style={{ fontSize: 13, fontWeight: 600, color: T.text, lineHeight: 1.1 }}>
                {displayName}
              </span>
              {roleName && roleName.toLowerCase() !== displayName.toLowerCase() && (
                <span style={{ fontSize: 11, color: T.muted, marginTop: 1 }}>
                  {roleName}
                </span>
              )}
            </div>

            <ChevronDown size={14} color={T.muted} />
          </button>

          {showProfileMenu && (
            <div style={{
              position: 'absolute', right: 0, top: 46, width: 210,
              background: '#ffffff', border: `1px solid ${T.border}`,
              borderRadius: 12, padding: 8, zIndex: 100,
              boxShadow: '0 12px 30px rgba(15, 23, 42, 0.12)',
            }}>
              <div style={{ padding: '8px 12px', borderBottom: `1px solid ${T.surface2}`, fontSize: 12, color: T.muted }}>
                Signed in as <strong style={{ color: T.text }}>{displayName}</strong>
                <div style={{ fontFamily: FONTS.mono, fontSize: 10.5, color: T.primary, marginTop: 2 }}>
                  {roleName} Access
                </div>
              </div>
              <button
                type="button"
                onClick={() => { setShowProfileMenu(false); onNav?.('profile'); }}
                style={{
                  width: '100%', textAlign: 'left', background: 'none',
                  border: 'none', padding: '8px 12px', fontSize: 12.5,
                  color: '#374151', fontWeight: 600, cursor: 'pointer',
                  borderRadius: 6, display: 'flex', alignItems: 'center', gap: 8, marginTop: 4,
                }}
                onMouseEnter={e => (e.currentTarget.style.background = T.surface2)}
                onMouseLeave={e => (e.currentTarget.style.background = 'none')}
              >
                <BarChart3 size={15} color={T.muted} /> My Progress
              </button>
              <button
                type="button"
                onClick={() => { setShowProfileMenu(false); onNav?.('interview'); }}
                style={{
                  width: '100%', textAlign: 'left', background: 'none',
                  border: 'none', padding: '8px 12px', fontSize: 12.5,
                  color: '#374151', fontWeight: 600, cursor: 'pointer',
                  borderRadius: 6, display: 'flex', alignItems: 'center', gap: 8,
                }}
                onMouseEnter={e => (e.currentTarget.style.background = T.surface2)}
                onMouseLeave={e => (e.currentTarget.style.background = 'none')}
              >
                <MessageSquareText size={15} color={T.muted} /> Interview Prep
              </button>
              <div style={{ height: 1, background: T.surface2, margin: '4px 0' }} />
              <button
                type="button"
                onClick={onLogout}
                style={{
                  width: '100%', textAlign: 'left', background: 'none',
                  border: 'none', padding: '8px 12px', fontSize: 12.5,
                  color: '#dc2626', fontWeight: 600, cursor: 'pointer',
                  borderRadius: 6, display: 'flex', alignItems: 'center', gap: 8,
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#fef2f2')}
                onMouseLeave={e => (e.currentTarget.style.background = 'none')}
              >
                <LogOut size={15} /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── View Switcher ─── */
function ViewContent({ view, onNav, user, notes, setNotes, canEditNotes, pendingDrawerNote, clearPendingDrawer, domains, onAddTopic, onResumeNote }) {
  const style = {
    minHeight: 200,
    transition: 'opacity 0.2s ease, transform 0.2s ease',
    opacity: 1,
    transform: 'translateY(0)',
  };

  if (view === 'home')           return <div style={style}><ViewHome onNav={onNav} user={user} notes={notes} domains={domains} onResumeNote={onResumeNote} /></div>;
  if (view === 'domains')        return <div style={style}><ViewDomains onNav={onNav} domains={domains} canEdit={canEditNotes} onAddTopic={onAddTopic} /></div>;
  if (view.startsWith('notes-')) return (
    <div style={style}>
      <ViewNotes
        key={view}
        view={view}
        notes={notes}
        setNotes={setNotes}
        canEdit={canEditNotes}
        pendingDrawerNote={pendingDrawerNote}
        clearPendingDrawer={clearPendingDrawer}
        domains={domains}
      />
    </div>
  );
  if (view === 'interview')      return <div style={style}><ViewInterview notes={notes} setNotes={setNotes} canEdit={canEditNotes} /></div>;
  if (view === 'profile')        return <div style={style}><ViewProfile user={user} domains={domains} notes={notes} /></div>;
  return null;
}

/* ─── Dashboard ─── */
function Dashboard({ user, onLogout, notes, setNotes }) {
  const [view,        setView]        = useState(() => {
    return sessionStorage.getItem('devatlas-active-view') || 'home';
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileNav,   setMobileNav]   = useState(false);
  const canEditNotes = isAdmin(user);

  // Track the view that was active before search started so we can restore it
  const prevViewRef = useRef('home');

  const isSearching = searchQuery.length >= 2;

  // Sync view state to sessionStorage
  useEffect(() => {
    sessionStorage.setItem('devatlas-active-view', view);
    if (!isSearching) prevViewRef.current = view;
  }, [view, isSearching]);

  // When search is cleared, restore the previous view
  const handleSetSearch = useCallback((q) => {
    setSearchQuery(q);
  }, []);

  /* Drawer from search results — we need a shared drawer state here so
     SearchResults can trigger the ViewNotes drawer.
     Simplest approach: open the relevant notes view and let ViewNotes handle it.
     We store a "pending open note" and pass it down to ViewNotes. */
  const [pendingDrawerNote, setPendingDrawerNote] = useState(null);

  const dynamicDomains = useMemo(() => {
    const rawDomains = notes?._domains || DOMAINS || [];
    return rawDomains.map(d => {
      const domNotes = notes?.[d.slug] || [];
      const total = domNotes.length;
      const done = domNotes.filter(n => n.status === 'Complete').length;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      return {
        ...d,
        done,
        total,
        pct
      };
    });
  }, [notes]);

  const SLUG_TO_VIEW = useMemo(() => {
    const mapping = {};
    dynamicDomains.forEach(d => {
      mapping[d.slug] = d.key;
    });
    return mapping;
  }, [dynamicDomains]);

  const handleAddTopic = useCallback((domainId, newTopic) => {
    setNotes(prev => {
      const currentDomains = prev._domains || DOMAINS;
      const updatedDomains = currentDomains.map(d => {
        if (d.id !== domainId) return d;
        if (d.topics.includes(newTopic)) return d;
        return {
          ...d,
          topics: [...d.topics, newTopic],
        };
      });
      return {
        ...prev,
        _domains: updatedDomains
      };
    });
  }, [setNotes]);

  function handleSearchResultClick(note) {
    // Navigate to that domain's notes view, then signal ViewNotes to open drawer
    const targetView = SLUG_TO_VIEW[note._slug] || 'notes-fs';
    setSearchQuery('');         // exit search mode
    setView(targetView);        // switch to that notes view
    setPendingDrawerNote(note); // ViewNotes will consume this
  }

  function handleResumeNote(note, slug) {
    const targetView = SLUG_TO_VIEW[slug] || 'notes-fs';
    setSearchQuery('');
    setView(targetView);
    setPendingDrawerNote({ ...note, _slug: slug });
  }

  useEffect(() => {
    setMobileNav(false);
  }, [view]);

  useEffect(() => {
    document.body.style.overflow = mobileNav ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileNav]);

  return (
    <div className="app-shell" style={{ background:T.bg, fontFamily:FONTS.body }}>
      <div
        className={`sidebar-overlay${mobileNav ? ' is-open' : ''}`}
        onClick={() => setMobileNav(false)}
        aria-hidden={!mobileNav}
      />
      <Sidebar
        activeView={view}
        mobileOpen={mobileNav}
        onClose={() => setMobileNav(false)}
        onNav={(v) => { setView(v); setSearchQuery(''); }}
        user={user}
        onLogout={onLogout}
        domains={dynamicDomains}
        notes={notes}
      />
      <main className="app-main">
        <Topbar
          view={view}
          searchQuery={searchQuery}
          setSearchQuery={handleSetSearch}
          onMenuOpen={() => setMobileNav(true)}
          domains={dynamicDomains}
          user={user}
          onLogout={onLogout}
          onNav={(v) => { setView(v); setSearchQuery(''); }}
        />
 
        {isSearching ? (
          <SearchResults
            query={searchQuery}
            notes={notes}
            onOpenDrawer={handleSearchResultClick}
            domains={dynamicDomains}
          />
        ) : (
          <ViewContent
            view={view}
            onNav={setView}
            user={user}
            notes={notes}
            setNotes={setNotes}
            canEditNotes={canEditNotes}
            pendingDrawerNote={pendingDrawerNote}
            clearPendingDrawer={() => setPendingDrawerNote(null)}
            domains={dynamicDomains}
            onAddTopic={handleAddTopic}
            onResumeNote={handleResumeNote}
          />
        )}
      </main>
    </div>
  );
}

/* ─── App ─── */
export default function App() {
  const savedUser = getSavedUser();

  const [isLoggedIn,  setIsLoggedIn]  = useState(!!savedUser);
  const [currentUser, setCurrentUser] = useState(savedUser || '');
  const [showDash,    setShowDash]    = useState(!!savedUser);
  const [loginVis,    setLoginVis]    = useState(!savedUser);
  /* Shared notebook — stored in Supabase (prod) or src/data/notes-store.json (dev) */
  const [notes, setNotes] = useState(null);
  const [notesLoading, setNotesLoading] = useState(true);
  const notesRef = useRef(null);
  const saveEpochRef = useRef(0);

  useEffect(() => {
    notesRef.current = notes;
  }, [notes]);

  const reloadSharedNotes = useCallback(async () => {
    const epochAtStart = saveEpochRef.current;
    if (!notesRef.current) setNotesLoading(true);
    const data = await fetchNotes(DEFAULT_NOTES_V2);
    // Do not clobber newer local edits made while fetch was in flight
    if (saveEpochRef.current === epochAtStart) {
      notesRef.current = data;
      setNotes(data);
    }
    setNotesLoading(false);
  }, []);

  useEffect(() => {
    reloadSharedNotes();
  }, [reloadSharedNotes]);

  useEffect(() => {
    const onNotesUpdated = () => reloadSharedNotes();
    window.addEventListener(NOTES_UPDATED_EVENT, onNotesUpdated);
    return () => window.removeEventListener(NOTES_UPDATED_EVENT, onNotesUpdated);
  }, [reloadSharedNotes]);

  useEffect(() => {
    if (isLoggedIn) reloadSharedNotes();
  }, [currentUser, isLoggedIn, reloadSharedNotes]);

  useEffect(() => {
    if (isLoggedIn && notes && notes._users) {
      if (!notes._users[currentUser]) {
        clearSavedUser();
        setIsLoggedIn(false);
        setCurrentUser('');
        setLoginVis(true);
        setShowDash(false);
      }
    }
  }, [notes, isLoggedIn, currentUser]);

  const setNotesShared = useCallback((updater) => {
    const prev = notesRef.current || DEFAULT_NOTES_V2;
    const next = typeof updater === 'function' ? updater(prev) : updater;
    saveEpochRef.current += 1;
    notesRef.current = next;
    setNotes(next);

    if (isAdmin(currentUser)) {
      persistNotesChange(prev, next).catch(err => {
        window.alert(
          `Could not save notes to database:\n${err.message}\n\n` +
          'Check your connection, Supabase configuration, or image size.'
        );
      });
    }
  }, [currentUser]);

  const handleLogin = (username) => {
    saveUser(username);
    reloadSharedNotes();
    setLoginVis(false);
    setTimeout(() => {
      setIsLoggedIn(true);
      setCurrentUser(username);
      setShowDash(true);
    }, 350);
  };

  const handleLogout = () => {
    clearSavedUser();
    setShowDash(false);
    setTimeout(() => {
      setIsLoggedIn(false);
      setCurrentUser('');
      setLoginVis(true);
    }, 350);
  };

  return (
    <div style={{ position:'relative', minHeight:'100vh' }}>
      {!isLoggedIn && (
        <div style={{
          opacity: loginVis ? 1 : 0,
          transition: 'opacity 0.35s ease',
          position:'absolute', inset:0, zIndex:10,
        }}>
          <LoginPage onLogin={handleLogin} users={notes?._users || USERS} />
        </div>
      )}
      {isLoggedIn && (
        <div style={{ opacity: showDash ? 1 : 0, transition: 'opacity 0.35s ease' }}>
          {notesLoading || !notes ? (
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              minHeight: '60vh', fontFamily: FONTS.mono, color: T.muted, fontSize: 14,
            }}>
              Loading notebook…
            </div>
          ) : (
            <Dashboard
              user={currentUser}
              onLogout={handleLogout}
              notes={notes}
              setNotes={setNotesShared}
            />
          )}
        </div>
      )}
    </div>
  );
}
