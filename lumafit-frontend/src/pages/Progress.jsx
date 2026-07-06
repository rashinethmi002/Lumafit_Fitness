import { useState, useEffect, useMemo, useCallback } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import { useTheme } from '../context/ThemeContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell,
} from 'recharts';
import {
  Flame, Clock, Dumbbell, TrendingUp, Award, Calendar,
  Droplet, Plus, Minus, Sun, Moon, Trophy, Lock,
  Laugh, Smile, Meh, Frown, Angry, Star, Zap, Heart, Activity,
} from 'lucide-react';

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Bebas+Neue&display=swap');

  /* ════════════════════════════════════════
     THEME TOKENS
     Everything below reads from these vars.
     Toggling data-theme on .pr-root swaps the
     whole palette — no component-level branching needed.
     ════════════════════════════════════════ */

  .pr-root[data-theme="dark"] {
    --pr-bg-grad-1: #08080f;
    --pr-bg-grad-2: #0f0f1e;
    --pr-text: #ffffff;
    --pr-text-dim: rgba(255,255,255,0.48);
    --pr-text-dimmer: rgba(255,255,255,0.32);
    --pr-text-faint: rgba(255,255,255,0.18);

    --pr-surface: rgba(255,255,255,0.045);
    --pr-surface-hover: rgba(255,255,255,0.08);
    --pr-surface-2: rgba(255,255,255,0.03);
    --pr-surface-2-hover: rgba(255,255,255,0.055);
    --pr-border: rgba(167,139,250,0.22);
    --pr-border-hover: rgba(167,139,250,0.45);
    --pr-border-soft: rgba(255,255,255,0.09);
    --pr-track: rgba(255,255,255,0.09);

    --pr-purple: #a78bfa;
    --pr-purple-solid: #7C3AED;
    --pr-orange: #fb923c;
    --pr-orange-solid: #F97316;
    --pr-cyan: #67e8f9;
    --pr-cyan-solid: #06B6D4;
    --pr-red: #fca5a5;
    --pr-red-solid: #EF4444;
    --pr-amber: #fbbf24;
    --pr-amber-solid: #f59e0b;
    --pr-blue: #7dd3fc;
    --pr-blue-solid: #38bdf8;

    --pr-shadow: 0 12px 40px rgba(0,0,0,0.45);
    --pr-tooltip-bg: #15151f;
    --pr-tooltip-border: rgba(255,255,255,0.12);

    --pr-toggle-bg: rgba(255,255,255,0.08);
    --pr-toggle-border: rgba(167,139,250,0.3);
  }

  .pr-root[data-theme="light"] {
    --pr-bg-grad-1: #f4f1fb;
    --pr-bg-grad-2: #eef0fb;
    --pr-text: #181226;
    --pr-text-dim: rgba(24,18,38,0.58);
    --pr-text-dimmer: rgba(24,18,38,0.42);
    --pr-text-faint: rgba(24,18,38,0.28);

    --pr-surface: rgba(124,58,237,0.055);
    --pr-surface-hover: rgba(124,58,237,0.1);
    --pr-surface-2: rgba(124,58,237,0.04);
    --pr-surface-2-hover: rgba(124,58,237,0.075);
    --pr-border: rgba(124,58,237,0.22);
    --pr-border-hover: rgba(124,58,237,0.42);
    --pr-border-soft: rgba(24,18,38,0.1);
    --pr-track: rgba(24,18,38,0.08);

    --pr-purple: #7C3AED;
    --pr-purple-solid: #6D28D9;
    --pr-orange: #ea580c;
    --pr-orange-solid: #F97316;
    --pr-cyan: #0891b2;
    --pr-cyan-solid: #06B6D4;
    --pr-red: #dc2626;
    --pr-red-solid: #EF4444;
    --pr-amber: #d97706;
    --pr-amber-solid: #f59e0b;
    --pr-blue: #0284c7;
    --pr-blue-solid: #38bdf8;

    --pr-shadow: 0 12px 36px rgba(124,58,237,0.12);
    --pr-tooltip-bg: #ffffff;
    --pr-tooltip-border: rgba(124,58,237,0.18);

    --pr-toggle-bg: rgba(124,58,237,0.1);
    --pr-toggle-border: rgba(124,58,237,0.3);
  }

  .pr-root {
    flex: 1;
    min-height: 100vh;
    background: linear-gradient(135deg, var(--pr-bg-grad-1) 0%, var(--pr-bg-grad-2) 100%);
    font-family: 'Manrope', sans-serif;
    color: var(--pr-text);
    padding: 40px 44px 64px;
    overflow-y: auto;
    transition: background .35s ease, color .35s ease;
  }

  @keyframes pr-fadeUp { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pr-spin   { to{transform:rotate(360deg)} }
  @keyframes pr-pulse  { 0%,100%{opacity:.55} 50%{opacity:1} }
  @keyframes pr-pop    { 0%{transform:scale(.7);opacity:0} 60%{transform:scale(1.08)} 100%{transform:scale(1);opacity:1} }
  @keyframes pr-wave   { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-3px)} }
  @keyframes pr-rise   { from{height:0} }

  .pr-header {
    display: flex; align-items: flex-start; justify-content: space-between;
    animation: pr-fadeUp .45s ease both; margin-bottom: 34px; gap: 20px;
  }
  .pr-eyebrow {
    font-size: 10px; letter-spacing: .18em; font-weight: 700;
    color: var(--pr-purple); display:block; margin-bottom: 10px;
    text-transform: uppercase;
  }
  .pr-title {
    font-size: 38px; font-weight: 800; margin-bottom: 6px;
    background: linear-gradient(135deg, var(--pr-text) 0%, var(--pr-purple) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  .pr-sub   { font-size: 14px; color: var(--pr-text-dim); margin: 0; }

  .pr-theme-toggle {
    flex-shrink: 0;
    width: 52px; height: 30px; border-radius: 16px;
    background: var(--pr-toggle-bg);
    border: 1px solid var(--pr-toggle-border);
    position: relative; cursor: pointer; padding: 0;
    display: flex; align-items: center;
    transition: background .25s ease, border-color .25s ease;
    margin-top: 4px;
  }
  .pr-theme-toggle:hover { border-color: var(--pr-border-hover); }
  .pr-theme-knob {
    position: absolute; top: 2px; left: 2px;
    width: 24px; height: 24px; border-radius: 50%;
    background: linear-gradient(135deg, #7C3AED, #4F46E5);
    display: flex; align-items: center; justify-content: center;
    transition: transform .25s cubic-bezier(.4,0,.2,1), background .25s ease, box-shadow .25s ease;
    box-shadow: 0 2px 8px rgba(124,58,237,0.5);
  }
  .pr-theme-toggle[data-theme="light"] .pr-theme-knob {
    transform: translateX(22px);
    background: linear-gradient(135deg, #fbbf24, #f59e0b);
    box-shadow: 0 2px 8px rgba(245,158,11,0.5);
  }
  .pr-theme-toggle[data-theme="dark"] .pr-theme-knob {
    transform: translateX(0);
    background: linear-gradient(135deg, #7C3AED, #4F46E5);
    box-shadow: 0 2px 8px rgba(124,58,237,0.5);
  }

  /* ── bento grid ── */
  .pr-bento {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 14px;
    margin-bottom: 18px;
  }
  .pr-tile {
    background: var(--pr-surface);
    border: 1px solid var(--pr-border);
    border-radius: 18px;
    padding: 20px;
    animation: pr-fadeUp .45s ease both;
    transition: all .3s cubic-bezier(.4,0,.2,1);
    position: relative;
    overflow: hidden;
  }
  .pr-tile::before {
    content: '';
    position: absolute; top: 0; left: 0; right: 0; height: 3px;
    background: var(--pr-tile-accent, transparent);
    opacity: .8;
  }
  .pr-tile:hover {
    background: var(--pr-surface-hover);
    border-color: var(--pr-border-hover);
    transform: translateY(-3px);
    box-shadow: var(--pr-shadow);
  }
  .pr-tile-sm  { grid-column: span 2; }
  .pr-tile-md  { grid-column: span 3; }
  .pr-tile-lg  { grid-column: span 4; }
  .pr-tile-full{ grid-column: span 6; }

  .pr-tile-icon {
    width: 40px; height: 40px; border-radius: 11px;
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 14px;
  }
  .pr-tile-val { font-size: 26px; font-weight: 800; line-height: 1; margin-bottom: 4px; }
  .pr-tile-label { font-size: 12px; color: var(--pr-text-dim); font-weight: 600; }

  /* ── stat row (headline stats) ── */
  .pr-stats {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-bottom: 18px;
  }
  .pr-stat {
    background: var(--pr-stat-bg);
    border: 1px solid var(--pr-stat-border);
    border-radius: 16px;
    padding: 24px;
    animation: pr-fadeUp .45s ease both;
    position: relative;
    overflow: hidden;
    transition: all .3s cubic-bezier(.4,0,.2,1);
    cursor: default;
  }
  .pr-stat::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    background: linear-gradient(135deg, var(--pr-stat-glow) 0%, transparent 100%);
    opacity: .55;
    transition: opacity .3s ease;
    pointer-events: none;
  }
  .pr-stat:hover {
    border-color: var(--pr-stat-color);
    transform: translateY(-4px);
    box-shadow: 0 10px 32px var(--pr-stat-shadow);
  }
  .pr-stat:hover::before { opacity: .85; }
  .pr-stat-icon {
    width: 48px; height: 48px; border-radius: 12px;
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 16px;
    position: relative; z-index: 1;
  }
  .pr-stat-val { font-size: 32px; font-weight: 800; line-height: 1; margin-bottom: 8px; position: relative; z-index: 1; }
  .pr-stat-label { font-size: 12px; color: var(--pr-text-dim); font-weight: 600; position: relative; z-index: 1; }

  /* ── panels ── */
  .pr-grid {
    display: grid;
    grid-template-columns: 1.5fr 1fr;
    gap: 18px;
    margin-bottom: 18px;
  }
  .pr-panel {
    background: var(--pr-surface-2);
    border: 1px solid var(--pr-border-soft);
    border-radius: 20px;
    padding: 28px;
    animation: pr-fadeUp .5s .05s ease both;
    transition: all .3s ease;
    backdrop-filter: blur(10px);
  }
  .pr-panel:hover {
    background: var(--pr-surface-2-hover);
    border-color: var(--pr-border);
    box-shadow: var(--pr-shadow);
  }
  .pr-panel-head {
    display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 24px;
  }
  .pr-panel-title { font-size: 16px; font-weight: 700; display: flex; align-items: center; gap: 10px; color: var(--pr-text); }
  .pr-panel-sub { font-size: 12px; color: var(--pr-text-dimmer); font-weight: 600; }

  /* ── week rings ── */
  .pr-rings { display: flex; justify-content: space-around; align-items: center; padding: 16px 0 8px; }
  .pr-ring-item { display: flex; flex-direction: column; align-items: center; gap: 12px; }
  .pr-ring-wrap { position: relative; width: 120px; height: 120px; }
  .pr-ring-val { font-size: 22px; font-weight: 800; color: var(--pr-text); }
  .pr-ring-target { font-size: 11px; color: var(--pr-text-dimmer); font-weight: 600; }
  .pr-ring-label { font-size: 11px; font-weight: 700; letter-spacing: .06em; color: var(--pr-text-dim); }
  .pr-ring-center {
    position: absolute; inset: 0; display: flex; flex-direction: column;
    align-items: center; justify-content: center;
  }

  /* ── legend ── */
  .pr-legend { display: flex; flex-direction: column; gap: 12px; margin-top: 8px; }
  .pr-legend-row { display: flex; align-items: center; gap: 12px; font-size: 13px; transition: all .2s ease; padding: 6px 8px; border-radius: 8px; }
  .pr-legend-row:hover { background: var(--pr-surface); }
  .pr-legend-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; box-shadow: 0 0 12px currentColor; }
  .pr-legend-name { flex: 1; color: var(--pr-text-dim); font-weight: 600; }
  .pr-legend-pct { color: var(--pr-text-dimmer); font-weight: 700; }

  .pr-empty {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    padding: 40px 20px; color: var(--pr-text-dimmer); font-size: 14px; gap: 12px; text-align:center;
  }

  .pr-streak-badge {
    display: inline-flex; align-items: center; gap: 8px;
    background: rgba(239,68,68,0.15); border: 1px solid rgba(239,68,68,0.4);
    border-radius: 24px; padding: 6px 14px; font-size: 12px; font-weight: 700;
    color: var(--pr-red); animation: pr-pulse 2.4s ease-in-out infinite;
  }

  .pr-loading {
    display:flex; align-items:center; justify-content:center; min-height: 60vh;
    color: var(--pr-text-dimmer); font-size: 14px;
  }

  /* ── mood check-in ── */
  .pr-mood-row { display: flex; justify-content: space-between; gap: 8px; margin-top: 10px; }
  .pr-mood-btn {
    flex: 1; aspect-ratio: 1; border-radius: 14px; border: 1.5px solid var(--pr-border-soft);
    background: var(--pr-surface); cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: all .2s ease;
  }
  .pr-mood-btn:hover { background: var(--pr-surface-hover); transform: translateY(-2px); }
  .pr-mood-btn.active { animation: pr-pop .3s ease; }
  .pr-mood-caption { font-size: 11px; color: var(--pr-text-dimmer); text-align: center; margin-top: 12px; font-weight: 600; }

  /* ── water tracker ── */
  .pr-water-body { display: flex; align-items: center; gap: 18px; }
  .pr-water-glass {
    position: relative; width: 54px; height: 70px; flex-shrink: 0;
    border: 2.5px solid rgba(56,189,248,0.55); border-top: none;
    border-radius: 0 0 10px 10px; overflow: hidden;
    background: var(--pr-surface);
  }
  .pr-water-fill {
    position: absolute; bottom: 0; left: 0; right: 0;
    background: linear-gradient(180deg, #38bdf8, #0ea5e9);
    transition: height .5s cubic-bezier(.4,0,.2,1);
    animation: pr-wave 2.6s ease-in-out infinite;
  }
  .pr-water-info { flex: 1; }
  .pr-water-count { font-size: 24px; font-weight: 800; color: var(--pr-text); }
  .pr-water-target { font-size: 12px; color: var(--pr-text-dimmer); font-weight: 600; margin-bottom: 12px; }
  .pr-water-controls { display: flex; gap: 8px; }
  .pr-water-btn {
    width: 32px; height: 32px; border-radius: 9px; border: 1px solid rgba(56,189,248,0.35);
    background: rgba(56,189,248,0.14); color: var(--pr-blue); cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: all .2s ease;
  }
  .pr-water-btn:hover { background: rgba(56,189,248,0.26); transform: translateY(-1px); }
  .pr-water-btn:disabled { opacity: .35; cursor: not-allowed; transform: none; }

  /* ── achievements ── */
  .pr-ach-head { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
  .pr-ach-ring { position: relative; width: 46px; height: 46px; flex-shrink: 0; }
  .pr-ach-count { font-size: 20px; font-weight: 800; }
  .pr-ach-list { display: flex; gap: 10px; overflow-x: auto; padding-bottom: 8px; scrollbar-width: thin; scrollbar-color: var(--pr-border) transparent; }
  .pr-ach-list::-webkit-scrollbar { height: 5px; }
  .pr-ach-list::-webkit-scrollbar-track { background: transparent; }
  .pr-ach-list::-webkit-scrollbar-thumb { background: var(--pr-border); border-radius: 4px; }
  .pr-ach-list::-webkit-scrollbar-thumb:hover { background: var(--pr-border-hover); }
  .pr-ach-badge {
    flex-shrink: 0; width: 86px; display: flex; flex-direction: column; align-items: center;
    gap: 8px; padding: 12px 8px; border-radius: 14px;
    background: var(--pr-surface); border: 1px solid var(--pr-border-soft);
    text-align: center; transition: all .2s ease;
  }
  .pr-ach-badge.unlocked {
    background: rgba(251,191,36,0.14); border-color: rgba(251,191,36,0.4);
  }
  .pr-ach-badge.unlocked:hover { background: rgba(251,191,36,0.22); transform: translateY(-2px); }
  .pr-ach-icon {
    width: 38px; height: 38px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    background: var(--pr-track); color: var(--pr-text-faint);
  }
  .pr-ach-badge.unlocked .pr-ach-icon {
    background: linear-gradient(135deg, #fbbf24, #f59e0b); color: #1a1206;
  }
  .pr-ach-name { font-size: 10.5px; font-weight: 700; color: var(--pr-text-dim); line-height: 1.25; }
  .pr-ach-badge.unlocked .pr-ach-name { color: var(--pr-amber); }

  /* ── mini calendar strip ── */
  .pr-cal-strip { display: flex; gap: 8px; }
  .pr-cal-day {
    flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px;
    padding: 10px 4px; border-radius: 12px; font-size: 11px; font-weight: 700;
    color: var(--pr-text-dimmer); border: 1px solid transparent;
  }
  .pr-cal-day.today { background: rgba(124,58,237,0.18); border-color: rgba(124,58,237,0.45); color: var(--pr-purple); }
  .pr-cal-day.trained { color: var(--pr-cyan); }
  .pr-cal-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--pr-track); }
  .pr-cal-day.trained .pr-cal-dot { background: #06B6D4; box-shadow: 0 0 6px #06B6D4; }
  .pr-cal-num { font-size: 14px; color: var(--pr-text); }

  /* ── personal records ── */
  .pr-pr-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
  .pr-pr-card {
    background: var(--pr-pr-bg); border: 1px solid var(--pr-pr-border);
    border-radius: 16px; padding: 18px; position: relative; overflow: hidden;
    transition: all .3s cubic-bezier(.4,0,.2,1);
  }
  .pr-pr-card::before {
    content: ''; position: absolute; inset: 0;
    background: linear-gradient(135deg, var(--pr-pr-glow) 0%, transparent 100%);
    opacity: .5; pointer-events: none;
  }
  .pr-pr-card:hover { border-color: var(--pr-pr-color); transform: translateY(-3px); }
  .pr-pr-icon {
    width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center;
    margin-bottom: 12px; position: relative; z-index: 1;
  }
  .pr-pr-val { font-size: 22px; font-weight: 800; line-height: 1; margin-bottom: 4px; position: relative; z-index: 1; }
  .pr-pr-label { font-size: 11px; color: var(--pr-text-dim); font-weight: 600; position: relative; z-index: 1; }
  .pr-pr-sub { font-size: 10px; color: var(--pr-text-faint); font-weight: 600; margin-top: 2px; position: relative; z-index: 1; }

  /* ── month heatmap ── */
  .pr-heatmap-nav { display: flex; align-items: center; gap: 10px; }
  .pr-heatmap-nav button {
    width: 26px; height: 26px; border-radius: 7px; border: 1px solid var(--pr-border-soft);
    background: var(--pr-surface); color: var(--pr-text-dimmer); cursor: pointer;
    display: flex; align-items: center; justify-content: center; transition: all .2s ease;
    font-size: 13px; font-weight: 700;
  }
  .pr-heatmap-nav button:hover { background: var(--pr-surface-hover); color: var(--pr-text); }
  .pr-heatmap-nav button:disabled { opacity: .35; cursor: not-allowed; }
  .pr-heatmap-dow { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; margin-bottom: 8px; }
  .pr-heatmap-dow span { font-size: 10px; font-weight: 700; color: var(--pr-text-faint); text-align: center; }
  .pr-heatmap-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
  .pr-heatmap-cell {
    aspect-ratio: 1; border-radius: 8px; background: var(--pr-track);
    display: flex; align-items: center; justify-content: center;
    font-size: 10.5px; font-weight: 700; color: var(--pr-text-faint);
    transition: transform .15s ease; position: relative;
  }
  .pr-heatmap-cell.empty-cell { background: transparent; }
  .pr-heatmap-cell.has-session { color: #fff; }
  .pr-heatmap-cell:hover:not(.empty-cell) { transform: scale(1.12); z-index: 2; }
  .pr-heatmap-cell.today-cell { box-shadow: 0 0 0 2px var(--pr-purple); }
  .pr-heatmap-legend { display: flex; align-items: center; justify-content: flex-end; gap: 6px; margin-top: 12px; font-size: 10px; color: var(--pr-text-faint); font-weight: 600; }
  .pr-heatmap-legend-swatch { width: 11px; height: 11px; border-radius: 3px; }

  @media (max-width: 900px) {
    .pr-bento { grid-template-columns: repeat(2, 1fr); }
    .pr-tile-full { grid-column: span 2; }
    .pr-tile-md { grid-column: span 1; }
  }
  @media (max-width: 1100px) {
    .pr-stats { grid-template-columns: repeat(2, 1fr); }
    .pr-grid { grid-template-columns: 1fr; }
  }
  @media (max-width: 640px) {
    .pr-root { padding: 24px 18px 48px; }
    .pr-bento { grid-template-columns: 1fr; }
    .pr-tile-full, .pr-tile-md { grid-column: span 1; }
    .pr-stats { grid-template-columns: 1fr 1fr; gap: 12px; }
    .pr-title { font-size: 28px; }
    .pr-rings { flex-wrap: wrap; gap: 20px; }
    .pr-header { flex-direction: column; }
  }
`;

const CATEGORY_COLORS = {
  Strength: '#7C3AED',
  Cardio:   '#F97316',
  Yoga:     '#06B6D4',
  HIIT:     '#EF4444',
};

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const MOODS = [
  { id: 'great', Icon: Laugh, label: 'Great', color: '#34d399' },
  { id: 'good',  Icon: Smile, label: 'Good',  color: '#a3e635' },
  { id: 'okay',  Icon: Meh,   label: 'Okay',  color: '#facc15' },
  { id: 'low',   Icon: Frown, label: 'Low',   color: '#fb923c' },
  { id: 'rough', Icon: Angry, label: 'Rough', color: '#f87171' },
];

function getToken() {
  try {
    return JSON.parse(localStorage.getItem('lumafit_user'))?.token;
  } catch {
    return null;
  }
}

const authHeaders = () => ({ headers: { Authorization: `Bearer ${getToken()}` } });

// Mon=0 ... Sun=6, matching getWeekStart's Monday-anchored week on the backend
function dayIndexMonFirst(date) {
  const jsDay = new Date(date).getDay(); // 0=Sun..6=Sat
  return jsDay === 0 ? 6 : jsDay - 1;
}

function buildWeekChart(sessions, weekStartISO) {
  const weekStart = new Date(weekStartISO);
  const buckets = DAY_LABELS.map((label, i) => ({
    day: label,
    minutes: 0,
    calories: 0,
    date: new Date(weekStart.getTime() + i * 86400000),
  }));

  sessions.forEach(s => {
    const d = new Date(s.date);
    if (d < weekStart) return;
    const idx = dayIndexMonFirst(d);
    if (idx < 0 || idx > 6) return;
    buckets[idx].minutes += Math.round((s.duration || 0) / 60);
    buckets[idx].calories += s.caloriesBurned || 0;
  });

  return buckets;
}

function buildCategoryBreakdown(sessions) {
  const counts = {};
  sessions.forEach(s => {
    const cat = s.category || 'Other';
    counts[cat] = (counts[cat] || 0) + 1;
  });
  const total = sessions.length || 1;
  return Object.entries(counts)
    .map(([name, value]) => ({
      name,
      value,
      pct: Math.round((value / total) * 100),
      color: CATEGORY_COLORS[name] || '#8B5CF6',
    }))
    .sort((a, b) => b.value - a.value);
}

function buildTrend(sessions) {
  // last 14 days, oldest -> newest
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    days.push({ key: d.toISOString().slice(0, 10), label: d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }), calories: 0, minutes: 0 });
  }
  const map = Object.fromEntries(days.map(d => [d.key, d]));
  sessions.forEach(s => {
    const key = new Date(s.date).toISOString().slice(0, 10);
    if (map[key]) {
      map[key].calories += s.caloriesBurned || 0;
      map[key].minutes += Math.round((s.duration || 0) / 60);
    }
  });
  return days;
}

function buildCalendarStrip(sessions) {
  const trainedDays = new Set(sessions.map(s => new Date(s.date).toISOString().slice(0, 10)));
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    out.push({
      key: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 1) + d.toLocaleDateString('en-US', { weekday: 'short' }).slice(1, 3).toLowerCase(),
      num: d.getDate(),
      isToday: i === 0,
      trained: trainedDays.has(d.toISOString().slice(0, 10)),
    });
  }
  return out;
}

// Personal records — derived client-side from the same sessions array,
// no new endpoint needed. Same helper as Profile.jsx for consistency.
function buildPersonalRecords(sessions) {
  if (!sessions.length) {
    return { bestCalories: null, longestSession: null, bestDay: null, totalSessions: 0 };
  }

  let bestCalories = sessions[0];
  let longestSession = sessions[0];
  sessions.forEach(s => {
    if ((s.caloriesBurned || 0) > (bestCalories.caloriesBurned || 0)) bestCalories = s;
    if ((s.duration || 0) > (longestSession.duration || 0)) longestSession = s;
  });

  const perDay = {};
  sessions.forEach(s => {
    const key = new Date(s.date).toISOString().slice(0, 10);
    perDay[key] = (perDay[key] || 0) + 1;
  });
  const bestDayEntry = Object.entries(perDay).sort((a, b) => b[1] - a[1])[0];

  return {
    bestCalories: { value: bestCalories.caloriesBurned || 0, name: bestCalories.name || bestCalories.category || 'Workout' },
    longestSession: { value: Math.round((longestSession.duration || 0) / 60), name: longestSession.name || longestSession.category || 'Workout' },
    bestDay: bestDayEntry ? { value: bestDayEntry[1], date: bestDayEntry[0] } : null,
    totalSessions: sessions.length,
  };
}

// Calendar-month grid (Mon-first) with session counts per day.
// monthOffset: 0 = current month, -1 = last month, etc.
function buildMonthHeatmap(sessions, monthOffset = 0) {
  const today = new Date();
  const viewDate = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const countsByDay = {};
  sessions.forEach(s => {
    const key = new Date(s.date).toISOString().slice(0, 10);
    countsByDay[key] = (countsByDay[key] || 0) + 1;
  });

  const firstOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const leadingBlanks = (firstOfMonth.getDay() + 6) % 7; // Mon=0 ... Sun=6

  const cells = [];
  for (let i = 0; i < leadingBlanks; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, month, day);
    const key = d.toISOString().slice(0, 10);
    cells.push({
      key,
      day,
      count: countsByDay[key] || 0,
      isToday: d.toDateString() === today.toDateString(),
    });
  }

  return {
    cells,
    label: viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
  };
}

function heatmapColor(count) {
  if (count === 0) return null;
  if (count === 1) return '#7C3AED55';
  if (count === 2) return '#7C3AED99';
  return '#7C3AED';
}

function Ring({ value, target, color, gradientId, size = 108, stroke = 9 }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = target > 0 ? Math.min(value / target, 1) : 0;
  const offset = c * (1 - pct);

  return (
    <div className="pr-ring-wrap">
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.55" />
            <stop offset="100%" stopColor={color} stopOpacity="1" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--pr-track)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={`url(#${gradientId})`} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset .8s cubic-bezier(.4,0,.2,1)', filter: `drop-shadow(0 0 6px ${color}66)` }}
        />
      </svg>
      <div className="pr-ring-center">
        <span className="pr-ring-val">{value}</span>
        <span className="pr-ring-target">/ {target || '—'}</span>
      </div>
    </div>
  );
}

function MiniRing({ value, target, color, size = 46, stroke = 5 }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = target > 0 ? Math.min(value / target, 1) : 0;
  const offset = c * (1 - pct);
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--pr-track)" strokeWidth={stroke} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={color} strokeWidth={stroke} strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset .6s ease' }}
      />
    </svg>
  );
}

// Each stat now carries a full color identity (icon, glow wash, border/shadow on hover,
// and a top accent strip) instead of one flat translucent background for all four.
function StatCard({ icon, color, colorSoft, value, label, delay }) {
  return (
    <div
      className="pr-stat"
      style={{
        animationDelay: `${delay}s`,
        '--pr-stat-color': color,
        '--pr-stat-glow': `${color}26`,
        '--pr-stat-shadow': `${color}33`,
        '--pr-stat-bg': `linear-gradient(160deg, ${color}14 0%, var(--pr-surface) 65%)`,
        '--pr-stat-border': `${color}40`,
      }}
    >
      <div className="pr-stat-icon" style={{ background: `${color}26`, boxShadow: `0 0 0 1px ${color}33 inset` }}>
        {icon}
      </div>
      <div className="pr-stat-val">{value}</div>
      <div className="pr-stat-label">{label}</div>
    </div>
  );
}

function CustomBarTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--pr-tooltip-bg)', border: '1px solid var(--pr-tooltip-border)',
      borderRadius: 10, padding: '8px 12px', fontSize: 12,
    }}>
      <div style={{ fontWeight: 700, marginBottom: 4, color: 'var(--pr-text)' }}>{label}</div>
      <div style={{ color: 'var(--pr-purple)', fontWeight: 700 }}>{payload[0].value} min</div>
    </div>
  );
}

function CustomAreaTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--pr-tooltip-bg)', border: '1px solid var(--pr-tooltip-border)',
      borderRadius: 10, padding: '8px 12px', fontSize: 12,
    }}>
      <div style={{ fontWeight: 700, marginBottom: 4, color: 'var(--pr-text)' }}>{label}</div>
      <div style={{ color: '#F97316', fontWeight: 700 }}>{payload[0].value} cal</div>
    </div>
  );
}

export default function Progress() {
  // theme toggle — matches the real ThemeContext shape: { dark, toggleTheme }
  const { dark, toggleTheme } = useTheme();
  const themeName = dark ? 'dark' : 'light';

  const [stats, setStats]   = useState(null);
  const [goal, setGoal]     = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');

  const [mood, setMood] = useState(null);
  const [moodSaving, setMoodSaving] = useState(false);

  const [water, setWater] = useState({ glasses: 0 });
  const [waterBusy, setWaterBusy] = useState(false);
  const WATER_TARGET = 8;

  const [achievements, setAchievements] = useState([]);
  const [achLoading, setAchLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [statsRes, goalRes, sessionsRes, moodRes, waterRes] = await Promise.all([
          axios.get('/api/sessions/stats', authHeaders()),
          axios.get('/api/goals/weekly', authHeaders()),
          axios.get('/api/sessions', authHeaders()),
          axios.get('/api/mood/today', authHeaders()).catch(() => ({ data: { mood: null } })),
          axios.get('/api/water/today', authHeaders()).catch(() => ({ data: { water: { glasses: 0 } } })),
        ]);

        if (cancelled) return;
        setStats(statsRes.data.stats);
        setGoal(goalRes.data.goal);
        setSessions(sessionsRes.data.sessions || []);
        setMood(moodRes.data.mood?.mood || null);
        setWater(waterRes.data.water || { glasses: 0 });
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Could not load progress data.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    async function loadAchievements() {
      try {
        const res = await axios.get('/api/achievements', authHeaders());
        if (!cancelled) setAchievements(res.data.achievements || []);
      } catch {
        // achievements are a bonus widget — fail quietly, don't block the page
      } finally {
        if (!cancelled) setAchLoading(false);
      }
    }

    load();
    loadAchievements();
    return () => { cancelled = true; };
  }, []);

  const handleMoodSelect = useCallback(async (id) => {
    setMood(id);
    setMoodSaving(true);
    try {
      await axios.post('/api/mood', { mood: id }, authHeaders());
    } catch {
      // keep optimistic UI even if the save fails silently
    } finally {
      setMoodSaving(false);
    }
  }, []);

  const adjustWater = useCallback(async (delta) => {
    setWaterBusy(true);
    setWater((w) => ({ ...w, glasses: Math.max(0, (w.glasses || 0) + delta) }));
    try {
      const url = delta > 0 ? '/api/water/add' : '/api/water/remove';
      const res = await axios.post(url, {}, authHeaders());
      setWater(res.data.water);
    } catch {
      // silently keep optimistic value
    } finally {
      setWaterBusy(false);
    }
  }, []);

  const weekChart = useMemo(() => {
    if (!stats) return [];
    return buildWeekChart(sessions, stats.weekly.weekStart);
  }, [sessions, stats]);

  const categoryBreakdown = useMemo(() => buildCategoryBreakdown(sessions), [sessions]);
  const trend = useMemo(() => buildTrend(sessions), [sessions]);
  const calendarStrip = useMemo(() => buildCalendarStrip(sessions), [sessions]);

  const unlockedAchievements = achievements.filter(a => a.unlocked);
  const nextAchievement = achievements.find(a => !a.unlocked);

  if (loading) {
    return (
      <>
        <style>{css}</style>
        <div className="pr-root" data-theme={themeName}><div className="pr-loading">Loading your progress…</div></div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <style>{css}</style>
        <div className="pr-root" data-theme={themeName}><div className="pr-loading">{error}</div></div>
      </>
    );
  }

  const weeklyMinutes = stats.weekly.minutesTrained;
  const weeklyCalories = stats.weekly.caloriesBurned;
  const weeklyWorkouts = stats.weekly.workoutsDone;
  const waterPct = Math.min(100, Math.round((water.glasses / WATER_TARGET) * 100));

  return (
    <>
      <style>{css}</style>
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar />
        <div className="pr-root" data-theme={themeName}>

        <div className="pr-header">
          <div>
            <span className="pr-eyebrow">YOUR PROGRESS</span>
            <h1 className="pr-title">Track every gain.</h1>
            <p className="pr-sub">A full picture of how you've trained, this week and all-time.</p>
          </div>

          <button
            className="pr-theme-toggle"
            data-theme={themeName}
            onClick={toggleTheme}
            aria-label="Toggle light and dark theme"
            type="button"
          >
            <span className="pr-theme-knob">
              {dark ? <Moon size={13} color="#fff" /> : <Sun size={13} color="#1a1206" />}
            </span>
          </button>
        </div>

        {/* ── headline stats ── */}
        <div className="pr-stats">
          <StatCard
            delay={0}
            icon={<Dumbbell size={17} color="#a78bfa" />}
            color="#7C3AED"
            value={stats.workoutsDone}
            label="Total workouts"
          />
          <StatCard
            delay={0.05}
            icon={<Flame size={17} color="#fb923c" />}
            color="#F97316"
            value={stats.caloriesBurned.toLocaleString()}
            label="Calories burned"
          />
          <StatCard
            delay={0.1}
            icon={<Clock size={17} color="#67e8f9" />}
            color="#06B6D4"
            value={`${Math.floor(stats.timeTrained / 60)}m`}
            label="Time trained"
          />
          <StatCard
            delay={0.15}
            icon={<Award size={17} color="#fca5a5" />}
            color="#EF4444"
            value={stats.activeStreak}
            label="Day streak"
          />
        </div>

        {/* ── bento row: calendar strip + mood + water ── */}
        <div className="pr-bento">

          <div className="pr-tile pr-tile-full" style={{ animationDelay: '0.18s', '--pr-tile-accent': 'linear-gradient(90deg, #7C3AED, #06B6D4)' }}>
            <div className="pr-panel-title" style={{ marginBottom: 14 }}>
              <Calendar size={15} color="#a78bfa" /> This week
            </div>
            <div className="pr-cal-strip">
              {calendarStrip.map((d) => (
                <div key={d.key} className={`pr-cal-day ${d.isToday ? 'today' : ''} ${d.trained ? 'trained' : ''}`}>
                  <span>{d.label}</span>
                  <span className="pr-cal-num">{d.num}</span>
                  <span className="pr-cal-dot" />
                </div>
              ))}
            </div>
          </div>

          <div className="pr-tile pr-tile-md" style={{ animationDelay: '0.22s', '--pr-tile-accent': 'linear-gradient(90deg, #facc15, #fb923c)' }}>
            <div className="pr-panel-title" style={{ marginBottom: 4 }}>
              <Smile size={15} color="#a78bfa" /> How do you feel today?
            </div>
            <div className="pr-mood-row">
              {MOODS.map((m) => {
                const isActive = mood === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    className={`pr-mood-btn ${isActive ? 'active' : ''}`}
                    style={isActive ? { borderColor: m.color, background: `${m.color}22`, boxShadow: `0 0 0 3px ${m.color}33` } : undefined}
                    onClick={() => handleMoodSelect(m.id)}
                    disabled={moodSaving}
                    aria-label={m.label}
                    title={m.label}
                  >
                    <m.Icon size={20} color={isActive ? m.color : 'var(--pr-text-dim)'} strokeWidth={2} />
                  </button>
                );
              })}
            </div>
            <div className="pr-mood-caption">
              {mood ? `Feeling ${MOODS.find(m => m.id === mood)?.label.toLowerCase()} today` : 'Tap an icon to check in'}
            </div>
          </div>

          <div className="pr-tile pr-tile-md" style={{ animationDelay: '0.26s', '--pr-tile-accent': 'linear-gradient(90deg, #38bdf8, #0ea5e9)' }}>
            <div className="pr-panel-title" style={{ marginBottom: 14 }}>
              <Droplet size={15} color="#38bdf8" /> Water intake
            </div>
            <div className="pr-water-body">
              <div className="pr-water-glass">
                <div className="pr-water-fill" style={{ height: `${waterPct}%` }} />
              </div>
              <div className="pr-water-info">
                <div className="pr-water-count">{water.glasses} <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--pr-text-dimmer)' }}>glasses</span></div>
                <div className="pr-water-target">Goal: {WATER_TARGET} glasses/day</div>
                <div className="pr-water-controls">
                  <button className="pr-water-btn" onClick={() => adjustWater(-1)} disabled={waterBusy || water.glasses <= 0} aria-label="Remove a glass" type="button">
                    <Minus size={14} />
                  </button>
                  <button className="pr-water-btn" onClick={() => adjustWater(1)} disabled={waterBusy} aria-label="Add a glass" type="button">
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="pr-tile pr-tile-full" style={{ animationDelay: '0.3s', '--pr-tile-accent': 'linear-gradient(90deg, #fbbf24, #f59e0b)' }}>
            <div className="pr-ach-head">
              <div className="pr-ach-ring">
                <MiniRing value={unlockedAchievements.length} target={achievements.length || 1} color="#fbbf24" />
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Trophy size={16} color="#fbbf24" />
                </div>
              </div>
              <div>
                <div className="pr-panel-title" style={{ marginBottom: 2 }}>Achievements</div>
                <span className="pr-panel-sub">
                  {achLoading ? 'Loading…' : `${unlockedAchievements.length} of ${achievements.length} unlocked`}
                  {!achLoading && nextAchievement && ` · next: ${nextAchievement.label}`}
                </span>
              </div>
            </div>
            <div className="pr-ach-list">
              {achievements.map((a) => (
                <div key={a.id} className={`pr-ach-badge ${a.unlocked ? 'unlocked' : ''}`} title={a.description}>
                  <div className="pr-ach-icon">
                    {a.unlocked ? <Trophy size={17} /> : <Lock size={14} />}
                  </div>
                  <span className="pr-ach-name">{a.label}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* ── trend + category ── */}
        <div className="pr-grid">
          <div className="pr-panel">
            <div className="pr-panel-head">
              <span className="pr-panel-title"><TrendingUp size={16} color="#F97316" /> Calorie trend</span>
              <span className="pr-panel-sub">Last 14 days</span>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={trend} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="calGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F97316" stopOpacity={0.55} />
                    <stop offset="100%" stopColor="#F97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--pr-border-soft)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: 'var(--pr-text-dimmer)', fontSize: 11 }} axisLine={false} tickLine={false} interval={1} />
                <YAxis tick={{ fill: 'var(--pr-text-dimmer)', fontSize: 11 }} axisLine={false} tickLine={false} width={36} />
                <Tooltip content={<CustomAreaTooltip />} />
                <Area type="monotone" dataKey="calories" stroke="#F97316" strokeWidth={3} fill="url(#calGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="pr-panel">
            <div className="pr-panel-head">
              <span className="pr-panel-title"><Calendar size={16} color="#7C3AED" /> Category split</span>
            </div>
            {categoryBreakdown.length === 0 ? (
              <div className="pr-empty">No sessions logged yet.<br />Finish a workout to see your split.</div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie
                      data={categoryBreakdown}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={50}
                      outerRadius={72}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {categoryBreakdown.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="pr-legend">
                  {categoryBreakdown.map((c) => (
                    <div className="pr-legend-row" key={c.name}>
                      <span className="pr-legend-dot" style={{ background: c.color, color: c.color }} />
                      <span className="pr-legend-name">{c.name}</span>
                      <span className="pr-legend-pct">{c.pct}%</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* ── weekly bar + goal rings ── */}
        <div className="pr-grid">
          <div className="pr-panel">
            <div className="pr-panel-head">
              <span className="pr-panel-title">This week's activity</span>
              <span className="pr-panel-sub">{weeklyWorkouts} workout{weeklyWorkouts === 1 ? '' : 's'} · {weeklyMinutes} min · {weeklyCalories} cal</span>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={weekChart} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a78bfa" stopOpacity={1} />
                    <stop offset="100%" stopColor="#7C3AED" stopOpacity={0.85} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--pr-border-soft)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: 'var(--pr-text-dim)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--pr-text-dimmer)', fontSize: 11 }} axisLine={false} tickLine={false} width={36} />
                <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'var(--pr-surface)' }} />
                <Bar dataKey="minutes" radius={[6, 6, 0, 0]}>
                  {weekChart.map((entry, i) => (
                    <Cell key={i} fill={entry.minutes > 0 ? 'url(#barGrad)' : 'var(--pr-track)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="pr-panel">
            <div className="pr-panel-head">
              <span className="pr-panel-title">Weekly goal</span>
              {stats.activeStreak > 0 && (
                <span className="pr-streak-badge"><Flame size={12} /> {stats.activeStreak}d</span>
              )}
            </div>
            {goal?.isDefault ? (
              <div className="pr-empty">
                No goal set for this week yet.<br />Set targets in your profile to track progress here.
              </div>
            ) : (
              <div className="pr-rings">
                <div className="pr-ring-item">
                  <Ring value={weeklyWorkouts} target={goal.targetWorkouts} color="#7C3AED" gradientId="ringGradWorkouts" />
                  <span className="pr-ring-label">WORKOUTS</span>
                </div>
                <div className="pr-ring-item">
                  <Ring value={weeklyMinutes} target={goal.targetMinutes} color="#06B6D4" gradientId="ringGradMinutes" />
                  <span className="pr-ring-label">MINUTES</span>
                </div>
                <div className="pr-ring-item">
                  <Ring value={weeklyCalories} target={goal.targetCalories} color="#F97316" gradientId="ringGradCalories" />
                  <span className="pr-ring-label">CALORIES</span>
                </div>
              </div>
            )}
          </div>
        </div>

        </div>
      </div>
    </>
  );
}