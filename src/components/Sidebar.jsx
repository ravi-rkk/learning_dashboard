import {
  LayoutDashboard,
  Compass,
  MessageSquareText,
  BarChart3,
  LogOut,
  X,
  GraduationCap,
} from 'lucide-react';
import { T, FONTS } from '../tokens';
import { DomainIcon } from './DomainIcon';

export default function Sidebar({ activeView, onNav, user, onLogout, mobileOpen, onClose, domains = [], notes = {} }) {
  function handleNav(id) {
    onNav(id);
    onClose?.();
  }

  const navSections = [
    {
      label: 'OVERVIEW',
      items: [
        { id: 'home', label: 'Dashboard', icon: <LayoutDashboard size={17} strokeWidth={1.8} /> },
        { id: 'domains', label: 'Learning Tracks', icon: <Compass size={17} strokeWidth={1.8} /> },
      ],
    },
    {
      label: 'CURRICULUM',
      items: domains.map(d => ({
        id: d.key,
        icon: <DomainIcon slug={d.slug} size={17} strokeWidth={1.8} />,
        label: d.label,
        badge: Array.isArray(notes[d.slug]) ? notes[d.slug].length : 0,
      })),
    },
    {
      label: 'PRACTICE & ANALYTICS',
      items: [
        { id: 'interview', label: 'Interview Q&A', icon: <MessageSquareText size={17} strokeWidth={1.8} /> },
        { id: 'profile', label: 'My Progress', icon: <BarChart3 size={17} strokeWidth={1.8} /> },
      ],
    },
  ];

  const displayName = user
    ? (user.toLowerCase() === 'admin' ? 'Admin' : user.charAt(0).toUpperCase() + user.slice(1))
    : 'Admin';
  const roleName = user === 'admin' ? 'Administrator' : 'Student';

  return (
    <aside
      className={`app-sidebar flex flex-col${mobileOpen ? ' is-open' : ''}`}
      style={{
        background: T.surface,
        borderRight: `1px solid ${T.border}`,
        height: '100dvh',
        color: T.text,
      }}
    >
      {/* Brand Header */}
      <div
        className="flex items-center gap-3 px-5 py-4"
        style={{ borderBottom: `1px solid ${T.border}`, minHeight: 68 }}
      >
        <div
          className="flex items-center justify-center flex-shrink-0"
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: T.primary,
            color: '#ffffff',
            boxShadow: '0 4px 10px rgba(0, 86, 210, 0.22)',
          }}
        >
          <GraduationCap size={20} strokeWidth={2} />
        </div>
        <div className="flex-1 min-w-0">
          <div
            style={{
              fontFamily: FONTS.heading,
              fontWeight: 800,
              fontSize: 17,
              color: T.text,
              letterSpacing: '-0.02em',
              lineHeight: 1.1,
            }}
          >
            DevAtlas
          </div>
          <div
            style={{
              fontFamily: FONTS.body,
              fontSize: 11,
              fontWeight: 500,
              color: T.muted,
              marginTop: 2,
            }}
          >
            Developer Academy
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {navSections.map(({ label, items }) => (
          <div key={label} style={{ marginBottom: 22 }}>
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 10,
                color: T.dim,
                letterSpacing: '0.1em',
                padding: '0 10px',
                marginBottom: 8,
                fontWeight: 600,
              }}
            >
              {label}
            </div>
            {items.map(({ id, icon, label: lbl, badge }) => {
              const isActive = activeView === id;
              return (
                <button
                  key={id}
                  id={`nav-${id}`}
                  type="button"
                  onClick={() => handleNav(id)}
                  className="w-full flex items-center gap-3 text-left relative"
                  style={{
                    padding: '9px 12px',
                    borderRadius: 8,
                    marginBottom: 2,
                    border: 'none',
                    cursor: 'pointer',
                    background: isActive ? T.primarySoft : 'transparent',
                    color: isActive ? T.primary : '#4b5563',
                    fontFamily: FONTS.body,
                    fontSize: 13.5,
                    fontWeight: isActive ? 600 : 500,
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={e => {
                    if (!isActive) {
                      e.currentTarget.style.background = '#f3f4f6';
                      e.currentTarget.style.color = T.text;
                    }
                  }}
                  onMouseLeave={e => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = '#4b5563';
                    }
                  }}
                >
                  {isActive && (
                    <span
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: 6,
                        bottom: 6,
                        width: 3,
                        borderRadius: '0 3px 3px 0',
                        background: T.primary,
                      }}
                    />
                  )}
                  <span className="flex items-center justify-center flex-shrink-0" style={{ color: isActive ? T.primary : T.muted }}>
                    {icon}
                  </span>
                  <span className="flex-1 truncate">{lbl}</span>
                  {badge !== undefined && badge > 0 && (
                    <span
                      style={{
                        fontFamily: FONTS.mono,
                        fontSize: 10.5,
                        fontWeight: 600,
                        padding: '1px 7px',
                        borderRadius: 999,
                        background: isActive ? T.primaryBorder : T.surface2,
                        color: isActive ? T.primary : T.muted,
                      }}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User Footer Profile */}
      <div
        className="flex items-center gap-3 px-4 py-3.5"
        style={{ borderTop: `1px solid ${T.border}`, background: '#fafbfc' }}
      >
        <div
          className="flex items-center justify-center flex-shrink-0"
          style={{
            width: 34,
            height: 34,
            borderRadius: '50%',
            background: T.primary,
            fontFamily: FONTS.heading,
            fontWeight: 700,
            fontSize: 14,
            color: '#ffffff',
          }}
        >
          {displayName.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <div
            style={{
              fontFamily: FONTS.heading,
              fontWeight: 700,
              fontSize: 13,
              color: T.text,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {displayName}
          </div>
          <div style={{ fontFamily: FONTS.body, fontSize: 11, color: T.muted }}>
            {roleName}
          </div>
        </div>
        <button
          id="logout-btn"
          type="button"
          onClick={onLogout}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: T.muted,
            padding: 6,
            borderRadius: 6,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'color 0.15s, background 0.15s',
          }}
          title="Sign Out"
          onMouseEnter={e => {
            e.currentTarget.style.color = '#dc2626';
            e.currentTarget.style.background = '#fef2f2';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.color = T.muted;
            e.currentTarget.style.background = 'none';
          }}
        >
          <LogOut size={16} strokeWidth={1.8} />
        </button>
      </div>
    </aside>
  );
}
