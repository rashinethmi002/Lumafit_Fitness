/**
 * WorkoutPage.jsx  →  src/pages/WorkoutPage.jsx
 */

import { useState, useEffect, useRef } from 'react';
import {
  X, Play, Pause, Square, ChevronRight, Clock, Flame,
  BarChart2, Award, Loader2, CheckCircle2, Trophy, RotateCcw,
  ChevronUp, ArrowDownUp, Minus, MoveRight, Dumbbell,
  MoveUp, ArrowUp, ChevronsUp, Layers, Weight,
  ChevronDown, ArrowUpRight, ArrowLeftRight, Expand, MoveDown,
  Zap, Activity, RefreshCw, Wind, TrendingUp, Repeat,
  ArrowUpFromLine, Shuffle, Waves,
  Moon, Triangle, Shield, Star, Sun, Heart, FlipVertical, Sprout,
} from 'lucide-react';

import Sidebar from '../components/Sidebar';
import { useTheme } from '../context/ThemeContext';
import SaveButton from '../components/SaveButton';

// ─────────────────────────────────────────────────────────────
//  API HELPER
// ─────────────────────────────────────────────────────────────
export function apiFetch(path, options = {}) {
  let token = null;
  try {
    const raw = localStorage.getItem('lumafit_user');
    if (raw) token = JSON.parse(raw).token;
  } catch (e) {
    console.error('Token parse error:', e);
  }
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return fetch(path, { ...options, headers });
}

// ─────────────────────────────────────────────────────────────
//  ICON MAP
// ─────────────────────────────────────────────────────────────
export const ICON_MAP = {
  ChevronUp, ArrowDownUp, Minus, MoveRight, Dumbbell,
  MoveUp, ArrowUp, ChevronsUp, Layers, Weight,
  ChevronDown, ArrowUpRight, ArrowLeftRight, Expand, MoveDown,
  Zap, Activity, RefreshCw, Wind, TrendingUp, Repeat,
  ArrowUpFromLine, Flame,
  Shuffle, RotateCcw, Waves,
  Moon, Triangle, Shield, Star, Sun, Heart, FlipVertical, Sprout,
};

// ─────────────────────────────────────────────────────────────
//  FALLBACK IMAGES
// ─────────────────────────────────────────────────────────────
const MUSCLE_IMAGES = {
  chest:       'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&q=80',
  legs:        'https://images.unsplash.com/photo-1574680178050-55c6a6a96e0a?w=600&q=80',
  core:        'https://images.unsplash.com/photo-1566241142559-40e1dab266c6?w=600&q=80',
  back:        'https://images.unsplash.com/photo-1598971639058-fab3c3109a00?w=600&q=80',
  shoulders:   'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=600&q=80',
  hamstrings:  'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600&q=80',
  glutes:      'https://images.unsplash.com/photo-1597452485669-2c7bb5fef90d?w=600&q=80',
  triceps:     'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&q=80',
  biceps:      'https://images.unsplash.com/photo-1616803689943-5601631c7fec?w=600&q=80',
  'full body': 'https://images.unsplash.com/photo-1609899537878-48b8e4874e8f?w=600&q=80',
  hips:        'https://images.unsplash.com/photo-1552196563-55cd4e45efb3?w=600&q=80',
  arms:        'https://images.unsplash.com/photo-1581009137042-c552e485697a?w=600&q=80',
};
export const fallbackImg = (mg) =>
  MUSCLE_IMAGES[mg?.toLowerCase()] ||
  'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&q=80';

// ─────────────────────────────────────────────────────────────
//  HELPERS
// ─────────────────────────────────────────────────────────────
export function fmt(s) {
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function defaultSteps(ex) {
  return [
    `Set up correctly for ${ex.name} — position matters more than speed.`,
    'Engage your core and maintain a neutral spine throughout.',
    'Perform the movement through a full, controlled range of motion.',
    'Pause briefly at peak contraction before returning under control.',
    'Exhale on exertion, inhale on the return. Keep breathing steady.',
  ];
}

function defaultMuscles(mg) {
  const map = {
    chest:       [{ name:'Chest', pct:88 }, { name:'Triceps', pct:65 }, { name:'Shoulders', pct:50 }],
    legs:        [{ name:'Quads', pct:85 }, { name:'Glutes', pct:75 }, { name:'Hamstrings', pct:60 }],
    back:        [{ name:'Lats', pct:85 }, { name:'Rhomboids', pct:70 }, { name:'Biceps', pct:55 }],
    shoulders:   [{ name:'Shoulders', pct:88 }, { name:'Triceps', pct:55 }, { name:'Traps', pct:45 }],
    core:        [{ name:'Core', pct:92 }, { name:'Shoulders', pct:45 }, { name:'Glutes', pct:38 }],
    hamstrings:  [{ name:'Hamstrings', pct:90 }, { name:'Glutes', pct:80 }, { name:'Back', pct:50 }],
    glutes:      [{ name:'Glutes', pct:92 }, { name:'Hamstrings', pct:70 }, { name:'Core', pct:35 }],
    triceps:     [{ name:'Triceps', pct:90 }, { name:'Chest', pct:45 }, { name:'Shoulders', pct:30 }],
    biceps:      [{ name:'Biceps', pct:90 }, { name:'Forearms', pct:55 }, { name:'Shoulders', pct:30 }],
    'full body': [{ name:'Legs', pct:80 }, { name:'Core', pct:70 }, { name:'Upper Body', pct:65 }],
    hips:        [{ name:'Hip Flexors', pct:88 }, { name:'Glutes', pct:75 }, { name:'Core', pct:50 }],
    arms:        [{ name:'Biceps', pct:80 }, { name:'Triceps', pct:75 }, { name:'Forearms', pct:55 }],
  };
  return map[mg?.toLowerCase()] || [{ name: mg || 'Primary', pct:80 }, { name:'Core', pct:40 }];
}

// ─────────────────────────────────────────────────────────────
//  CSS
// ─────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Bebas+Neue&display=swap');
  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }

  @keyframes wp-fadeUp  { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
  @keyframes wp-slideUp { from{opacity:0;transform:translateY(100%)} to{opacity:1;transform:translateY(0)} }
  @keyframes wp-scaleIn { from{opacity:0;transform:scale(.96)} to{opacity:1;transform:scale(1)} }
  @keyframes wp-spin    { to{transform:rotate(360deg)} }

  .wp-shell { display:flex; min-height:100vh; background:#0c0c18; }
  .wp-content-col { flex:1; min-width:0; overflow-y:auto; }
  @media(max-width:768px) { .wp-content-col { padding-top:56px; } }

  .wp-root {
    font-family:'Manrope',sans-serif; background:#0c0c18; min-height:100%; color:#fff;
    --accent:#7C3AED; --accent-soft:rgba(124,58,237,.18); --accent-border:rgba(124,58,237,.38);
    --accent-text:#a78bfa; --accent-glow:rgba(124,58,237,.4);
  }

  .wp-hero { position:relative; height:400px; overflow:hidden; }
  .wp-hero-img { width:100%; height:100%; object-fit:cover; filter:brightness(.38) saturate(1.1); }
  .wp-hero-overlay { position:absolute; inset:0; background:linear-gradient(180deg,rgba(12,12,24,.1) 0%,rgba(12,12,24,.5) 55%,#0c0c18 100%); }
  .wp-hero-content { position:absolute; bottom:0; left:0; right:0; padding:0 48px 36px; animation:wp-fadeUp .6s ease both; }
  .wp-hero-badge { display:inline-flex; align-items:center; gap:6px; background:var(--accent-soft); border:1px solid var(--accent-border); border-radius:20px; padding:5px 14px; font-size:11px; font-weight:700; color:var(--accent-text); letter-spacing:.12em; margin-bottom:12px; }
  .wp-hero-title { font-family:'Bebas Neue',sans-serif; font-size:68px; letter-spacing:.04em; line-height:1; color:#fff; }
  .wp-hero-title span { color:var(--accent-text); }
  .wp-hero-meta { display:flex; gap:18px; flex-wrap:wrap; margin-top:14px; }
  .wp-hero-chip { display:flex; align-items:center; gap:5px; font-size:13px; color:rgba(255,255,255,.5); font-weight:600; }
  .wp-hero-chip svg { color:var(--accent-text); }

  .wp-body { padding:0 48px 72px; }
  .wp-info { display:grid; grid-template-columns:1fr 1fr; gap:20px; padding-top:32px; margin-bottom:32px; animation:wp-fadeUp .5s .08s ease both; }
  .wp-info-card { background:rgba(255,255,255,.03); border:1px solid rgba(255,255,255,.07); border-radius:16px; padding:22px; }
  .wp-info-label { font-size:10px; letter-spacing:.18em; color:var(--accent-text); opacity:.6; font-weight:700; margin-bottom:10px; display:block; }
  .wp-info-text { font-size:13px; color:rgba(255,255,255,.45); line-height:1.8; }
  .wp-equip-list { display:flex; flex-direction:column; gap:7px; margin-top:2px; }
  .wp-equip-item { display:flex; align-items:center; gap:10px; font-size:13px; color:rgba(255,255,255,.6); font-weight:500; }
  .wp-equip-dot { width:6px; height:6px; border-radius:50%; background:var(--accent); flex-shrink:0; }

  .wp-banner { display:flex; align-items:center; gap:16px; background:rgba(52,211,153,.07); border:1px solid rgba(52,211,153,.22); border-radius:14px; padding:16px 20px; margin-bottom:24px; animation:wp-fadeUp .4s ease both; }
  .wp-banner-icon { color:#34d399; flex-shrink:0; }
  .wp-banner-text { flex:1; }
  .wp-banner-title { font-size:14px; font-weight:800; color:#34d399; margin-bottom:2px; }
  .wp-banner-sub { font-size:12px; color:rgba(255,255,255,.35); }
  .wp-banner-close { background:none; border:none; color:rgba(255,255,255,.25); cursor:pointer; padding:4px; }
  .wp-banner-close:hover { color:rgba(255,255,255,.6); }

  .wp-filter-bar { display:flex; align-items:center; gap:10px; margin-bottom:20px; flex-wrap:wrap; animation:wp-fadeUp .5s .12s ease both; }
  .wp-filter-label { font-size:11px; letter-spacing:.14em; font-weight:700; color:rgba(255,255,255,.22); margin-right:4px; }
  .wp-filter-btn { padding:7px 16px; border-radius:20px; border:1px solid rgba(255,255,255,.1); background:rgba(255,255,255,.04); color:rgba(255,255,255,.42); font-size:12px; font-weight:700; font-family:'Manrope',sans-serif; cursor:pointer; transition:all .18s; letter-spacing:.04em; }
  .wp-filter-btn:hover { border-color:var(--accent-border); color:var(--accent-text); background:var(--accent-soft); }
  .wp-filter-btn.active { background:var(--accent-soft); border-color:rgba(124,58,237,.5); color:#c4b5fd; }

  .wp-section-hdr { display:flex; align-items:baseline; justify-content:space-between; margin-bottom:16px; }
  .wp-section-title { font-size:20px; font-weight:800; color:#fff; }
  .wp-section-count { font-size:13px; color:rgba(255,255,255,.25); font-weight:600; }

  .wp-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(175px,1fr)); gap:12px; animation:wp-fadeUp .5s .16s ease both; }
  .wp-card { background:rgba(255,255,255,.03); border:1px solid rgba(255,255,255,.07); border-radius:12px; overflow:hidden; cursor:pointer; position:relative; transition:border-color .2s,transform .2s,background .2s; }
  .wp-card:hover { border-color:var(--accent-border); transform:translateY(-2px); background:var(--accent-soft); }
  .wp-card-img-wrap { position:relative; height:110px; overflow:hidden; background:#141428; }
  .wp-card-img { width:100%; height:100%; object-fit:cover; transition:transform .4s; }
  .wp-card:hover .wp-card-img { transform:scale(1.05); }
  .wp-card-img-overlay { position:absolute; inset:0; background:linear-gradient(180deg,transparent 30%,rgba(12,12,24,.9) 100%); }
  .wp-card-diff { position:absolute; top:7px; right:7px; font-size:9px; font-weight:700; padding:3px 8px; border-radius:20px; letter-spacing:.07em; }
  .diff-beginner { background:rgba(52,211,153,.14); color:#34d399; border:1px solid rgba(52,211,153,.24); }
  .diff-intermediate { background:rgba(251,191,36,.14); color:#fbbf24; border:1px solid rgba(251,191,36,.24); }
  .diff-advanced { background:rgba(248,113,113,.14); color:#f87171; border:1px solid rgba(248,113,113,.24); }
  .wp-card-icon-wrap { position:absolute; bottom:8px; left:9px; width:26px; height:26px; border-radius:7px; background:var(--accent); opacity:.9; display:flex; align-items:center; justify-content:center; }
  .wp-card-save-btn { position:absolute; top:6px; left:7px; background:rgba(0,0,0,.45); border-radius:50%; backdrop-filter:blur(6px); z-index:2; }
  .wp-card-done-badge { position:absolute; top:7px; left:7px; width:22px; height:22px; border-radius:50%; background:rgba(52,211,153,.2); border:1px solid rgba(52,211,153,.4); display:flex; align-items:center; justify-content:center; }
  .wp-card-body { padding:10px 11px 11px; }
  .wp-card-name { font-size:13px; font-weight:700; color:#fff; margin-bottom:5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .wp-card-meta { display:flex; align-items:center; justify-content:space-between; }
  .wp-card-dur { display:flex; align-items:center; gap:4px; font-size:11px; color:var(--accent-text); font-weight:600; }
  .wp-card-muscle { font-size:10px; color:rgba(255,255,255,.28); background:rgba(255,255,255,.05); border-radius:20px; padding:2px 7px; font-weight:600; }
  .wp-card-arrow { position:absolute; bottom:11px; right:11px; color:rgba(255,255,255,.12); transition:color .2s,transform .2s; }
  .wp-card:hover .wp-card-arrow { color:var(--accent-text); transform:translateX(3px); }

  .wp-state { grid-column:1/-1; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:64px 0; color:rgba(255,255,255,.25); gap:14px; }
  .wp-spin { animation:wp-spin 1s linear infinite; color:var(--accent); }
  .wp-state-text { font-size:14px; font-weight:600; }

  .wp-error { grid-column:1/-1; background:rgba(248,113,113,.07); border:1px solid rgba(248,113,113,.2); border-radius:14px; padding:24px 28px; display:flex; flex-direction:column; gap:10px; }
  .wp-error-title { font-size:15px; font-weight:800; color:#f87171; }
  .wp-error-msg { font-size:13px; color:rgba(255,255,255,.4); line-height:1.7; }
  .wp-error-hint { font-size:12px; color:rgba(255,255,255,.25); line-height:1.8; }
  .wp-error-hint code { background:rgba(255,255,255,.07); border-radius:5px; padding:2px 6px; font-size:11px; color:var(--accent-text); }
  .wp-retry { align-self:flex-start; padding:8px 18px; border-radius:10px; border:none; background:rgba(248,113,113,.15); color:#f87171; font-size:13px; font-weight:700; font-family:'Manrope',sans-serif; cursor:pointer; transition:background .18s; }
  .wp-retry:hover { background:rgba(248,113,113,.28); }

  .wp-backdrop { position:fixed; inset:0; background:rgba(0,0,0,.8); z-index:300; display:flex; align-items:flex-end; animation:wp-scaleIn .2s ease; }
  .wp-modal { width:100%; max-height:92vh; background:#13132a; border-radius:24px 24px 0 0; border-top:1px solid var(--accent-border); overflow-y:auto; animation:wp-slideUp .3s ease; }
  .wp-modal-hero { position:relative; height:230px; overflow:hidden; }
  .wp-modal-hero-img { width:100%; height:100%; object-fit:cover; filter:brightness(.48); }
  .wp-modal-hero-overlay { position:absolute; inset:0; background:linear-gradient(180deg,transparent 28%,#13132a 100%); }
  .wp-modal-close { position:absolute; top:14px; right:14px; width:34px; height:34px; border-radius:50%; background:rgba(0,0,0,.5); border:none; color:#fff; cursor:pointer; display:flex; align-items:center; justify-content:center; backdrop-filter:blur(8px); transition:background .2s; }
  .wp-modal-close:hover { background:var(--accent-soft); }
  .wp-modal-body { padding:0 26px 32px; }
  .wp-modal-name { font-size:26px; font-weight:800; color:#fff; margin-bottom:10px; }
  .wp-modal-chips { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:18px; }
  .wp-modal-chip { display:flex; align-items:center; gap:5px; background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.09); border-radius:20px; padding:5px 12px; font-size:12px; color:rgba(255,255,255,.5); font-weight:600; }
  .wp-modal-chip svg { color:var(--accent-text); }
  .wp-modal-desc { font-size:14px; color:rgba(255,255,255,.42); line-height:1.8; margin-bottom:22px; }

  .wp-steps-label { font-size:10px; letter-spacing:.18em; color:var(--accent-text); opacity:.6; font-weight:700; margin-bottom:10px; display:block; }
  .wp-steps { display:flex; flex-direction:column; gap:9px; margin-bottom:26px; }
  .wp-step { display:flex; align-items:flex-start; gap:11px; background:rgba(255,255,255,.03); border:1px solid rgba(255,255,255,.06); border-radius:10px; padding:11px 13px; }
  .wp-step-num { width:22px; height:22px; border-radius:50%; background:var(--accent-soft); border:1px solid var(--accent-border); display:flex; align-items:center; justify-content:center; font-size:11px; font-weight:800; color:var(--accent-text); flex-shrink:0; margin-top:1px; }
  .wp-step-text { font-size:13px; color:rgba(255,255,255,.5); line-height:1.6; }

  .wp-muscles { margin-bottom:26px; }
  .wp-muscle-bars { display:flex; flex-direction:column; gap:10px; margin-top:10px; }
  .wp-muscle-row { display:flex; align-items:center; gap:12px; }
  .wp-muscle-lbl { font-size:12px; color:rgba(255,255,255,.42); width:100px; font-weight:600; }
  .wp-muscle-track { flex:1; height:5px; border-radius:3px; background:rgba(255,255,255,.07); overflow:hidden; }
  .wp-muscle-fill { height:100%; border-radius:3px; background:linear-gradient(90deg,var(--accent),var(--accent-text)); transition:width 1s ease; }
  .wp-muscle-pct { font-size:12px; color:var(--accent-text); font-weight:700; width:34px; text-align:right; }

  .wp-timer-section { background:var(--accent-soft); border:1px solid var(--accent-border); border-radius:16px; padding:22px; text-align:center; margin-bottom:20px; }
  .wp-timer-label { font-size:10px; letter-spacing:.18em; color:var(--accent-text); opacity:.7; font-weight:700; margin-bottom:12px; display:block; }
  .wp-timer-ring { position:relative; width:110px; height:110px; margin:0 auto 12px; }
  .wp-timer-ring svg { transform:rotate(-90deg); }
  .wp-ring-bg { fill:none; stroke:rgba(255,255,255,.06); stroke-width:6; }
  .wp-ring-prog { fill:none; stroke-width:6; stroke-linecap:round; stroke-dasharray:283; transition:stroke-dashoffset .9s linear; }
  .wp-timer-text { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; }
  .wp-timer-num { font-size:28px; font-weight:800; color:#fff; line-height:1; font-variant-numeric:tabular-nums; }
  .wp-timer-sub { font-size:10px; color:rgba(255,255,255,.28); margin-top:2px; }
  .wp-timer-status { font-size:13px; color:rgba(255,255,255,.32); margin-bottom:14px; }
  .wp-timer-controls { display:flex; gap:10px; justify-content:center; flex-wrap:wrap; }

  .wp-btn { display:flex; align-items:center; gap:7px; padding:10px 20px; border-radius:10px; border:none; font-size:14px; font-weight:700; font-family:'Manrope',sans-serif; cursor:pointer; transition:transform .15s; }
  .wp-btn:hover { transform:translateY(-1px); }
  .wp-btn-play { background:linear-gradient(135deg,var(--accent),#4F46E5); color:#fff; box-shadow:0 4px 14px var(--accent-glow); }
  .wp-btn-pause { background:rgba(251,191,36,.12); color:#fbbf24; border:1px solid rgba(251,191,36,.25) !important; }
  .wp-btn-stop { background:rgba(248,113,113,.1); color:#f87171; border:1px solid rgba(248,113,113,.2) !important; }
  .wp-btn-save { background:linear-gradient(135deg,#34d399,#059669); color:#fff; box-shadow:0 4px 14px rgba(52,211,153,.3); }
  .wp-btn-save:disabled { opacity:.55; cursor:not-allowed; transform:none; }
  .wp-btn-again { background:rgba(255,255,255,.04); color:rgba(255,255,255,.5); border:1px solid rgba(255,255,255,.1) !important; }
  .wp-btn-again:hover { border-color:var(--accent-border) !important; color:var(--accent-text); background:var(--accent-soft); }
  .wp-btn-next { background:rgba(124,58,237,.12); color:var(--accent-text); border:1px solid var(--accent-border) !important; }
  .wp-btn-next:hover { background:rgba(124,58,237,.25); }

  .wp-next-preview { display:flex; align-items:center; gap:10px; background:rgba(255,255,255,.03); border:1px solid rgba(255,255,255,.07); border-radius:10px; padding:10px 14px; margin-top:14px; font-size:12px; color:rgba(255,255,255,.35); font-weight:600; }
  .wp-next-preview-img { width:36px; height:36px; border-radius:7px; object-fit:cover; flex-shrink:0; opacity:.7; }
  .wp-next-preview-info { display:flex; flex-direction:column; gap:2px; text-align:left; }
  .wp-next-preview-label { font-size:9px; letter-spacing:.14em; color:var(--accent-text); opacity:.5; font-weight:700; }
  .wp-next-preview-name { font-size:13px; color:rgba(255,255,255,.6); font-weight:700; }

  .wp-alldone { text-align:center; padding:36px 0 20px; animation:wp-fadeUp .4s ease; }
  .wp-alldone-icon { font-size:52px; margin-bottom:12px; }
  .wp-alldone-title { font-size:26px; font-weight:800; color:#fff; margin-bottom:6px; }
  .wp-alldone-sub { font-size:14px; color:rgba(255,255,255,.35); margin-bottom:24px; line-height:1.6; }
  .wp-alldone-stats { display:flex; gap:12px; justify-content:center; flex-wrap:wrap; margin-bottom:24px; }
  .wp-alldone-stat { background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.09); border-radius:14px; padding:16px 22px; min-width:95px; }
  .wp-alldone-stat-val { font-size:26px; font-weight:800; color:var(--accent-text); line-height:1; }
  .wp-alldone-stat-lbl { font-size:10px; color:rgba(255,255,255,.3); margin-top:5px; letter-spacing:.1em; font-weight:700; }

  .wp-done { text-align:center; padding:14px 0 6px; animation:wp-fadeUp .4s ease; }
  .wp-done-icon { font-size:32px; margin-bottom:8px; }
  .wp-done-title { font-size:18px; font-weight:800; color:#fff; margin-bottom:4px; }
  .wp-done-sub { font-size:13px; color:rgba(255,255,255,.32); margin-bottom:18px; }
  .wp-done-stats { display:flex; gap:12px; justify-content:center; flex-wrap:wrap; margin-bottom:18px; }
  .wp-done-stat { background:rgba(255,255,255,.05); border:1px solid rgba(255,255,255,.09); border-radius:12px; padding:12px 18px; min-width:90px; }
  .wp-done-stat-val { font-size:22px; font-weight:800; color:var(--accent-text); line-height:1; }
  .wp-done-stat-lbl { font-size:10px; color:rgba(255,255,255,.3); margin-top:4px; letter-spacing:.1em; font-weight:700; }
  .wp-done-actions { display:flex; gap:10px; justify-content:center; flex-wrap:wrap; }
  .wp-save-note { font-size:11px; color:rgba(255,255,255,.2); margin-top:10px; }

  @media(max-width:768px) {
    .wp-hero { height:300px; }
    .wp-hero-content { padding:0 20px 28px; }
    .wp-hero-title { font-size:44px; }
    .wp-body { padding:0 18px 52px; }
    .wp-info { grid-template-columns:1fr; }
    .wp-grid { grid-template-columns:repeat(auto-fill,minmax(148px,1fr)); gap:10px; }
    .wp-modal-body { padding:0 16px 26px; }
  }
  @media(max-width:400px) {
    .wp-hero-title { font-size:36px; }
    .wp-grid { grid-template-columns:1fr 1fr; }
  }
`;

// ─────────────────────────────────────────────────────────────
//  EXERCISE MODAL
// ─────────────────────────────────────────────────────────────
function ExerciseModal({ exercise, category, exerciseList, onClose, onExerciseComplete, onSelectExercise }) {
  const [timerState,    setTimerState]    = useState('idle');
  const [remaining,     setRemaining]     = useState(exercise.duration);
const [savingSession, setSavingSession] = useState(false);
  const [sessionSaved,  setSessionSaved]  = useState(false);
  const hasPostedRef = useRef(false);
  const [allDone,       setAllDone]       = useState(false);
  const intervalRef  = useRef(null);
  const startTimeRef = useRef(null);
  const elapsedRef   = useRef(0);
  const total        = exercise.duration;

  const currentIndex = exerciseList?.findIndex(
    e => (e._id || e.id) === (exercise._id || exercise.id)
  ) ?? -1;
  const isLast       = currentIndex === (exerciseList?.length ?? 0) - 1;
  const nextExercise = !isLast ? exerciseList?.[currentIndex + 1] : null;

useEffect(() => {
    clearInterval(intervalRef.current);
    setRemaining(exercise.duration);
    setTimerState('idle');
    setSavingSession(false);
    setSessionSaved(false);
    setAllDone(false);
    elapsedRef.current = 0;
    hasPostedRef.current = false;
  }, [exercise]);

  useEffect(() => () => clearInterval(intervalRef.current), []);

  const getElapsedSeconds = () => {
    const currentElapsed = timerState === 'running' && startTimeRef.current
      ? elapsedRef.current + Math.floor((Date.now() - startTimeRef.current) / 1000)
      : elapsedRef.current;
    return Math.min(total, Math.max(0, currentElapsed));
  };

  const tick = () => {
    startTimeRef.current = Date.now();
    intervalRef.current = setInterval(() => {
      setRemaining(prev => {
        const newRemaining = prev - 1;
        if (newRemaining <= 0) {
          clearInterval(intervalRef.current);
          elapsedRef.current = total;
          setTimerState('done');
          setRemaining(0);
          // Auto-save when timer completes
          setTimeout(() => {
            const secondsDone = total; // full duration completed
            const cals = Math.round((exercise.caloriesPerMin / 60) * secondsDone);
            handleAutoSave(secondsDone, cals);
          }, 500);
          return 0;
        }
        return newRemaining;
      });
    }, 1000);
  };

const handleAutoSave = async (secondsDone, cals) => {
    // Prevent any double POST for this exercise
    if (hasPostedRef.current) return;
    if (sessionSaved || savingSession) return;

    hasPostedRef.current = true;
    setSavingSession(true);

    try {
      const res = await apiFetch('/api/sessions', {
        method: 'POST',
        body: JSON.stringify({
          category,
          title:         `${category.charAt(0).toUpperCase() + category.slice(1)} — ${exercise.name}`,
          duration:       secondsDone,
          caloriesBurned: cals,
          completedFully: true,
          exercises: [{
            exerciseId: exercise._id || exercise.id,
            name:       exercise.name,
            duration:   secondsDone,
            completed:  true,
          }],
        }),
      });
      if (!res.ok) throw new Error(`Status ${res.status}`);

      setSessionSaved(true);
      setSavingSession(false);
      onExerciseComplete?.({ name: exercise.name, duration: secondsDone, calories: cals });

      // Auto-advance after 1.5 seconds
      setTimeout(() => {
        goNext();
      }, 1500);
    } catch (err) {
      // allow retry if it failed (but still only once per attempt)
      setSavingSession(false);
      hasPostedRef.current = false;
      setSessionSaved(false);
      console.error('Auto-save error:', err);
    }
  };

  const start  = () => {
    if (timerState === 'running') return;
    setTimerState('running');
    tick();
  };
  const pause  = () => {
    if (timerState !== 'running') return;
    clearInterval(intervalRef.current);
    elapsedRef.current += Math.floor((Date.now() - startTimeRef.current) / 1000);
    elapsedRef.current = Math.min(total, elapsedRef.current);
    setRemaining(Math.max(0, total - elapsedRef.current));
    setTimerState('paused');
  };
  const resume = () => {
    if (timerState !== 'paused') return;
    setTimerState('running');
    tick();
  };
  const stop   = () => {
    clearInterval(intervalRef.current);
    setRemaining(total);
    elapsedRef.current = 0;
    setTimerState('idle');
    setSavingSession(false);
    setSessionSaved(false);
  };

  const goNext = () => {
    clearInterval(intervalRef.current);
    if (isLast) { setAllDone(true); } else { onSelectExercise(nextExercise); }
  };

  const saveSession = async () => {
    setSavingSession(true);
    const elapsedSeconds = getElapsedSeconds();
    const secondsDone = Math.max(1, elapsedSeconds);
    const cals = Math.round((exercise.caloriesPerMin / 60) * secondsDone);
    try {
      console.debug('[DEV] Saving session payload:', { secondsDone, remaining, total, elapsedSeconds, exerciseId: exercise._id || exercise.id });
      // debug payload to confirm duration sent to backend
      console.debug('[DEV] saveSession -> POST /api/sessions duration secondsDone:', secondsDone, 'elapsedSeconds:', elapsedSeconds, 'total:', total);
      await handleAutoSave(secondsDone, cals);
    } finally {
      setSavingSession(false);
    }
  };

  const circumference = 283;
  const offset     = circumference * (remaining / total);
  const ringColor  = remaining < total * 0.25 ? '#f87171' : remaining < total * 0.5 ? '#fbbf24' : 'var(--accent)';
  const steps      = exercise.steps?.length   ? exercise.steps   : defaultSteps(exercise);
  const muscles    = exercise.muscles?.length ? exercise.muscles : defaultMuscles(exercise.muscleGroup);
  const img        = exercise.image || fallbackImg(exercise.muscleGroup);
  const secondsDone = getElapsedSeconds();
  const calsEarned  = Math.round((exercise.caloriesPerMin / 60) * secondsDone);
  const nextImg     = nextExercise ? (nextExercise.image || fallbackImg(nextExercise.muscleGroup)) : null;

  return (
    <div className="wp-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="wp-modal">
        {allDone ? (
          <>
            <div className="wp-modal-hero">
              <img src={img} alt="All Done" className="wp-modal-hero-img" style={{ filter:'brightness(.25) saturate(.5)' }}/>
              <div className="wp-modal-hero-overlay"/>
              <button className="wp-modal-close" onClick={onClose}><X size={15}/></button>
            </div>
            <div className="wp-modal-body">
              <div className="wp-alldone">
                <div className="wp-alldone-icon">🏆</div>
                <div className="wp-alldone-title">All Done!</div>
                <div className="wp-alldone-sub">
                  You crushed all {exerciseList?.length} exercise{exerciseList?.length !== 1 ? 's' : ''} in this session.<br/>
                  Great work — check your progress charts for the full breakdown.
                </div>
                <div className="wp-alldone-stats">
                  <div className="wp-alldone-stat">
                    <div className="wp-alldone-stat-val">{exerciseList?.length ?? '—'}</div>
                    <div className="wp-alldone-stat-lbl">EXERCISES</div>
                  </div>
                  <div className="wp-alldone-stat">
                    <div className="wp-alldone-stat-val" style={{ color:'#34d399' }}>✓</div>
                    <div className="wp-alldone-stat-lbl">COMPLETE</div>
                  </div>
                </div>
                <div className="wp-done-actions">
                  <button className="wp-btn wp-btn-again" onClick={onClose}><RotateCcw size={13}/> Back to Exercises</button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="wp-modal-hero">
              <img src={img} alt={exercise.name} className="wp-modal-hero-img"/>
              <div className="wp-modal-hero-overlay"/>
              <button className="wp-modal-close" onClick={onClose}><X size={15}/></button>
            </div>
            <div className="wp-modal-body">
              <h2 className="wp-modal-name">{exercise.name}</h2>
              <div className="wp-modal-chips">
                <div className={`wp-card-diff diff-${exercise.difficulty}`} style={{ position:'static', borderRadius:'20px' }}>{exercise.difficulty}</div>
                <div className="wp-modal-chip"><Clock size={11}/>{exercise.duration}s</div>
                <div className="wp-modal-chip"><Flame size={11}/>{exercise.caloriesPerMin} kcal/min</div>
                <div className="wp-modal-chip"><BarChart2 size={11}/>{exercise.muscleGroup}</div>
              </div>
              <p className="wp-modal-desc">{exercise.description}</p>

              <span className="wp-steps-label">HOW TO PERFORM</span>
              <div className="wp-steps">
                {steps.map((s, i) => (
                  <div className="wp-step" key={i}>
                    <div className="wp-step-num">{i + 1}</div>
                    <div className="wp-step-text">{s}</div>
                  </div>
                ))}
              </div>

              <div className="wp-muscles">
                <span className="wp-steps-label">MUSCLES WORKED</span>
                <div className="wp-muscle-bars">
                  {muscles.map((m, i) => (
                    <div className="wp-muscle-row" key={i}>
                      <div className="wp-muscle-lbl">{m.name}</div>
                      <div className="wp-muscle-track"><div className="wp-muscle-fill" style={{ width:`${m.pct}%` }}/></div>
                      <div className="wp-muscle-pct">{m.pct}%</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="wp-timer-section">
                <span className="wp-timer-label">EXERCISE TIMER</span>
                {timerState === 'done' ? (
                  <div className="wp-done">
                    <div className="wp-done-icon">🎉</div>
                    <div className="wp-done-title">Exercise Complete!</div>
                    <div className="wp-done-sub">Here's what you earned</div>
                    <div className="wp-done-stats">
                      <div className="wp-done-stat">
                        <div className="wp-done-stat-val">{fmt(secondsDone)}</div>
                        <div className="wp-done-stat-lbl">TIME</div>
                      </div>
                      <div className="wp-done-stat">
                        <div className="wp-done-stat-val">{calsEarned}</div>
                        <div className="wp-done-stat-lbl">CALORIES</div>
                      </div>
                      <div className="wp-done-stat">
                        <div className="wp-done-stat-val" style={{ color:'#34d399' }}>✓</div>
                        <div className="wp-done-stat-lbl">DONE</div>
                      </div>
                    </div>
                    <div className="wp-done-actions">
                      {!sessionSaved ? (
                        <button className="wp-btn wp-btn-save" onClick={saveSession} disabled={savingSession}>
                          {savingSession
                            ? <><Loader2 size={14} style={{ animation:'wp-spin 1s linear infinite' }}/> Saving…</>
                            : <><Trophy size={14}/> Save to Session</>}
                        </button>
                      ) : (
                        <button className="wp-btn wp-btn-save" disabled style={{ background:'rgba(52,211,153,.3)' }}>
                          <CheckCircle2 size={14}/> Saved! Moving to next exercise…
                        </button>
                      )}
                      <button className="wp-btn wp-btn-again" onClick={stop}><RotateCcw size={13}/> Again</button>
                      <button className="wp-btn wp-btn-next" onClick={goNext}>
                        <ChevronRight size={13}/>{isLast ? 'Finish' : 'Next Exercise'}
                      </button>
                    </div>
                    {!sessionSaved && <div className="wp-save-note">Auto-saves and advances to the next exercise automatically.</div>}
                    {sessionSaved && <div className="wp-save-note" style={{ color: 'rgba(52,211,153,0.6)' }}>✓ Session saved — advancing in a moment…</div>}
                  </div>
                ) : (
                  <>
                    <div className="wp-timer-ring">
                      <svg width="110" height="110" viewBox="0 0 110 110">
                        <circle className="wp-ring-bg" cx="55" cy="55" r="45"/>
                        <circle className="wp-ring-prog" cx="55" cy="55" r="45"
                          style={{ strokeDashoffset: circumference - offset, stroke: ringColor }}/>
                      </svg>
                      <div className="wp-timer-text">
                        <div className="wp-timer-num">{fmt(remaining)}</div>
                        <div className="wp-timer-sub">remaining</div>
                      </div>
                    </div>
                    <div className="wp-timer-status">
                      {timerState === 'idle'    && 'Ready when you are'}
                      {timerState === 'running' && 'Keep going — you got this!'}
                      {timerState === 'paused'  && 'Paused — take a breath'}
                    </div>
                    <div className="wp-timer-controls">
                      {timerState === 'idle' && (
                        <button className="wp-btn wp-btn-play" onClick={start}><Play size={13}/> Start</button>
                      )}
                      {timerState === 'running' && (<>
                        <button className="wp-btn wp-btn-pause" style={{ border:'none' }} onClick={pause}><Pause size={13}/> Pause</button>
                        <button className="wp-btn wp-btn-stop"  style={{ border:'none' }} onClick={stop}><Square size={13}/> Stop</button>
                      </>)}
                      {timerState === 'paused' && (<>
                        <button className="wp-btn wp-btn-play" onClick={resume}><Play size={13}/> Resume</button>
                        <button className="wp-btn wp-btn-stop" style={{ border:'none' }} onClick={stop}><Square size={13}/> Stop</button>
                      </>)}
                      <button className="wp-btn wp-btn-next" onClick={goNext}>
                        <ChevronRight size={13}/>{isLast ? 'Finish' : 'Next Exercise'}
                      </button>
                    </div>
                    {!isLast && nextExercise && (
                      <div className="wp-next-preview">
                        <img src={nextImg} alt={nextExercise.name} className="wp-next-preview-img"/>
                        <div className="wp-next-preview-info">
                          <span className="wp-next-preview-label">UP NEXT</span>
                          <span className="wp-next-preview-name">{nextExercise.name}</span>
                        </div>
                        <div style={{ marginLeft:'auto', fontSize:11, color:'rgba(255,255,255,.25)', fontWeight:600 }}>
                          {nextExercise.duration}s · {nextExercise.muscleGroup}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
//  ERROR BOX
// ─────────────────────────────────────────────────────────────
function ErrorBox({ message, category, onRetry }) {
  const isHtml = /html|doctype/i.test(message);
  return (
    <div className="wp-error">
      <div className="wp-error-title">⚠️ Could not load exercises</div>
      <div className="wp-error-msg">{message}</div>
      {isHtml && (
        <div className="wp-error-hint">
          Backend returned HTML instead of JSON. Check:<br/>
          • Backend is running: <code>npm run dev</code><br/>
          • Route exists: <code>GET /api/exercises/{category}</code><br/>
          • Vite proxy set in <code>vite.config.js</code>
        </div>
      )}
      <button className="wp-retry" onClick={onRetry}>↺ Retry</button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
//  WORKOUT PAGE
// ─────────────────────────────────────────────────────────────
export default function WorkoutPage({ config }) {
  const {
    category, accent, badge, titleLine1, titleLine2,
    heroImg, chips, whyText, equipment,
  } = config;

  useTheme();

  const [exercises,    setExercises]    = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');
  const [filter,       setFilter]       = useState('all');
  const [selected,     setSelected]     = useState(null);
  const [completedIds, setCompletedIds] = useState(new Set());
  const [sessionStats, setSessionStats] = useState(null);
  const [showBanner,   setShowBanner]   = useState(false);

  const FILTERS = ['all', 'beginner', 'intermediate', 'advanced'];

  const loadExercises = () => {
    setLoading(true);
    setError('');

    console.log('📥 [WORKOUTPAGE] loadExercises', { category, time: new Date().toISOString() });

    apiFetch(`/api/exercises/${category}`)
      .then(async r => {
        const ct = r.headers.get('content-type') || '';
        if (!ct.includes('application/json')) {
          const txt = await r.text();
          throw new Error(/<!doctype/i.test(txt)
            ? 'The server returned an HTML page instead of JSON.'
            : `Unexpected response (status ${r.status}): ${txt.slice(0, 120)}`);
        }
        if (!r.ok) {
          const b = await r.json().catch(() => ({}));
          throw new Error(b.message || `Server error ${r.status}`);
        }
        return r.json();
      })
      .then(data => {
        const list = Array.isArray(data) ? data : data.exercises;
        if (!list) throw new Error(`Unexpected shape from /api/exercises/${category}`);

        const pushUps = list.find(e => e.name === 'Push Ups');
        console.log('🧠 [WORKOUTPAGE] fetched Push Ups', { PushUpsImage: pushUps?.image, PushUpsId: pushUps?._id });

        setExercises(list);
        setLoading(false);
      })
      .catch(err => { setError(err.message); setLoading(false); });
  };

  useEffect(() => { loadExercises(); }, [category]);

  const handleExerciseComplete = ({ name, duration, calories }) => {
    const ex = exercises.find(e => e.name === name);
    if (ex) setCompletedIds(prev => new Set([...prev, ex._id || ex.id]));
    setSessionStats(prev => ({
      count:    (prev?.count    || 0) + 1,
      duration: (prev?.duration || 0) + duration,
      calories: (prev?.calories || 0) + calories,
    }));
    setShowBanner(true);
  };

  const visible = filter === 'all' ? exercises : exercises.filter(e => e.difficulty === filter);
  const counts  = {
    all:          exercises.length,
    beginner:     exercises.filter(e => e.difficulty === 'beginner').length,
    intermediate: exercises.filter(e => e.difficulty === 'intermediate').length,
    advanced:     exercises.filter(e => e.difficulty === 'advanced').length,
  };

  const accentStyle = accent ? {
    '--accent':        accent,
    '--accent-soft':   `${accent}2e`,
    '--accent-border': `${accent}60`,
    '--accent-text':   accent,
    '--accent-glow':   `${accent}66`,
  } : {};

  return (
    <>
      <style>{css}</style>
      <div className="wp-shell">
        <Sidebar />
        <div className="wp-content-col">
          <div className="wp-root" style={accentStyle}>

            <div className="wp-hero">
              <img src={heroImg} alt={category} className="wp-hero-img"/>
              <div className="wp-hero-overlay"/>
              <div className="wp-hero-content">
                <div className="wp-hero-badge"><Award size={11}/> {badge}</div>
                <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:14 }}>
                  <h1 className="wp-hero-title" style={{ margin:0 }}>
                    {titleLine1} <span>{titleLine2}</span>
                  </h1>
                  <SaveButton
                    item={{ item_id: category, item_type: 'category', item_name: `${titleLine1} ${titleLine2}`, item_meta: { color: accent } }}
                    size={22}
                    style={{ flexShrink:0, marginTop:8, background:'rgba(0,0,0,.35)', borderRadius:'50%' }}
                  />
                </div>
                <div className="wp-hero-meta">
                  <div className="wp-hero-chip"><BarChart2 size={13}/>{counts.all || '—'} Exercises</div>
                  {chips.map((c, i) => <div className="wp-hero-chip" key={i}>{c.icon}{c.label}</div>)}
                </div>
              </div>
            </div>

            <div className="wp-body">
              <div className="wp-info">
                <div className="wp-info-card">
                  <span className="wp-info-label">WHY {category.toUpperCase()}?</span>
                  <p className="wp-info-text">{whyText}</p>
                </div>
                <div className="wp-info-card">
                  <span className="wp-info-label">EQUIPMENT NEEDED</span>
                  <div className="wp-equip-list">
                    {equipment.map((item, i) => (
                      <div className="wp-equip-item" key={i}><div className="wp-equip-dot"/>{item}</div>
                    ))}
                  </div>
                </div>
              </div>

              {showBanner && sessionStats && (
                <div className="wp-banner">
                  <CheckCircle2 size={22} className="wp-banner-icon"/>
                  <div className="wp-banner-text">
                    <div className="wp-banner-title">{sessionStats.count} exercise{sessionStats.count > 1 ? 's' : ''} saved this session</div>
                    <div className="wp-banner-sub">{fmt(sessionStats.duration)} total · {sessionStats.calories} kcal burned · visible in your progress charts</div>
                  </div>
                  <button className="wp-banner-close" onClick={() => setShowBanner(false)}><X size={14}/></button>
                </div>
              )}

              <div className="wp-filter-bar">
                <span className="wp-filter-label">FILTER</span>
                {FILTERS.map(f => (
                  <button key={f} className={`wp-filter-btn${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>
                    {f === 'all' ? `All (${counts.all})` : `${f.charAt(0).toUpperCase() + f.slice(1)} (${counts[f]})`}
                  </button>
                ))}
              </div>

              <div className="wp-section-hdr">
                <div className="wp-section-title">Exercises</div>
                <div className="wp-section-count">
                  {loading ? '—' : `${visible.length} showing`}
                  {completedIds.size > 0 && ` · ${completedIds.size} done ✓`}
                </div>
              </div>

              <div className="wp-grid">
                {loading && <div className="wp-state"><Loader2 size={28} className="wp-spin"/><span className="wp-state-text">Loading exercises…</span></div>}
                {!loading && error && <ErrorBox message={error} category={category} onRetry={loadExercises}/>}
                {!loading && !error && visible.length === 0 && <div className="wp-state"><span className="wp-state-text">No exercises found for this filter.</span></div>}
                {!loading && !error && visible.map(ex => {
                  const IconComp = ICON_MAP[ex.icon] || Dumbbell;
                  const img      = ex.image || fallbackImg(ex.muscleGroup);
                  const isDone   = completedIds.has(ex._id || ex.id);
                  return (
                    <div className="wp-card" key={ex._id || ex.id} onClick={() => setSelected(ex)} style={isDone ? { borderColor:'rgba(52,211,153,.3)' } : {}}>
                      <div className="wp-card-img-wrap">
                        <img src={img} alt={ex.name} className="wp-card-img"/>
                        <div className="wp-card-img-overlay"/>
                        <div className={`wp-card-diff diff-${ex.difficulty}`}>{ex.difficulty}</div>
                        {isDone && <div className="wp-card-done-badge"><CheckCircle2 size={12} color="#34d399"/></div>}
                        <div className="wp-card-icon-wrap"><IconComp size={13} color="#fff"/></div>
                        {!isDone && (
                          <div className="wp-card-save-btn" onClick={e => e.stopPropagation()}>
                            <SaveButton
                              item={{ item_id: String(ex._id || ex.id), item_type: 'exercise', item_name: ex.name, item_meta: { category, duration: ex.duration, color: accent } }}
                              size={13}
                            />
                          </div>
                        )}
                      </div>
                      <div className="wp-card-body">
                        <div className="wp-card-name">{ex.name}</div>
                        <div className="wp-card-meta">
                          <div className="wp-card-dur"><Clock size={10}/>{ex.duration}s</div>
                          <div className="wp-card-muscle">{ex.muscleGroup}</div>
                        </div>
                      </div>
                      <ChevronRight size={12} className="wp-card-arrow"/>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {selected && (
        <ExerciseModal
          exercise={selected}
          category={category}
          exerciseList={visible}
          onClose={() => setSelected(null)}
          onExerciseComplete={handleExerciseComplete}
          onSelectExercise={setSelected}
        />
      )}
    </>
  );
}