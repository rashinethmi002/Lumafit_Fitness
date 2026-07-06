/**
 * Sidebar.jsx  →  src/components/Sidebar.jsx
 *
 * Self-contained. Renders differently per breakpoint:
 *
 * Desktop ≥1024px
 *   • Sticky left column, full width (220px) with text labels
 *   • Collapse button shrinks it to icon-only (64px)
 *   • Sun/Moon in top-right of the panel
 *
 * Tablet 768-1023px
 *   • Sticky left column, icon-only strip (64px)
 *   • Tooltips on hover
 *   • Sun/Moon icon shown
 *
 * Mobile <768px
 *   • Renders a fixed top bar (56px tall) with hamburger + logo + theme toggle
 *   • Tap hamburger → full drawer slides over content from left
 *   • Tap backdrop → drawer closes
 *   • The sidebar itself does NOT participate in page flex layout on mobile
 *     (it's all position:fixed)
 *
 * Workout pages (/strength /yoga /cardio /hiit /explore):
 *   • Sidebar auto-collapses to icon-only on desktop too
 *   • Workout submenu auto-opens
 *   • Clicking any link in the expanded submenu keeps working
 */

import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

// ── breakpoints ───────────────────────────────────────────────────────────────
const BP_MOBILE = 768;
const BP_TABLET = 1024;
const W_FULL    = 220;
const W_ICON    = 64;

function getMode(w) {
  if (w < BP_MOBILE) return 'mobile';
  if (w < BP_TABLET) return 'tablet';
  return 'desktop';
}

// ── route groups ──────────────────────────────────────────────────────────────
const WORKOUT_PATHS = ['/strength', '/yoga', '/cardio', '/hiit', '/explore'];

const WORKOUT_SUBS = [
  { label: 'Strength', path: '/strength', color: '#a78bfa' },
  { label: 'Yoga',     path: '/yoga',     color: '#34d399' },
  { label: 'Cardio',   path: '/cardio',   color: '#f87171' },
  { label: 'HIIT',     path: '/hiit',     color: '#fb923c' },
  { label: 'Explore',  path: '/explore',  color: '#60a5fa' },
];

const MAIN_NAV = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Progress',  path: '/progress'  },
  { label: 'Wishlist',  path: '/wishlist'  },
  { label: 'Health Hub',  path: '/healthhub'  },
  // App.jsx expects /profile/:userId
  { label: 'Profile',   path: '/profile'   },
];

// ── tiny inline SVG icons ─────────────────────────────────────────────────────
function Svg({ children, size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
      style={{ flexShrink: 0 }}>
      {children}
    </svg>
  );
}

const Icons = {
  dashboard:  <Svg><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><path d="M9 22V12h6v10"/></Svg>,
  dumbbell:   <Svg><path d="M6.5 6.5h11M6.5 17.5h11M3 9.5h18M3 14.5h18"/></Svg>,
  trending:   <Svg><path d="M22 7l-8.5 8.5-5-5L1 17"/><path d="M16 7h6v6"/></Svg>,
  bookmark:   <Svg><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/></Svg>,
  heart:      <Svg><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></Svg>,
  user:       <Svg><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></Svg>,
  logout:     <Svg><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></Svg>,
  sun:        <Svg><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></Svg>,
  moon:       <Svg><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></Svg>,
  menu:       <Svg><path d="M3 12h18M3 6h18M3 18h18"/></Svg>,
  x:          <Svg><path d="M18 6L6 18M6 6l12 12"/></Svg>,
  chevDown:   <Svg size={13}><path d="M6 9l6 6 6-6"/></Svg>,
  chevRight:  <Svg size={13}><path d="M9 18l6-6-6-6"/></Svg>,
  panelClose: <Svg size={15}><path d="M9 3H5a2 2 0 00-2 2v14a2 2 0 002 2h4M9 3v18M16 15l-3-3 3-3"/></Svg>,
  panelOpen:  <Svg size={15}><path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M15 3v18M8 15l3-3-3-3"/></Svg>,
  strength:   <Svg size={14}><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></Svg>,
  yoga:       <Svg size={14}><path d="M9.59 4.59A2 2 0 1111 8H2M10.59 19.41A2 2 0 1012 16H2M15.73 4.27A2.5 2.5 0 1117.5 9H2"/></Svg>,
  cardio:     <Svg size={14}><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></Svg>,
  hiit:       <Svg size={14}><path d="M17 1l4 4-4 4M3 11V9a4 4 0 014-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 01-4 4H3"/></Svg>,
  explore:    <Svg size={14}><circle cx="12" cy="12" r="10"/><path d="M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z"/></Svg>,
};

const NAV_ICONS = {
  '/dashboard': Icons.dashboard,
  '/progress':  Icons.trending,
  '/wishlist':  Icons.bookmark,
  '/healthhub': Icons.heart,
  '/profile':   Icons.user,
};

const WK_ICONS = {
  '/strength': Icons.strength,
  '/yoga':     Icons.yoga,
  '/cardio':   Icons.cardio,
  '/hiit':     Icons.hiit,
  '/explore':  Icons.explore,
};

// ── colours ───────────────────────────────────────────────────────────────────
const BG          = 'rgba(6,4,30,0.92)';
const BORDER      = 'rgba(124,58,237,0.20)';
const ACCENT      = '#7C3AED';
const ACCENT2     = '#4F46E5';
const ACTIVE_BG   = 'rgba(124,58,237,0.22)';
const HOVER_BG    = 'rgba(124,58,237,0.12)';
const TEXT        = 'rgba(255,255,255,0.90)';
const MUTED       = 'rgba(255,255,255,0.38)';
const FONT        = "'Plus Jakarta Sans', sans-serif";

// ── Tooltip ───────────────────────────────────────────────────────────────────
function Tip({ label, show, children }) {
  const [v, setV] = useState(false);
  if (!show) return children;
  return (
    <div style={{ position: 'relative' }}
      onMouseEnter={() => setV(true)}
      onMouseLeave={() => setV(false)}>
      {children}
      {v && (
        <div style={{
          position: 'absolute', left: W_ICON + 4, top: '50%',
          transform: 'translateY(-50%)',
          background: 'rgba(6,4,30,0.97)',
          border: `1px solid ${BORDER}`,
          color: '#fff', fontSize: 12, fontWeight: 600,
          padding: '5px 12px', borderRadius: 8,
          whiteSpace: 'nowrap', zIndex: 9999, pointerEvents: 'none',
          boxShadow: '0 4px 20px rgba(0,0,0,0.5)', fontFamily: FONT,
        }}>
          <span style={{
            position: 'absolute', right: '100%', top: '50%',
            transform: 'translateY(-50%)',
            border: '5px solid transparent',
            borderRightColor: 'rgba(6,4,30,0.97)',
          }} />
          {label}
        </div>
      )}
    </div>
  );
}

// ── UserAvatar ────────────────────────────────────────────────────────────────
function Avatar({ name, size = 30 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: Math.round(size * 0.27),
      background: `linear-gradient(135deg,${ACCENT},${ACCENT2})`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontWeight: 800, fontSize: Math.round(size * 0.43), color: '#fff',
      fontFamily: FONT, flexShrink: 0,
    }}>
      {name?.charAt(0).toUpperCase() ?? '?'}
    </div>
  );
}

// ── Logo mark ─────────────────────────────────────────────────────────────────
const LogoMark = () => (
  <div style={{
    width: 32, height: 32, borderRadius: 9, flexShrink: 0,
    background: `linear-gradient(135deg,${ACCENT},${ACCENT2})`,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 900, fontSize: 15, color: '#fff', fontFamily: FONT,
    boxShadow: '0 3px 12px rgba(124,58,237,0.45)',
  }}>L</div>
);

// ── IconBtn (theme toggle etc) ────────────────────────────────────────────────
function IconBtn({ onClick, children, danger = false, label }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={(e) => {
        // debug: surface clicks for theme toggle and similar buttons
        // eslint-disable-next-line no-console
        console.debug('[Sidebar] IconBtn clicked', label);
        if (typeof onClick === 'function') onClick(e);
      }}
      aria-label={label}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        width: 32, height: 32, borderRadius: 8, flexShrink: 0,
        background: hov
          ? (danger ? 'rgba(239,68,68,0.15)' : HOVER_BG)
          : 'rgba(255,255,255,0.06)',
        border: `1px solid ${hov
          ? (danger ? 'rgba(239,68,68,0.3)' : BORDER)
          : 'rgba(255,255,255,0.08)'}`,
        color: hov ? (danger ? '#fca5a5' : '#fff') : MUTED,
        cursor: 'pointer', transition: 'all 0.15s',
      }}>
      {children}
    </button>
  );
}

// ── NavRow (single nav item) ──────────────────────────────────────────────────
function NavRow({ icon, label, path, active, iconOnly, color, onClick, isButton = false }) {
  const [hov, setHov] = useState(false);
  const style = {
    display: 'flex', alignItems: 'center',
    gap: iconOnly ? 0 : 10,
    padding: iconOnly ? '9px 0' : '8px 12px',
    borderRadius: 10,
    background: active ? ACTIVE_BG : hov ? HOVER_BG : 'transparent',
    color: active ? '#fff' : hov ? '#fff' : (color || MUTED),
    textDecoration: 'none', border: 'none', width: '100%',
    textAlign: 'left', fontFamily: FONT, cursor: 'pointer',
    position: 'relative', transition: 'background 0.15s, color 0.15s',
    justifyContent: iconOnly ? 'center' : 'flex-start',
    fontSize: 13, fontWeight: 600,
  };

  const inner = (
    <>
      {active && !iconOnly && (
        <span style={{
          position: 'absolute', left: 0, top: '20%', bottom: '20%',
          width: 3, borderRadius: '0 3px 3px 0',
          background: `linear-gradient(180deg,${ACCENT},${ACCENT2})`,
        }} />
      )}
      <span style={{ color: active ? (color || '#fff') : (hov ? (color || '#fff') : (color || MUTED)), flexShrink: 0 }}>
        {icon}
      </span>
      {!iconOnly && <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{label}</span>}
    </>
  );

  const handlers = {
    onMouseEnter: () => setHov(true),
    onMouseLeave: () => setHov(false),
    onClick,
  };

  return (
    <Tip label={label} show={iconOnly}>
      {isButton || !path
        ? <button style={style} {...handlers}>{inner}</button>
        : <Link to={path} style={style} {...handlers}>{inner}</Link>}
    </Tip>
  );
}

// ═══════════════════════════════════════════════════════════════
//  SIDEBAR
// ═══════════════════════════════════════════════════════════════
export default function Sidebar() {
  const { user, logout } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [mode, setMode]     = useState(() => getMode(window.innerWidth));
  const [drawer, setDrawer] = useState(false);
  // desktop: manual collapse; auto-collapse on workout pages
  const onWorkoutPage = WORKOUT_PATHS.some(p => location.pathname.startsWith(p));
  const [collapsed, setCollapsed] = useState(onWorkoutPage);
  const [wkOpen, setWkOpen] = useState(onWorkoutPage);

  // resize
  useEffect(() => {
    const fn = () => setMode(getMode(window.innerWidth));
    window.addEventListener('resize', fn);
    return () => window.removeEventListener('resize', fn);
  }, []);

  // route change side-effects
  useEffect(() => {
    setDrawer(false); // always close drawer
    const onWk = WORKOUT_PATHS.some(p => location.pathname.startsWith(p));
    if (onWk) {
      setCollapsed(true);  // auto-collapse on workout pages
      setWkOpen(true);     // keep submenu open
    } else {
      setCollapsed(false); // expand on other pages
    }
  }, [location.pathname]);

  const isMobile  = mode === 'mobile';
  const isTablet  = mode === 'tablet';
  const isDesktop = mode === 'desktop';

  // icon-only: always on tablet, or desktop when collapsed
  const iconOnly = isTablet || (isDesktop && collapsed);

  const isActive   = p => location.pathname === p;
  const isWkActive = WORKOUT_PATHS.some(p => location.pathname.startsWith(p));

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  // inject font once
  useEffect(() => {
    if (!document.getElementById('lf-font')) {
      const l = Object.assign(document.createElement('link'), {
        id: 'lf-font', rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap',
      });
      document.head.appendChild(l);
    }
  }, []);

  // ── shared panel style ────────────────────────────────────────
  const panelW = iconOnly ? W_ICON : W_FULL;

  // On mobile the sidebar is position:fixed so it's not in the flex flow
  // On desktop/tablet it's sticky so it IS in the flex flow
  const panelStyle = {
    width: panelW,
    minWidth: panelW,
    maxWidth: panelW,
    height: '100vh',
    background: BG,
    backdropFilter: 'blur(22px) saturate(160%)',
    WebkitBackdropFilter: 'blur(22px) saturate(160%)',
    borderRight: `1px solid ${BORDER}`,
    display: 'flex',
    flexDirection: 'column',
    padding: iconOnly ? '16px 8px' : '16px 10px',
    overflowY: 'auto',
    overflowX: 'hidden',
    scrollbarWidth: 'none',
    flexShrink: 0,
    fontFamily: FONT,
    // transition only width-related props
    transition: 'width 0.28s cubic-bezier(0.4,0,0.2,1), min-width 0.28s, max-width 0.28s, padding 0.28s',
  };

  // ── MOBILE render ─────────────────────────────────────────────
  if (isMobile) {
    return (
      <>
        {/* Fixed topbar */}
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, height: 56, zIndex: 500,
          background: 'rgba(6,4,30,0.96)',
          backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
          borderBottom: `1px solid ${BORDER}`,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 14px', fontFamily: FONT,
        }}>
          {/* hamburger */}
          <button
            onClick={() => setDrawer(o => !o)}
            style={{
              background: 'rgba(124,58,237,0.15)', border: `1px solid ${BORDER}`,
              borderRadius: 8, color: '#fff', width: 36, height: 36,
              display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            }}
            aria-label="Open menu">
            {drawer ? Icons.x : Icons.menu}
          </button>

          {/* logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <LogoMark />
            <span style={{ fontSize: 15, fontWeight: 800, color: '#fff' }}>
              Luma<em style={{ fontStyle: 'normal', color: '#a78bfa' }}>Fit</em>
            </span>
          </div>

          {/* right: theme + avatar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <IconBtn onClick={toggleTheme} label="Toggle theme">
              {dark ? Icons.sun : Icons.moon}
            </IconBtn>
            {user && <Avatar name={user.name} size={30} />}
          </div>
        </div>

        {/* backdrop */}
        {drawer && (
          <div
            onClick={() => setDrawer(false)}
            style={{
              position: 'fixed', inset: 0, zIndex: 550,
              background: 'rgba(0,0,0,0.6)',
              backdropFilter: 'blur(2px)', WebkitBackdropFilter: 'blur(2px)',
            }}
          />
        )}

        {/* drawer */}
        <div style={{
          ...panelStyle,
          position: 'fixed', top: 0, left: drawer ? 0 : -W_FULL - 10,
          width: W_FULL, minWidth: W_FULL, maxWidth: W_FULL,
          zIndex: 600,
          transition: 'left 0.28s cubic-bezier(0.4,0,0.2,1)',
          boxShadow: drawer ? '6px 0 40px rgba(0,0,0,0.6)' : 'none',
          padding: '16px 10px',
        }}>
          <SidebarContent
            user={user} dark={dark} toggleTheme={toggleTheme}
            isActive={isActive} isWkActive={isWkActive}
            wkOpen={wkOpen} setWkOpen={setWkOpen}
            iconOnly={false}
            isDesktop={false}
            collapsed={false} setCollapsed={setCollapsed}
            handleLogout={handleLogout}
          />
        </div>
      </>
    );
  }

  // ── DESKTOP / TABLET render (in flex flow) ────────────────────
  return (
    <aside style={{ ...panelStyle, position: 'sticky', top: 0 }}>
      <SidebarContent
        user={user} dark={dark} toggleTheme={toggleTheme}
        isActive={isActive} isWkActive={isWkActive}
        wkOpen={wkOpen} setWkOpen={setWkOpen}
        iconOnly={iconOnly}
        isDesktop={isDesktop}
        collapsed={collapsed} setCollapsed={setCollapsed}
        handleLogout={handleLogout}
      />
    </aside>
  );
}

// ── SidebarContent (shared between drawer and panel) ──────────────────────────
function SidebarContent({
  user, dark, toggleTheme,
  isActive, isWkActive,
  wkOpen, setWkOpen,
  iconOnly, isDesktop,
  collapsed, setCollapsed,
  handleLogout,
}) {
  return (
    <>
      {/* Logo row */}
      <div style={{
        display: 'flex', alignItems: 'center',
        justifyContent: iconOnly ? 'center' : 'space-between',
        marginBottom: 8, padding: '0 2px', gap: 6,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
          <LogoMark />
          {!iconOnly && (
            <span style={{ fontSize: 15, fontWeight: 800, color: '#fff', whiteSpace: 'nowrap', fontFamily: FONT }}>
              Luma<em style={{ fontStyle: 'normal', color: '#a78bfa' }}>Fit</em>
            </span>
          )}
        </div>
        {/* Theme toggle — top right */}
        <IconBtn onClick={toggleTheme} label="Toggle theme">
          {dark ? Icons.sun : Icons.moon}
        </IconBtn>
      </div>

      {/* User card */}
      {user && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: iconOnly ? 0 : 9,
          background: iconOnly ? 'transparent' : 'rgba(255,255,255,0.04)',
          border: `1px solid ${iconOnly ? 'transparent' : 'rgba(255,255,255,0.07)'}`,
          borderRadius: 10, padding: iconOnly ? '6px 0' : '8px 10px',
          margin: '4px 0', overflow: 'hidden',
          justifyContent: iconOnly ? 'center' : 'flex-start',
          transition: 'all 0.28s',
        }}>
          <Avatar name={user.name} size={28} />
          {!iconOnly && (
            <div style={{ overflow: 'hidden', flex: 1 }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#fff', fontFamily: FONT, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</p>
              <p style={{ fontSize: 10, color: MUTED, fontFamily: FONT, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 1 }}>{user.email}</p>
            </div>
          )}
        </div>
      )}

      {/* Divider */}
      <div style={{ height: 1, background: BORDER, margin: '6px 0 8px' }} />

      {/* Nav */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>

        {/* Dashboard */}
        <NavRow
          icon={Icons.dashboard} label="Dashboard"
          path="/dashboard" active={isActive('/dashboard')} iconOnly={iconOnly}
        />

        {/* Workouts section */}
        <NavRow
          icon={Icons.dumbbell} label="Workouts"
          active={isWkActive} iconOnly={iconOnly} isButton
          onClick={() => !iconOnly && setWkOpen(o => !o)}
        />

        {/* Submenu — always shown in icon-only (one icon per sub), expanded when wkOpen */}
        {(wkOpen || iconOnly) && (
          <div style={{
            display: 'flex', flexDirection: 'column', gap: 1,
            paddingLeft: iconOnly ? 0 : 8,
          }}>
            {WORKOUT_SUBS.map(({ label, path, color }) => (
              <NavRow
                key={path}
                icon={WK_ICONS[path]} label={label} path={path}
                active={isActive(path)} iconOnly={iconOnly} color={color}
              />
            ))}
          </div>
        )}

        {/* Divider */}
        {!iconOnly && <div style={{ height: 1, background: BORDER, margin: '6px 0' }} />}

        {/* Other nav */}
        {MAIN_NAV.slice(1).map(({ label, path }) => (
          <NavRow
            key={path}
            icon={NAV_ICONS[path]} label={label} path={path}
            active={isActive(path)} iconOnly={iconOnly}
          />
        ))}
      </nav>

      {/* Bottom */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, paddingTop: 8, borderTop: `1px solid ${BORDER}` }}>

        {/* Desktop collapse toggle */}
        {isDesktop && (
          <NavRow
            icon={collapsed ? Icons.panelOpen : Icons.panelClose}
            label={collapsed ? 'Expand' : 'Collapse'}
            iconOnly={iconOnly} isButton
            onClick={() => setCollapsed(c => !c)}
          />
        )}

        {/* Logout */}
        <NavRow
          icon={Icons.logout} label="Sign out"
          iconOnly={iconOnly} isButton
          onClick={handleLogout}
          color="rgba(252,165,165,0.7)"
        />
      </div>

      {!iconOnly && (
        <p style={{
          fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.12)', textAlign: 'center',
          fontFamily: FONT, marginTop: 8,
        }}>
          Move with purpose.
        </p>
      )}
    </>
  );
}