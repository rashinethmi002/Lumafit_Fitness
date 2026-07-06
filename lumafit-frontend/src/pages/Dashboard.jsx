/**
 * Dashboard.jsx  →  src/pages/Dashboard.jsx
 * Now connected to real backend data.
 */

import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Sidebar from '../components/Sidebar';
import AiCoachWidget from '../components/AiCoachWidget';
import { fetchStats, fetchSessions, fetchCurrentGoal } from '../api/sessionAPI'; // ← NEW

/* ─────────────────────────────────────────────────────────────────────────────
   INLINE SVG ICONS
───────────────────────────────────────────────────────────────────────────── */
const Ic = ({ d, size = 16, color = 'currentColor', sw = 2, fill = 'none' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill}
    stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"
    style={{ flexShrink: 0 }}>
    {(Array.isArray(d) ? d : [d]).map((p, i) => <path key={i} d={p} />)}
  </svg>
);

const IC = {
  flame:    ['M12 2s-5 5.5-5 10a5 5 0 0010 0C17 7.5 12 2 12 2z'],
  trophy:   ['M8 21h8','M12 17v4','M5 3H3v5a9 9 0 006 8.5','M19 3h2v5a9 9 0 01-6 8.5','M5 3h14v5a7 7 0 01-14 0V3z'],
  zap:      ['M13 2L3 14h9l-1 8 10-12h-9z'],
  clock:    ['M12 22a10 10 0 100-20 10 10 0 000 20z','M12 6v6l4 2'],
  heart:    ['M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z'],
  activity: ['M22 12h-4l-3 9L9 3l-3 9H2'],
  play:     ['M5 3l14 9-14 9V3z'],
  rocket:   ['M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 00-2.91-.09z','M12 15l-3-3a22 22 0 012-3.95A12.88 12.88 0 0122 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 01-4 2z'],
  chevR:    ['M9 18l6-6-6-6'],
  dumbbell: ['M6.5 6.5h11','M6.5 17.5h11','M3 9.5h18','M3 14.5h18'],
  sun:      ['M12 1v2','M12 21v2','M4.22 4.22l1.42 1.42','M18.36 18.36l1.42 1.42','M1 12h2','M21 12h2','M4.22 19.78l1.42-1.42','M18.36 5.64l1.42-1.42','M12 17a5 5 0 100-10 5 5 0 000 10z'],
  moon:     ['M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z'],
  wind:     ['M9.59 4.59A2 2 0 1111 8H2','M10.59 19.41A2 2 0 1012 16H2','M15.73 4.27A2.5 2.5 0 1117.5 9H2'],
  repeat:   ['M17 1l4 4-4 4','M3 11V9a4 4 0 014-4h14','M7 23l-4-4 4-4','M21 13v2a4 4 0 01-4 4H3'],
  compass:  ['M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z','M16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z'],
  layers:   ['M12 2L2 7l10 5 10-5-10-5z','M2 17l10 5 10-5','M2 12l10 5 10-5'],
  target:   ['M12 22a10 10 0 100-20 10 10 0 000 20z','M12 18a6 6 0 100-12 6 6 0 000 12z','M12 14a2 2 0 100-4 2 2 0 000 4z'],
  award:    ['M12 15a7 7 0 100-14 7 7 0 000 14z','M8.21 13.89L7 23l5-3 5 3-1.21-9.12'],
  trend:    ['M22 7l-8.5 8.5-5-5L1 17','M16 7h6v6'],
  plus:     ['M12 5v14','M5 12h14'],
  check:    ['M20 6L9 17l-5-5'],
  info:     ['M12 22a10 10 0 100-20 10 10 0 000 20z','M12 8h.01','M12 12v4'],
};

/* ─────────────────────────────────────────────────────────────────────────────
   DESIGN TOKENS
───────────────────────────────────────────────────────────────────────────── */
const TK = {
  light: {
    bg: '#F0EEFF', card: '#fff', border: 'rgba(124,58,237,0.09)',
    text: '#160d30', sub: '#6b6095', muted: '#a09ac0',
    accentText: '#5b1fa8', accentBg: '#EDE9FE',
    inputBg: '#f8f6ff',
  },
  dark: {
    bg: '#09071a', card: 'rgba(255,255,255,0.04)', border: 'rgba(255,255,255,0.08)',
    text: '#fff', sub: 'rgba(255,255,255,0.5)', muted: 'rgba(255,255,255,0.25)',
    accentText: '#c4b5fd', accentBg: 'rgba(124,58,237,0.18)',
    inputBg: 'rgba(255,255,255,0.06)',
  },
};

/* ─────────────────────────────────────────────────────────────────────────────
   HELPER: category colour for activity feed
───────────────────────────────────────────────────────────────────────────── */
// ← NEW: maps the category string saved in the DB to a display colour
function categoryColor(cat) {
  const map = {
    strength: '#a78bfa',
    cardio:   '#f87171',
    yoga:     '#34d399',
    hiit:     '#fb923c',
    explore:  '#60a5fa',
  };
  return map[cat?.toLowerCase()] || '#a78bfa';
}

/* ─────────────────────────────────────────────────────────────────────────────
   HELPER: format seconds → "45m" or "1h 20m"
───────────────────────────────────────────────────────────────────────────── */
// ← NEW: your backend stores duration in seconds, display needs minutes/hours
function formatTime(seconds) {
  if (seconds === undefined || seconds === null) return '0s';
  const s = Math.floor(seconds % 60);
  // keep minutes precise (don’t round small durations up to 1m)
  const m = Math.floor((seconds % 3600) / 60);
  const h = Math.floor(seconds / 3600);
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

/* ─────────────────────────────────────────────────────────────────────────────
   HELPER: format a session date nicely
───────────────────────────────────────────────────────────────────────────── */
// ← NEW
function formatDate(dateStr) {
  const d    = new Date(dateStr);
  const now  = new Date();
  const diff = Math.floor((now - d) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/* ─────────────────────────────────────────────────────────────────────────────
   HELPER: build chart data from sessions array
   The backend doesn't give us per-day breakdown yet, so we build it here
   by grouping sessions by day-of-week for the current week.
───────────────────────────────────────────────────────────────────────────── */
// ← NEW
function buildWeekChart(sessions) {
  const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const values     = [0, 0, 0, 0, 0, 0, 0];

  // Monday of this week at midnight
  const now    = new Date();
  const day    = now.getUTCDay();
  const diff   = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setUTCDate(now.getUTCDate() + diff);
  monday.setUTCHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 7);

  sessions.forEach(s => {
    const d = new Date(s.date);
    if (d >= monday && d < sunday) {
      // getUTCDay: 0=Sun,1=Mon,...6=Sat → we want Mon=0
      const idx = (d.getUTCDay() + 6) % 7;
      values[idx] += (s.duration || 0); // accumulate seconds per day
    }
  });

  // convert seconds → decimal minutes for chart display
  // this preserves partial-minute workouts like 30s instead of rounding them up
  const minuteValues = values.map(v => Number((v / 60).toFixed(1)));
  return { labels: DAY_LABELS, values: minuteValues, unit: 'min' };
}

/* ─────────────────────────────────────────────────────────────────────────────
   STATIC DATA  (never changes — just navigation links)
───────────────────────────────────────────────────────────────────────────── */
const WORKOUT_TILES = [
  { label: 'Strength', path: '/strength', color: '#a78bfa', bg: 'rgba(167,139,250,0.12)', icon: IC.layers   },
  { label: 'Yoga',     path: '/yoga',     color: '#34d399', bg: 'rgba(52,211,153,0.12)',  icon: IC.wind     },
  { label: 'Cardio',   path: '/cardio',   color: '#f87171', bg: 'rgba(248,113,113,0.12)', icon: IC.activity },
  { label: 'HIIT',     path: '/hiit',     color: '#fb923c', bg: 'rgba(251,146,60,0.12)',  icon: IC.repeat   },
  { label: 'Explore',  path: '/explore',  color: '#60a5fa', bg: 'rgba(96,165,250,0.12)',  icon: IC.compass  },
];

/* ─────────────────────────────────────────────────────────────────────────────
   CSS
───────────────────────────────────────────────────────────────────────────── */
const buildCss = (t) => `
  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
  html, body, #root { height:100%; }
  body { font-family:'Plus Jakarta Sans',sans-serif; background:${t.bg}; transition:background 0.3s; }
  @keyframes up     { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
  @keyframes floatY { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-7px)} }
  @keyframes fillBar{ from{transform:scaleY(0)} to{transform:scaleY(1)} }
  @keyframes spin   { to{stroke-dashoffset:0} }
  @keyframes pulse  { 0%,100%{opacity:1} 50%{opacity:0.4} }
  ::-webkit-scrollbar { width:4px; }
  ::-webkit-scrollbar-thumb { background:rgba(124,58,237,0.22); border-radius:99px; }

  .db-shell { display:flex; min-height:100vh; }
  .db-main  { flex:1; min-width:0; overflow-y:auto; padding:32px 36px 64px; }
  @media(max-width:900px) { .db-main { padding:24px 20px 56px; } }
  @media(max-width:600px) { .db-main { padding:14px 12px 48px; } }
  @media(max-width:768px) { .db-main { padding-top:70px; } }

  .hero-card { border-radius:20px; padding:22px 20px; color:#fff; position:relative; overflow:hidden; animation:up 0.4s ease both; transition:transform 0.2s,box-shadow 0.2s; cursor:default; }
  .hero-card:hover { transform:translateY(-3px); box-shadow:0 16px 44px rgba(0,0,0,0.22); }
  .hero-card::after { content:''; position:absolute; right:-16px; top:-16px; width:90px; height:90px; border-radius:50%; background:rgba(255,255,255,0.07); pointer-events:none; }

  .stat-card { border-radius:16px; padding:18px; border:1px solid ${t.border}; background:${t.card}; animation:up 0.4s ease both; transition:transform 0.2s,box-shadow 0.2s,border-color 0.2s; }
  .stat-card:hover { transform:translateY(-2px); box-shadow:0 8px 28px rgba(0,0,0,0.1); border-color:rgba(124,58,237,0.28); }

  .wk-tile { border-radius:14px; padding:18px 10px; border:1px solid ${t.border}; background:${t.card}; display:flex; flex-direction:column; align-items:center; gap:9px; text-decoration:none; animation:up 0.4s ease both; transition:transform 0.2s,box-shadow 0.2s,border-color 0.2s; }
  .wk-tile:hover { transform:translateY(-3px); box-shadow:0 10px 30px rgba(0,0,0,0.12); border-color:rgba(124,58,237,0.3); }

  .s-card { border-radius:18px; padding:22px; border:1px solid ${t.border}; background:${t.card}; animation:up 0.4s ease both; }

  .empty-card { border-radius:18px; padding:52px 32px; border:1.5px dashed ${t.border}; background:${t.card}; text-align:center; animation:up 0.4s ease both; }

  .chart-tab { padding:5px 14px; border-radius:8px; font-size:12px; font-weight:700; font-family:inherit; cursor:pointer; border:none; transition:background 0.15s,color 0.15s; }

  .bar-col   { display:flex; flex-direction:column; align-items:center; gap:5px; flex:1; position:relative; }
  .bar-track { width:100%; border-radius:6px 6px 0 0; display:flex; flex-direction:column; justify-content:flex-end; position:relative; overflow:hidden; cursor:pointer; }
  .bar-fill  { width:100%; border-radius:6px 6px 0 0; transform-origin:bottom; animation:fillBar 0.6s cubic-bezier(0.34,1.56,0.64,1) both; }
  .bar-tip   { display:none; position:absolute; bottom:calc(100% + 6px); left:50%; transform:translateX(-50%); background:rgba(6,4,30,0.96); border:1px solid rgba(124,58,237,0.3); color:#fff; font-size:11px; font-weight:700; font-family:inherit; padding:4px 10px; border-radius:7px; white-space:nowrap; z-index:50; pointer-events:none; }
  .bar-tip::after { content:''; position:absolute; top:100%; left:50%; transform:translateX(-50%); border:4px solid transparent; border-top-color:rgba(6,4,30,0.96); }
  .bar-track:hover .bar-tip { display:block; }

  .activity-row { display:flex; align-items:center; gap:12px; padding:12px 0; border-bottom:1px solid ${t.border}; }
  .activity-row:last-child { border-bottom:none; }

  .cta { display:inline-flex; align-items:center; gap:7px; padding:11px 22px; border:none; border-radius:11px; background:linear-gradient(135deg,#7C3AED,#4F46E5); color:#fff; font-size:13px; font-weight:700; font-family:inherit; cursor:pointer; text-decoration:none; transition:transform 0.18s,box-shadow 0.18s; box-shadow:0 4px 18px rgba(124,58,237,0.32); }
  .cta:hover { transform:translateY(-2px); box-shadow:0 8px 26px rgba(124,58,237,0.5); }
  .outline { display:inline-flex; align-items:center; gap:7px; padding:10px 18px; border-radius:11px; border:1px solid ${t.border}; background:${t.card}; color:${t.sub}; font-size:13px; font-weight:600; font-family:inherit; text-decoration:none; transition:all 0.18s; }
  .outline:hover { border-color:rgba(124,58,237,0.3); color:${t.text}; }

  .hero-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; margin-bottom:18px; }
  .stat-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-bottom:20px; }
  .wk-grid   { display:grid; grid-template-columns:repeat(5,1fr); gap:10px; margin-bottom:22px; }
  .bot-grid  { display:grid; grid-template-columns:3fr 2fr; gap:14px; margin-bottom:18px; }

  @media(max-width:1100px) { .hero-grid{grid-template-columns:repeat(2,1fr);} .stat-grid{grid-template-columns:repeat(2,1fr);} .wk-grid{grid-template-columns:repeat(3,1fr);} }
  @media(max-width:860px)  { .bot-grid{grid-template-columns:1fr;} }
  @media(max-width:640px)  { .hero-grid{grid-template-columns:1fr;} .wk-grid{grid-template-columns:repeat(3,1fr);} .empty-card{padding:36px 18px;} }
  @media(max-width:420px)  { .stat-grid{grid-template-columns:repeat(2,1fr);} .wk-grid{grid-template-columns:repeat(2,1fr);} }

  .guest-strip { display:flex; border-radius:14px; overflow:hidden; margin-top:36px; animation:up 0.5s 0.3s ease both; }
  .guest-cell  { flex:1; padding:16px 12px; text-align:center; }
  @media(max-width:480px) { .guest-strip{flex-wrap:wrap;} .guest-cell{flex:1 1 50%;} }

  /* ← NEW: loading skeleton pulse */
  .skeleton { border-radius:8px; background:${t.border}; animation:pulse 1.4s ease-in-out infinite; }
`;

/* ─────────────────────────────────────────────────────────────────────────────
   ACTIVITY RING
───────────────────────────────────────────────────────────────────────────── */
function ActivityRing({ done, goal, dark, t }) {
  const pct    = goal > 0 ? Math.min(done / goal, 1) : 0;
  const r      = 44;
  const circ   = 2 * Math.PI * r;
  const offset = circ * (1 - pct);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
      <svg width={110} height={110} style={{ flexShrink: 0 }}>
        <circle cx={55} cy={55} r={r} fill="none" stroke={dark ? 'rgba(255,255,255,0.07)' : 'rgba(124,58,237,0.08)'} strokeWidth={10} />
        <circle
          cx={55} cy={55} r={r} fill="none"
          stroke="url(#ringGrad)" strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 55 55)"
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.34,1.2,0.64,1)' }}
        />
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
        </defs>
        <text x={55} y={50} textAnchor="middle" fill={t.text} fontSize={20} fontWeight={800} fontFamily="Plus Jakarta Sans,sans-serif">{done}</text>
        <text x={55} y={66} textAnchor="middle" fill={t.muted} fontSize={10} fontWeight={600} fontFamily="Plus Jakarta Sans,sans-serif">of {goal}</text>
      </svg>
      <div>
        <p style={{ fontSize: 13, fontWeight: 700, color: t.text, marginBottom: 4 }}>Weekly Goal</p>
        <p style={{ fontSize: 12, color: t.sub, lineHeight: 1.6 }}>
          {done === 0
            ? 'Start your first workout!'
            : done >= goal
              ? '🎉 Goal reached this week!'
              : `${goal - done} more workout${goal - done > 1 ? 's' : ''} to reach your goal`}
        </p>
        <div style={{ marginTop: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {Array.from({ length: goal }).map((_, i) => (
            <div key={i} style={{
              width: 28, height: 28, borderRadius: 7,
              background: i < done
                ? 'linear-gradient(135deg,#7C3AED,#06b6d4)'
                : (dark ? 'rgba(255,255,255,0.06)' : 'rgba(124,58,237,0.07)'),
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'background 0.3s',
            }}>
              {i < done && <Ic d={IC.check} size={13} color="#fff" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   BAR CHART
───────────────────────────────────────────────────────────────────────────── */
function BarChart({ data, unit, dark, t }) {
  const max     = Math.max(...data.values, 1);
  const isEmpty = data.values.every(v => v === 0);
  const CHART_H = 120;

  return (
    <div>
      {isEmpty ? (
        <div style={{ height: CHART_H + 24, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Ic d={IC.info} size={28} color={t.muted} />
          <p style={{ fontSize: 12, color: t.muted, textAlign: 'center' }}>
            No data yet — complete workouts to see your chart
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: CHART_H, overflowX: 'auto', paddingBottom: 2 }}>
          {data.values.map((v, i) => {
            const pct    = v / max;
            const h      = Math.max(pct * (CHART_H - 4), v > 0 ? 8 : 0);
            const isPeak = v === max && v > 0;
            return (
              <div key={i} className="bar-col" style={{ minWidth: data.labels.length > 8 ? 28 : undefined }}>
                <div className="bar-track" style={{ height: CHART_H - 20 }}>
                  <div className="bar-tip">{v} {unit}</div>
                  <div
                    className="bar-fill"
                    style={{
                      height: h,
                      background: isPeak
                        ? 'linear-gradient(180deg,#7C3AED,#4F46E5)'
                        : dark
                          ? `rgba(124,58,237,${0.2 + pct * 0.5})`
                          : `rgba(124,58,237,${0.15 + pct * 0.45})`,
                      animationDelay: `${i * 0.05}s`,
                    }}
                  />
                </div>
                <span style={{ fontSize: 9.5, color: t.muted, fontWeight: 600, whiteSpace: 'nowrap' }}>
                  {data.labels[i]}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   LOADING SKELETON  ← NEW
   Shows while API data is loading so the page doesn't flash blank
───────────────────────────────────────────────────────────────────────────── */
function LoadingSkeleton({ t }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 20 }}>
      {[1,2,3,4].map(i => (
        <div key={i} className="stat-card">
          <div className="skeleton" style={{ width: 38, height: 38, borderRadius: 10, marginBottom: 12 }} />
          <div className="skeleton" style={{ width: '60%', height: 28, marginBottom: 8 }} />
          <div className="skeleton" style={{ width: '80%', height: 14 }} />
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   DASHBOARD
───────────────────────────────────────────────────────────────────────────── */
export default function Dashboard() {
  const { user }              = useAuth();
  const { dark, toggleTheme } = useTheme();
  const location = useLocation(); 
  const t = dark ? TK.dark : TK.light;

  const [period, setPeriod] = useState('week');

  // ← NEW: real data state — starts null so we know when loading is done
  const [statsData,   setStatsData]   = useState(null);
  const [sessions,    setSessions]    = useState([]);
  const [weeklyGoal,  setWeeklyGoal]  = useState(5);
  const [loading,     setLoading]     = useState(true);
  const [dataError,   setDataError]   = useState('');

  // ← NEW: fetch all data when the logged-in user loads the dashboard
  useEffect(() => {
    if (!user) return; // guests don't fetch

    async function loadDashboard() {
      try {
        setLoading(true);
        setDataError('');

        // Run all three fetches at the same time (faster than one-by-one)
        const [stats, goal, sessionList] = await Promise.all([
          fetchStats(),
          fetchCurrentGoal().catch(() => ({ weeklyGoal: 5 })), // default if goal not set yet
          fetchSessions(),
        ]);

        setStatsData(stats);
        setWeeklyGoal(goal?.targetWorkouts ?? 5);
        setSessions(sessionList);

      } catch (err) {
        console.error('Dashboard load error:', err);
        setDataError('Could not load your stats. Is the backend running?');
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [user, location.key]);

  // ← NEW: derive display values from real data (or safe defaults while loading)
  const workoutsDone   = statsData?.workoutsDone   ?? 0;
  const activeStreak   = statsData?.activeStreak   ?? 0;
  const totalSeconds   = statsData?.timeTrained    ?? 0;
  const caloriesBurned = statsData?.caloriesBurned ?? 0;
  const weeklyDone     = statsData?.weekly?.workoutsDone ?? 0;

  // ← NEW: build chart from real sessions array
  const weekChart = sessions.length > 0
    ? buildWeekChart(sessions)
    : { labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], values: [0,0,0,0,0,0,0], unit: 'min' };

  const chart = {
    week:  weekChart,
    month: { labels: ['W1','W2','W3','W4'], values: [0,0,0,0], unit: 'workouts' },
    year:  { labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], values: [0,0,0,0,0,0,0,0,0,0,0,0], unit: 'workouts' },
  };

  // ← NEW: recent sessions formatted for the activity feed (last 5 only)
  const recent = sessions.slice(0, 5).map(s => ({
    id:       s._id,
    type:     s.category.charAt(0).toUpperCase() + s.category.slice(1),
    name:     s.title,
    duration: formatTime(s.duration || 0), // format as mm:ss for display
    cal:      s.caloriesBurned || 0,
    date:     formatDate(s.date),
    color:    categoryColor(s.category),
  }));

  const hasWorkouts = workoutsDone > 0;
  const f = { fontFamily: "'Plus Jakarta Sans', sans-serif" };

  const STAT_CARDS = [
    { label: 'Workouts Done',   value: workoutsDone,              unit: '',  icon: IC.trophy,   color: '#eab308', bg: 'rgba(234,179,8,0.12)'   },
    { label: 'Active Streak',   value: activeStreak,              unit: 'd', icon: IC.zap,      color: '#9B5CF6', bg: 'rgba(124,58,237,0.14)'  },
    { label: 'Time Trained',    value: formatTime(totalSeconds),  unit: '',  icon: IC.clock,    color: '#22c55e', bg: 'rgba(34,197,94,0.12)'   },
    { label: 'Calories Burned', value: caloriesBurned,            unit: '',  icon: IC.flame,    color: '#f97316', bg: 'rgba(249,115,22,0.12)'  },
  ];

  return (
    <>
      <style>{buildCss(t)}</style>

      <div className="db-shell" style={{ background: t.bg, transition: 'background 0.3s', ...f }}>
        <Sidebar />

        {/* ════════════════ GUEST ════════════════ */}
        {!user && (
          <main style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', width: 420, height: 420, top: -100, right: -80, borderRadius: '50%', background: 'radial-gradient(circle,rgba(124,58,237,0.12),transparent 70%)', filter: 'blur(80px)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', width: 300, height: 300, bottom: -80, left: -60, borderRadius: '50%', background: 'radial-gradient(circle,rgba(79,70,229,0.09),transparent 70%)', filter: 'blur(80px)', pointerEvents: 'none' }} />

            <div style={{ textAlign: 'center', position: 'relative', zIndex: 1, maxWidth: 520 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: t.accentBg, border: `1px solid ${t.accentText}33`, borderRadius: 99, padding: '5px 14px', fontSize: 12, color: t.accentText, fontWeight: 600, marginBottom: 20 }}>
                <Ic d={IC.rocket} size={11} /> Free to explore
              </div>
              <div style={{ fontSize: 56, animation: 'floatY 4s ease-in-out infinite', marginBottom: 14 }}>💪</div>
              <h1 style={{ fontSize: 44, fontWeight: 900, color: t.text, lineHeight: 1.1, marginBottom: 12 }}>
                Welcome to<br />
                <span style={{ background: 'linear-gradient(135deg,#c4b5fd,#7C3AED)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>LumaFit</span>
              </h1>
              <p style={{ fontSize: 14, color: t.sub, lineHeight: 1.8, marginBottom: 24 }}>
                Browse 680+ workouts without an account.<br />Sign up free to track your progress.
              </p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link to="/register" className="cta"><Ic d={IC.rocket} size={13} /> Get Started Free</Link>
                <Link to="/login" className="outline">Log in</Link>
                <Link to="/explore" className="outline"><Ic d={IC.play} size={13} /> Browse Workouts</Link>
              </div>
              <div className="guest-strip" style={{ border: `1px solid ${t.border}`, background: t.card }}>
                {[['50K+','Athletes'],['680+','Workouts'],['98%','Satisfaction'],['Free','Forever']].map(([n,l],i) => (
                  <div key={i} className="guest-cell" style={{ borderRight: i < 3 ? `1px solid ${t.border}` : 'none' }}>
                    <p style={{ fontSize: 18, fontWeight: 800, color: t.text }}>{n}</p>
                    <p style={{ fontSize: 11, color: t.muted, marginTop: 2 }}>{l}</p>
                  </div>
                ))}
              </div>
            </div>
          </main>
        )}

        {/* ════════════════ LOGGED IN ════════════════ */}
        {user && (
          <main className="db-main">

            {/* ── Header ── */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 26, flexWrap: 'wrap', gap: 12, animation: 'up 0.35s ease both' }}>
              <div>
                <p style={{ fontSize: 10, letterSpacing: '0.15em', color: t.accentText, fontWeight: 700, textTransform: 'uppercase', marginBottom: 5 }}>Dashboard</p>
                <h1 style={{ fontSize: 26, fontWeight: 800, color: t.text, lineHeight: 1.2 }}>
                  Hey, {user.name?.split(' ')[0]}! 👋
                </h1>
                <p style={{ fontSize: 13, color: t.sub, marginTop: 4 }}>
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </p>
              </div>
              <button onClick={toggleTheme} aria-label="Toggle theme" style={{ width: 38, height: 38, borderRadius: 10, background: t.card, border: `1px solid ${t.border}`, color: t.sub, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0, transition: 'all 0.18s' }}>
                <Ic d={dark ? IC.sun : IC.moon} size={16} />
              </button>
            </div>

            {/* ← NEW: error banner (only shows if fetch fails) */}
            {dataError && (
              <div style={{ background: 'rgba(239,68,68,0.09)', border: '1px solid rgba(239,68,68,0.22)', borderRadius: 10, padding: '10px 16px', fontSize: 13, color: '#fca5a5', marginBottom: 18 }}>
                ⚠ {dataError}
              </div>
            )}

            {/* ── Category tiles ── */}
            <p style={{ fontSize: 10, fontWeight: 700, color: t.muted, textTransform: 'uppercase', letterSpacing: '0.14em', marginBottom: 10 }}>Categories</p>
            <div className="wk-grid">
              {WORKOUT_TILES.map(({ label, path, color, bg, icon }) => (
                <Link key={path} to={path} className="wk-tile">
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Ic d={icon} size={18} color={color} />
                  </div>
                  <span style={{ fontSize: 11.5, fontWeight: 700, color: t.text }}>{label}</span>
                </Link>
              ))}
            </div>

            {/* ── Hero stat cards ── */}
            <p style={{ fontSize: 10, fontWeight: 700, color: t.muted, textTransform: 'uppercase', letterSpacing: '0.14em', marginBottom: 10 }}>Today's Overview</p>
            <div className="hero-grid">
              {[
  {
    label: 'Heart Rate',
    // Heart rate card subtitle must follow workouts today
    value: statsData?.today?.heartRate ?? '—',
    unit:  statsData?.today?.heartRate ? 'bpm' : '',
    sub:   statsData?.today?.workoutsDone === 0
             ? 'No session today'
             : statsData?.today?.heartRate
               ? 'avg today'
               : 'No HR data',
    grad: ['#f97316','#ef4444'],
    icon: IC.heart,
  },
  {
    label: 'Time Trained',
    // show precise minutes+seconds using backend secondsTrained
    value: statsData?.today?.secondsTrained ? formatTime(statsData.today.secondsTrained) : '—',
    unit:  '',
    sub:   statsData?.today?.secondsTrained ? 'trained today' : 'No session today',
    grad: ['#9B5CF6','#7C3AED'],
    icon: IC.activity,
  },
  {
    label: 'Calories',
    // ← today's calories, not all-time
    value: statsData?.today?.caloriesBurned || '—',
    unit:  '',
    sub:   statsData?.today?.caloriesBurned
             ? 'kcal burned today'
             : 'No workout yet',
    grad: ['#06b6d4','#0891b2'],
    icon: IC.flame,
  },
].map(({ label, value, unit, sub, grad, icon }, i) => (
                <div key={i} className="hero-card" style={{ background: `linear-gradient(135deg,${grad[0]},${grad[1]})`, animationDelay: `${i * 0.07}s` }}>
                  <div style={{ marginBottom: 10, opacity: 0.88 }}><Ic d={icon} size={22} /></div>
                  <p style={{ fontSize: 11, fontWeight: 600, opacity: 0.8, letterSpacing: '0.04em', marginBottom: 5 }}>{label}</p>
                  <p style={{ fontSize: 30, fontWeight: 900, lineHeight: 1 }}>
                    {value}<span style={{ fontSize: 14, fontWeight: 700, marginLeft: 3 }}>{unit}</span>
                  </p>
                  <p style={{ fontSize: 10.5, opacity: 0.65, marginTop: 5 }}>{sub}</p>
                </div>
              ))}
            </div>

            {/* ── Stat cards (loading skeleton or real data) ── */}
            {/* ← NEW: show skeleton while loading, real cards after */}
            {loading ? <LoadingSkeleton t={t} /> : (
              <div className="stat-grid">
                {STAT_CARDS.map(({ label, value, unit, icon, color, bg }, i) => (
                  <div key={i} className="stat-card" style={{ animationDelay: `${i * 0.06}s` }}>
                    <div style={{ width: 38, height: 38, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                      <Ic d={icon} size={17} color={color} />
                    </div>
                    <p style={{ fontSize: 24, fontWeight: 800, color: t.text, lineHeight: 1 }}>
                      {value}<span style={{ fontSize: 13, marginLeft: 2, fontWeight: 600 }}>{unit}</span>
                    </p>
                    <p style={{ fontSize: 12, color: t.sub, marginTop: 4 }}>{label}</p>
                  </div>
                ))}
              </div>
            )}

            {/* ── Empty CTA ── */}
            {!loading && !hasWorkouts && (
              <div className="empty-card" style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 50, animation: 'floatY 4s ease-in-out infinite', marginBottom: 14 }}>🏋️</div>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: t.text, marginBottom: 8 }}>No workouts yet</h3>
                <p style={{ fontSize: 13, color: t.sub, lineHeight: 1.75, marginBottom: 22 }}>
                  Complete your first workout and your real stats,<br />charts and streak will appear right here.
                </p>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <Link to="/explore" className="cta"><Ic d={IC.play} size={13} /> Start a Workout</Link>
                  <Link to="/strength" className="outline"><Ic d={IC.dumbbell} size={13} /> Strength</Link>
                </div>
              </div>
            )}

            {/* ── Chart + Weekly goal ── */}
            <div className="bot-grid">
              <div className="s-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 700, color: t.text }}>Workout History</p>
                    <p style={{ fontSize: 11, color: t.muted, marginTop: 2 }}>
                      {chart[period].unit} per {period === 'week' ? 'day' : period === 'month' ? 'week' : 'month'}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 4, background: dark ? 'rgba(255,255,255,0.05)' : 'rgba(124,58,237,0.06)', borderRadius: 10, padding: 3 }}>
                    {['week','month','year'].map(p => (
                      <button
                        key={p} className="chart-tab"
                        onClick={() => setPeriod(p)}
                        style={{
                          background: period === p ? 'linear-gradient(135deg,#7C3AED,#4F46E5)' : 'transparent',
                          color: period === p ? '#fff' : t.muted,
                          boxShadow: period === p ? '0 2px 8px rgba(124,58,237,0.35)' : 'none',
                        }}
                      >
                        {p.charAt(0).toUpperCase() + p.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                <BarChart data={chart[period]} unit={chart[period].unit} dark={dark} t={t} />

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
                  <span style={{ fontSize: 10, color: t.muted }}>
                    {chart[period].values.filter(v => v > 0).length} active {period === 'week' ? 'days' : period === 'month' ? 'weeks' : 'months'}
                  </span>
                  <span style={{ fontSize: 10, color: t.muted }}>
                    Total: {chart[period].values.reduce((a, b) => a + b, 0)} {chart[period].unit}
                  </span>
                </div>
              </div>

              {/* Weekly goal + activity ring */}
              <div className="s-card">
                <p style={{ fontSize: 14, fontWeight: 700, color: t.text, marginBottom: 18 }}>This Week</p>
                {/* ← CHANGED: now uses real weeklyDone and weeklyGoal */}
                <ActivityRing done={weeklyDone} goal={weeklyGoal} dark={dark} t={t} />

                <div style={{ height: 1, background: t.border, margin: '18px 0' }} />

                <p style={{ fontSize: 11, fontWeight: 700, color: t.muted, textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 10 }}>
                  Quick Start
                </p>
                {WORKOUT_TILES.slice(0, 3).map(({ label, path, color, bg, icon }) => (
                  <Link
                    key={path} to={path}
                    style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0', borderBottom: `1px solid ${t.border}`, textDecoration: 'none', transition: 'opacity 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.opacity = '0.7'}
                    onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                  >
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Ic d={icon} size={14} color={color} />
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 600, color: t.text, flex: 1 }}>{label}</span>
                    <Ic d={IC.chevR} size={14} color={t.muted} />
                  </Link>
                ))}
              </div>
            </div>

            {/* ── Recent activity ── */}
            <div className="s-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <p style={{ fontSize: 14, fontWeight: 700, color: t.text }}>Recent Activity</p>
                {recent.length > 0 && (
                  <Link to="/progress" style={{ fontSize: 12, color: t.accentText, textDecoration: 'none', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3 }}>
                    All <Ic d={IC.chevR} size={12} />
                  </Link>
                )}
              </div>

              {recent.length === 0 && !loading ? (
                <div style={{ textAlign: 'center', padding: '28px 0' }}>
                  <Ic d={IC.award} size={36} color={t.muted} />
                  <p style={{ fontSize: 13, color: t.muted, marginTop: 10 }}>
                    Your completed workouts will appear here
                  </p>
                  <Link to="/explore" className="cta" style={{ marginTop: 16, display: 'inline-flex' }}>
                    <Ic d={IC.play} size={13} /> Find a Workout
                  </Link>
                </div>
              ) : (
                recent.map((item) => (
                  <div key={item.id} className="activity-row">
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: `${item.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Ic d={IC.dumbbell} size={16} color={item.color} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 13, fontWeight: 700, color: t.text }}>{item.name}</p>
                      <p style={{ fontSize: 11, color: t.muted, marginTop: 2 }}>{item.type} · {item.duration} · {item.cal} kcal</p>
                    </div>
                    <span style={{ fontSize: 11, color: t.muted, whiteSpace: 'nowrap', flexShrink: 0 }}>{item.date}</span>
                  </div>
                ))
              )}
            </div>

            <AiCoachWidget />
          </main>
        )}
      </div>
    </>
  );
}