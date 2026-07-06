import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import Sidebar from '../components/Sidebar';
import { useTheme } from '../context/ThemeContext';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend,
} from 'recharts';
import {
  Camera, Image as ImageIcon, UserCircle2, X, Pencil, Check,
  Ruler, Weight, Cake, User as UserIcon, Activity, ChevronDown,
  Bell, BellOff, BellRing, Plus, Minus, Trash2, Clock, Droplet, Dumbbell,
  Flame, AlertCircle, Loader2, Sparkles, ChevronLeft, ChevronRight,
  CalendarDays, TrendingUp, Download,
} from 'lucide-react';

/* ════════════════════════════════════════════════════════════
   NOTE ON BACKEND STATUS (per project convention — flagged, unconfirmed)
   ════════════════════════════════════════════════════════════
   The following endpoints are NOT confirmed to exist yet on the backend.
   Frontend is built defensively: optimistic UI updates immediately,
   then reconciles with the server response; on failure, the UI rolls
   back and shows a toast. Swap these for real responses once the
   routes exist — no UI changes should be needed if response shapes
   match what's read below.

     POST   /api/users/avatar     body: { image: <base64 string> }
                                   expected response: { avatarUrl: string }
     PATCH  /api/users/me         body: { gender, heightCm, weightKg,
                                           dob, activityLevel }
                                   expected response: { user: {...} }
     GET    /api/reminders                 -> { reminders: [...] }
     POST   /api/reminders        body: { label, time, days, icon }
                                   -> { reminder: {...} }
     PATCH  /api/reminders/:id    body: { enabled? , time?, ... }
                                   -> { reminder: {...} }
     DELETE /api/reminders/:id    -> { success: true }

   Until these exist, profile edits / reminders persist to localStorage
   under 'lumafit_profile_meta' and 'lumafit_reminders' as a fallback,
   so the feature is fully usable in dev without a live backend.

   Weight trend chart data also lives client-side for now, under
   'lumafit_weight_history' — one entry per day, appended whenever the
   weight field changes on Save in Edit Profile. No backend endpoint
   needed yet; swap for a real history fetch if one gets built later.

   ADDED FOR WATER + REPORT:
     GET  /api/water/today          -> { water: { glasses: number } }
     POST /api/water/add            -> { water: { glasses: number } }
     POST /api/water/remove         -> { water: { glasses: number } }
     GET  /api/mood/today           -> { mood: { mood: string } | null }
     GET  /api/achievements         -> { achievements: [...] }
   These are the SAME endpoints Progress.jsx already calls — reused here,
   not duplicated. All fail quietly (default to 0 glasses / no mood /
   empty achievements) if not wired up yet, same defensive pattern as
   the rest of this page.

   PDF REPORT: requires `npm install jspdf html2canvas`. The report is
   rendered off-screen (position: fixed; left: -9999px) in the app's
   own dark theme so it always looks the same regardless of the user's
   current light/dark toggle, then captured with html2canvas and paged
   into a PDF with jsPDF.
   ════════════════════════════════════════════════════════════ */

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Bebas+Neue&display=swap');

  [data-theme="dark"] {
    --pf-bg-grad-1: #08080f;
    --pf-bg-grad-2: #0f0f1e;
    --pf-text: #ffffff;
    --pf-text-dim: rgba(255,255,255,0.48);
    --pf-text-dimmer: rgba(255,255,255,0.32);
    --pf-text-faint: rgba(255,255,255,0.18);

    --pf-surface: rgba(255,255,255,0.045);
    --pf-surface-hover: rgba(255,255,255,0.08);
    --pf-surface-2: rgba(255,255,255,0.03);
    --pf-surface-2-hover: rgba(255,255,255,0.055);
    --pf-border: rgba(167,139,250,0.22);
    --pf-border-hover: rgba(167,139,250,0.45);
    --pf-border-soft: rgba(255,255,255,0.09);
    --pf-track: rgba(255,255,255,0.09);

    --pf-purple: #a78bfa;
    --pf-purple-solid: #7C3AED;
    --pf-orange: #fb923c;
    --pf-orange-solid: #F97316;
    --pf-cyan: #67e8f9;
    --pf-cyan-solid: #06B6D4;
    --pf-red: #fca5a5;
    --pf-red-solid: #EF4444;
    --pf-amber: #fbbf24;
    --pf-green: #34d399;

    --pf-shadow: 0 12px 40px rgba(0,0,0,0.45);
    --pf-modal-bg: #12121f;
    --pf-input-bg: rgba(255,255,255,0.05);
  }

  [data-theme="light"] {
    --pf-bg-grad-1: #f4f1fb;
    --pf-bg-grad-2: #eef0fb;
    --pf-text: #181226;
    --pf-text-dim: rgba(24,18,38,0.58);
    --pf-text-dimmer: rgba(24,18,38,0.42);
    --pf-text-faint: rgba(24,18,38,0.28);

    --pf-surface: rgba(124,58,237,0.055);
    --pf-surface-hover: rgba(124,58,237,0.1);
    --pf-surface-2: rgba(124,58,237,0.04);
    --pf-surface-2-hover: rgba(124,58,237,0.075);
    --pf-border: rgba(124,58,237,0.22);
    --pf-border-hover: rgba(124,58,237,0.42);
    --pf-border-soft: rgba(24,18,38,0.1);
    --pf-track: rgba(24,18,38,0.08);

    --pf-purple: #7C3AED;
    --pf-purple-solid: #6D28D9;
    --pf-orange: #ea580c;
    --pf-orange-solid: #F97316;
    --pf-cyan: #0891b2;
    --pf-cyan-solid: #06B6D4;
    --pf-red: #dc2626;
    --pf-red-solid: #EF4444;
    --pf-amber: #d97706;
    --pf-green: #059669;

    --pf-shadow: 0 12px 36px rgba(124,58,237,0.12);
    --pf-modal-bg: #ffffff;
    --pf-input-bg: rgba(124,58,237,0.05);
  }

  .pf-root {
    flex: 1;
    min-height: 100vh;
    background: linear-gradient(135deg, var(--pf-bg-grad-1) 0%, var(--pf-bg-grad-2) 100%);
    font-family: 'Manrope', sans-serif;
    color: var(--pf-text);
    padding: 40px 44px 64px;
    overflow-y: auto;
    transition: background .35s ease, color .35s ease;
  }

  @keyframes pf-fadeUp { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pf-pop    { 0%{transform:scale(.85);opacity:0} 100%{transform:scale(1);opacity:1} }
  @keyframes pf-ringPulse { 0%,100%{filter:drop-shadow(0 0 4px currentColor)} 50%{filter:drop-shadow(0 0 12px currentColor)} }
  @keyframes pf-spin { to { transform: rotate(360deg); } }
  @keyframes pf-shake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-4px)} 75%{transform:translateX(4px)} }
  @keyframes pf-toastIn { from{opacity:0;transform:translateY(10px) translateX(-50%)} to{opacity:1;transform:translateY(0) translateX(-50%)} }

  .pf-header {
    display: flex; align-items: flex-start; justify-content: space-between;
    animation: pf-fadeUp .45s ease both; margin-bottom: 30px; gap: 20px;
  }
  .pf-eyebrow {
    font-size: 10px; letter-spacing: .18em; font-weight: 700;
    color: var(--pf-purple); display:block; margin-bottom: 10px;
    text-transform: uppercase;
  }
  .pf-title {
    font-size: 38px; font-weight: 800; margin-bottom: 6px;
    background: linear-gradient(135deg, var(--pf-text) 0%, var(--pf-purple) 100%);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
  }
  .pf-sub { font-size: 14px; color: var(--pf-text-dim); margin: 0; }

  .pf-report-btn {
    flex-shrink: 0; margin-top: 4px;
    display: flex; align-items: center; gap: 8px;
    background: linear-gradient(135deg, #7C3AED, #4F46E5);
    color: #fff; font-weight: 700; font-size: 13px;
    padding: 11px 18px; border-radius: 12px; border: none; cursor: pointer;
    font-family: 'Manrope', sans-serif;
    box-shadow: 0 4px 16px rgba(124,58,237,0.4);
    transition: all .2s ease;
  }
  .pf-report-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(124,58,237,0.55); }
  .pf-report-btn:disabled { opacity: .65; cursor: not-allowed; }

  /* ── HERO CARD ── */
  .pf-hero {
    background: var(--pf-surface-2);
    border: 1px solid var(--pf-border-soft);
    border-radius: 24px;
    padding: 32px;
    display: flex; align-items: center; gap: 28px;
    margin-bottom: 20px;
    animation: pf-fadeUp .5s .04s ease both;
    position: relative;
    overflow: hidden;
  }
  .pf-hero::before {
    content: ''; position: absolute; top: -40%; right: -10%;
    width: 280px; height: 280px; border-radius: 50%;
    background: radial-gradient(circle, rgba(124,58,237,0.16), transparent 70%);
    pointer-events: none;
  }

  .pf-avatar-wrap { position: relative; flex-shrink: 0; z-index: 1; }
  .pf-avatar {
    width: 104px; height: 104px; border-radius: 50%;
    background: linear-gradient(135deg, #7C3AED, #4F46E5);
    display: flex; align-items: center; justify-content: center;
    font-size: 38px; font-weight: 800; color: #fff;
    box-shadow: 0 6px 24px rgba(124,58,237,0.45);
    border: 3px solid var(--pf-border-soft);
    overflow: hidden; position: relative;
  }
  .pf-avatar img { width: 100%; height: 100%; object-fit: cover; }
  .pf-avatar-edit {
    position: absolute; bottom: -2px; right: -2px;
    width: 34px; height: 34px; border-radius: 50%;
    background: var(--pf-purple-solid); border: 3px solid var(--pf-modal-bg);
    display: flex; align-items: center; justify-content: center;
    color: #fff; cursor: pointer; transition: transform .2s ease, background .2s ease;
  }
  .pf-avatar-edit:hover { transform: scale(1.08); background: #6d28d9; }
  .pf-avatar-spin { animation: pf-spin 1s linear infinite; }

  .pf-hero-info { flex: 1; min-width: 0; z-index: 1; }
  .pf-hero-name { font-size: 23px; font-weight: 800; margin-bottom: 3px; display: flex; align-items: center; gap: 10px; }
  .pf-hero-email { font-size: 13px; color: var(--pf-text-dimmer); font-weight: 500; margin-bottom: 14px; }
  .pf-hero-tags { display: flex; gap: 8px; flex-wrap: wrap; }
  .pf-tag {
    font-size: 11px; font-weight: 700; padding: 5px 11px; border-radius: 20px;
    background: var(--pf-surface); border: 1px solid var(--pf-border-soft); color: var(--pf-text-dim);
    display: flex; align-items: center; gap: 5px;
  }

  .pf-edit-btn {
    flex-shrink: 0; z-index: 1;
    display: flex; align-items: center; gap: 7px;
    background: var(--pf-surface); border: 1.5px solid var(--pf-border);
    color: var(--pf-text); font-weight: 700; font-size: 13px;
    padding: 10px 18px; border-radius: 12px; cursor: pointer;
    font-family: 'Manrope', sans-serif;
    transition: all .2s ease;
  }
  .pf-edit-btn:hover { background: var(--pf-surface-hover); border-color: var(--pf-border-hover); transform: translateY(-1px); }

  /* ── AVATAR PICKER SHEET ── */
  .pf-overlay {
    position: fixed; inset: 0; background: rgba(0,0,0,0.6);
    display: flex; align-items: center; justify-content: center;
    z-index: 200; animation: pf-fadeUp .2s ease both; padding: 20px;
    backdrop-filter: blur(3px);
  }
  .pf-sheet {
    background: var(--pf-modal-bg); border: 1px solid var(--pf-border-soft);
    border-radius: 22px; padding: 8px; width: 100%; max-width: 360px;
    animation: pf-pop .25s cubic-bezier(.4,0,.2,1) both;
    box-shadow: var(--pf-shadow);
  }
  .pf-sheet-head {
    display: flex; align-items: center; justify-content: space-between;
    padding: 14px 16px 10px;
  }
  .pf-sheet-title { font-size: 15px; font-weight: 800; color: var(--pf-text); }
  .pf-sheet-close {
    width: 28px; height: 28px; border-radius: 50%; border: none;
    background: var(--pf-surface); color: var(--pf-text-dim); cursor: pointer;
    display: flex; align-items: center; justify-content: center;
  }
  .pf-sheet-opt {
    width: 100%; display: flex; align-items: center; gap: 12px;
    padding: 14px 16px; border-radius: 14px; border: none; background: transparent;
    color: var(--pf-text); font-size: 14px; font-weight: 600; font-family: 'Manrope', sans-serif;
    cursor: pointer; transition: background .15s ease; text-align: left;
  }
  .pf-sheet-opt:hover { background: var(--pf-surface); }
  .pf-sheet-opt.danger { color: var(--pf-red); }
  .pf-sheet-opt-icon {
    width: 36px; height: 36px; border-radius: 10px; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    background: var(--pf-surface);
  }
  .pf-sheet-note {
    font-size: 11px; color: var(--pf-text-faint); padding: 4px 16px 12px; line-height: 1.5;
  }

  /* ── BENTO / SECTION GRID ── */
  .pf-grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 18px; }
  .pf-panel {
    background: var(--pf-surface-2);
    border: 1px solid var(--pf-border-soft);
    border-radius: 20px;
    padding: 26px;
    animation: pf-fadeUp .5s .08s ease both;
    transition: all .3s ease;
  }
  .pf-panel:hover { border-color: var(--pf-border); }
  .pf-panel-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
  .pf-panel-title { font-size: 15px; font-weight: 700; display: flex; align-items: center; gap: 9px; color: var(--pf-text); }
  .pf-panel-sub { font-size: 11.5px; color: var(--pf-text-dimmer); font-weight: 600; }

  /* ── HEART RING WIDGET ── */
  .pf-heart-wrap {
    display: flex; flex-direction: column; align-items: center; gap: 18px;
  }
  .pf-heart-svg-box { position: relative; width: 220px; height: 220px; }
  .pf-heart-center {
    position: absolute; inset: 0; display: flex; flex-direction: column;
    align-items: center; justify-content: center; gap: 2px;
  }
  .pf-heart-center-val { font-size: 26px; font-weight: 800; color: var(--pf-text); }
  .pf-heart-center-label { font-size: 10.5px; color: var(--pf-text-dimmer); font-weight: 700; letter-spacing: .04em; }

  .pf-heart-legend { display: flex; gap: 18px; flex-wrap: wrap; justify-content: center; }
  .pf-heart-legend-item { display: flex; align-items: center; gap: 8px; font-size: 12.5px; }
  .pf-heart-dot { width: 9px; height: 9px; border-radius: 50%; box-shadow: 0 0 8px currentColor; }
  .pf-heart-legend-val { font-weight: 700; color: var(--pf-text); }
  .pf-heart-legend-name { color: var(--pf-text-dimmer); font-weight: 600; }

  /* ── VITALS PILL STRIP ── */
  .pf-vitals-row { display: flex; gap: 10px; overflow-x: auto; padding: 4px 2px 10px; scrollbar-width: thin; }
  .pf-vitals-row::-webkit-scrollbar { height: 5px; }
  .pf-vitals-row::-webkit-scrollbar-thumb { background: var(--pf-border); border-radius: 4px; }
  .pf-vital-pill {
    flex: 1; min-width: 84px;
    background: var(--pf-surface);
    border: 1px solid var(--pf-border-soft);
    border-radius: 22px;
    padding: 16px 10px 14px;
    display: flex; flex-direction: column; align-items: center; gap: 10px;
    position: relative; overflow: hidden;
    transition: all .25s ease;
    cursor: pointer; font-family: 'Manrope', sans-serif;
  }
  .pf-vital-pill:hover { border-color: var(--pf-vital-color, var(--pf-border-hover)); transform: translateY(-2px); }
  .pf-vital-pill:active { transform: translateY(0) scale(.97); }
  .pf-vital-pill:focus-visible { outline: 2px solid var(--pf-vital-color, var(--pf-purple-solid)); outline-offset: 2px; }
  .pf-vital-fill-track {
    width: 30px; height: 84px; border-radius: 20px;
    background: var(--pf-track);
    position: relative; overflow: hidden;
    border: 1px solid var(--pf-border-soft);
  }
  .pf-vital-fill {
    position: absolute; bottom: 0; left: 0; right: 0;
    border-radius: 0 0 19px 19px;
    transition: height .7s cubic-bezier(.4,0,.2,1);
  }
  .pf-vital-fill.is-full { border-radius: 19px; }
  .pf-vital-icon-badge {
    position: absolute; bottom: 6px; left: 50%; transform: translateX(-50%);
    width: 20px; height: 20px; border-radius: 50%;
    background: var(--pf-modal-bg);
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 0 0 2px var(--pf-vital-color, var(--pf-border));
  }
  .pf-vital-label { font-size: 11px; font-weight: 700; color: var(--pf-text-dim); text-align: center; }
  .pf-vital-value { font-size: 13px; font-weight: 800; color: var(--pf-text); text-align: center; }
  .pf-vital-empty-note { font-size: 10px; color: var(--pf-text-faint); text-align: center; font-weight: 600; }

  /* ── WATER INTAKE ── */
  .pf-water-body { display: flex; align-items: center; gap: 18px; }
  .pf-water-glass {
    position: relative; width: 54px; height: 70px; flex-shrink: 0;
    border: 2.5px solid rgba(56,189,248,0.55); border-top: none;
    border-radius: 0 0 10px 10px; overflow: hidden;
    background: var(--pf-surface);
  }
  .pf-water-fill {
    position: absolute; bottom: 0; left: 0; right: 0;
    background: linear-gradient(180deg, #38bdf8, #0ea5e9);
    transition: height .5s cubic-bezier(.4,0,.2,1);
  }
  .pf-water-info { flex: 1; }
  .pf-water-count { font-size: 22px; font-weight: 800; color: var(--pf-text); margin-bottom: 10px; }
  .pf-water-controls { display: flex; gap: 8px; }
  .pf-water-btn {
    width: 32px; height: 32px; border-radius: 9px; border: 1px solid rgba(56,189,248,0.35);
    background: rgba(56,189,248,0.14); color: #38bdf8; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: all .2s ease;
  }
  .pf-water-btn:hover { background: rgba(56,189,248,0.26); transform: translateY(-1px); }
  .pf-water-btn:disabled { opacity: .35; cursor: not-allowed; transform: none; }

  /* ── REMINDERS ── */
  .pf-rem-list { display: flex; flex-direction: column; gap: 10px; }
  .pf-rem-card {
    display: flex; align-items: center; gap: 14px;
    background: var(--pf-surface); border: 1px solid var(--pf-border-soft);
    border-radius: 16px; padding: 14px 16px;
    transition: all .2s ease;
  }
  .pf-rem-card:hover { border-color: var(--pf-border); }
  .pf-rem-card.is-firing { animation: pf-ringPulse 1.4s ease-in-out infinite; border-color: var(--pf-amber); }
  .pf-rem-icon {
    width: 42px; height: 42px; border-radius: 12px; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
  }
  .pf-rem-info { flex: 1; min-width: 0; }
  .pf-rem-label { font-size: 14px; font-weight: 700; color: var(--pf-text); margin-bottom: 2px; }
  .pf-rem-meta { font-size: 11.5px; color: var(--pf-text-dimmer); font-weight: 600; display: flex; align-items: center; gap: 5px; }
  .pf-rem-actions { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }

  .pf-toggle-sw {
    width: 42px; height: 24px; border-radius: 14px; border: none; cursor: pointer;
    background: var(--pf-track); position: relative; transition: background .25s ease; padding: 0; flex-shrink: 0;
  }
  .pf-toggle-sw.on { background: var(--pf-purple-solid); }
  .pf-toggle-sw-knob {
    position: absolute; top: 2px; left: 2px; width: 20px; height: 20px; border-radius: 50%;
    background: #fff; transition: transform .25s cubic-bezier(.4,0,.2,1); box-shadow: 0 1px 4px rgba(0,0,0,0.3);
  }
  .pf-toggle-sw.on .pf-toggle-sw-knob { transform: translateX(18px); }

  .pf-icon-btn {
    width: 30px; height: 30px; border-radius: 9px; border: 1px solid var(--pf-border-soft);
    background: transparent; color: var(--pf-text-dimmer); cursor: pointer;
    display: flex; align-items: center; justify-content: center; transition: all .2s ease;
  }
  .pf-icon-btn:hover { background: var(--pf-surface); color: var(--pf-text); }
  .pf-icon-btn.danger:hover { background: rgba(239,68,68,0.12); color: var(--pf-red); border-color: rgba(239,68,68,0.3); }

  .pf-add-rem-btn {
    width: 100%; margin-top: 12px; padding: 13px; border-radius: 14px;
    border: 1.5px dashed var(--pf-border); background: transparent;
    color: var(--pf-purple); font-weight: 700; font-size: 13px; font-family: 'Manrope', sans-serif;
    cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 7px;
    transition: all .2s ease;
  }
  .pf-add-rem-btn:hover { background: var(--pf-surface); border-color: var(--pf-border-hover); }

  .pf-perm-banner {
    display: flex; align-items: flex-start; gap: 10px;
    background: rgba(251,191,36,0.1); border: 1px solid rgba(251,191,36,0.3);
    border-radius: 12px; padding: 11px 14px; margin-bottom: 14px; font-size: 12px;
    color: var(--pf-amber); line-height: 1.5;
  }
  .pf-perm-banner button {
    background: var(--pf-amber); color: #1a1206; border: none; border-radius: 8px;
    padding: 5px 11px; font-size: 11px; font-weight: 700; cursor: pointer; flex-shrink: 0;
    font-family: 'Manrope', sans-serif; margin-top: 1px;
  }

  .pf-rem-empty { text-align: center; padding: 28px 10px; color: var(--pf-text-dimmer); font-size: 13px; }

  /* ── MONTH HEATMAP ── */
  .pf-heatmap-nav { display: flex; align-items: center; gap: 10px; }
  .pf-heatmap-nav button {
    width: 26px; height: 26px; border-radius: 7px; border: 1px solid var(--pf-border-soft);
    background: var(--pf-surface); color: var(--pf-text-dimmer); cursor: pointer;
    display: flex; align-items: center; justify-content: center; transition: all .2s ease;
  }
  .pf-heatmap-nav button:hover { background: var(--pf-surface-hover); color: var(--pf-text); }
  .pf-heatmap-nav button:disabled { opacity: .35; cursor: not-allowed; }
  .pf-heatmap-grid-wrap { max-width: 300px; margin: 0 auto; }
  .pf-heatmap-dow { display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px; margin-bottom: 8px; }
  .pf-heatmap-dow span { font-size: 9.5px; font-weight: 700; color: var(--pf-text-faint); text-align: center; }
  .pf-heatmap-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px; }
  .pf-heatmap-cell {
    aspect-ratio: 1; border-radius: 7px; background: var(--pf-track);
    display: flex; align-items: center; justify-content: center;
    font-size: 9.5px; font-weight: 700; color: var(--pf-text-faint);
    transition: transform .15s ease; position: relative;
  }
  .pf-heatmap-cell.pf-empty-cell { background: transparent; }
  .pf-heatmap-cell.pf-has-session { color: #fff; }
  .pf-heatmap-cell:hover:not(.pf-empty-cell) { transform: scale(1.12); z-index: 2; }
  .pf-heatmap-cell.pf-today-cell { box-shadow: 0 0 0 2px var(--pf-purple); }
  .pf-heatmap-legend { display: flex; align-items: center; justify-content: flex-end; gap: 6px; margin-top: 12px; font-size: 10px; color: var(--pf-text-faint); font-weight: 600; }
  .pf-heatmap-legend-swatch { width: 11px; height: 11px; border-radius: 3px; }

  /* ── REMINDER CALENDAR STRIP ── */
  .pf-remcal-row { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 4px; scrollbar-width: thin; }
  .pf-remcal-row::-webkit-scrollbar { height: 4px; }
  .pf-remcal-day {
    flex-shrink: 0; width: 40px; display: flex; flex-direction: column; align-items: center; gap: 6px;
    padding: 10px 4px; border-radius: 12px; font-size: 10.5px; font-weight: 700;
    color: var(--pf-text-dimmer); border: 1px solid transparent;
  }
  .pf-remcal-day.pf-remcal-today { background: rgba(251,191,36,0.14); border-color: rgba(251,191,36,0.4); color: var(--pf-amber); }
  .pf-remcal-num { font-size: 13px; color: var(--pf-text); }
  .pf-remcal-dot-row { display: flex; gap: 2px; min-height: 6px; }
  .pf-remcal-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--pf-amber); box-shadow: 0 0 5px var(--pf-amber); }

  /* ── BODY METRICS: GAUGE + WEIGHT TREND ── */
  .pf-bmi-gauge-wrap { display: flex; flex-direction: column; align-items: center; gap: 6px; }
  .pf-bmi-gauge-val { font-size: 24px; font-weight: 800; color: var(--pf-text); margin-top: -6px; }
  .pf-bmi-gauge-zone {
    font-size: 11px; font-weight: 700; padding: 3px 11px; border-radius: 20px;
    background: var(--pf-surface); color: var(--pf-text-dim);
  }
  .pf-weight-empty {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    min-height: 140px; color: var(--pf-text-dimmer); font-size: 12.5px; text-align: center; gap: 8px;
  }

  @media (max-width: 640px) {
    .pf-remcal-day { width: 34px; }
  }

  /* ── EDIT PROFILE MODAL ── */
  .pf-modal-card {
    background: var(--pf-modal-bg); border: 1px solid var(--pf-border-soft);
    border-radius: 24px; width: 100%; max-width: 440px; max-height: 88vh;
    overflow-y: auto; animation: pf-pop .25s cubic-bezier(.4,0,.2,1) both;
    box-shadow: var(--pf-shadow);
  }
  .pf-modal-head {
    display: flex; align-items: center; justify-content: space-between;
    padding: 22px 24px 6px; position: sticky; top: 0; background: var(--pf-modal-bg); z-index: 2;
  }
  .pf-modal-title { font-size: 18px; font-weight: 800; }
  .pf-modal-body { padding: 16px 24px 24px; }

  .pf-form-row { margin-bottom: 18px; border-radius: 14px; transition: background .3s ease, box-shadow .3s ease; }
  .pf-form-row-highlight {
    box-shadow: 0 0 0 2px var(--pf-purple-solid);
    background: rgba(124,58,237,0.07);
    padding: 10px; margin: -10px -10px 8px;
    animation: pf-pop .3s ease both;
  }
  .pf-form-label {
    display: flex; align-items: center; gap: 7px;
    font-size: 11.5px; font-weight: 700; letter-spacing: .06em; color: var(--pf-purple);
    margin-bottom: 9px; text-transform: uppercase;
  }
  .pf-form-input {
    width: 100%; padding: 12px 14px; background: var(--pf-input-bg);
    border: 1.5px solid var(--pf-border-soft); border-radius: 11px; color: var(--pf-text);
    font-size: 14px; font-family: 'Manrope', sans-serif; font-weight: 600; outline: none;
    transition: border-color .2s ease, background .2s ease;
  }
  .pf-form-input:focus { border-color: var(--pf-purple-solid); background: rgba(124,58,237,0.06); }
  .pf-form-input::placeholder { color: var(--pf-text-faint); font-weight: 500; }

  .pf-gender-row { display: flex; gap: 8px; }
  .pf-gender-btn {
    flex: 1; padding: 11px; border-radius: 11px; border: 1.5px solid var(--pf-border-soft);
    background: var(--pf-surface); color: var(--pf-text-dim); font-size: 13px; font-weight: 700;
    font-family: 'Manrope', sans-serif; cursor: pointer; transition: all .2s ease;
  }
  .pf-gender-btn.active { border-color: var(--pf-purple-solid); background: rgba(124,58,237,0.14); color: var(--pf-purple); }

  .pf-unit-input-row { display: flex; gap: 8px; }
  .pf-unit-input-row .pf-form-input { flex: 1; }
  .pf-unit-suffix {
    display: flex; align-items: center; justify-content: center; padding: 0 14px;
    background: var(--pf-surface); border: 1.5px solid var(--pf-border-soft); border-radius: 11px;
    font-size: 12px; font-weight: 700; color: var(--pf-text-dimmer); flex-shrink: 0;
  }

  .pf-activity-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
  .pf-activity-btn {
    display: flex; flex-direction: column; align-items: center; gap: 7px;
    padding: 13px 6px; border-radius: 13px; border: 1.5px solid var(--pf-border-soft);
    background: var(--pf-surface); cursor: pointer; transition: all .2s ease;
  }
  .pf-activity-btn.active { border-color: var(--pf-green); background: rgba(52,211,153,0.14); }
  .pf-activity-icon {
    width: 30px; height: 30px; border-radius: 50%; background: var(--pf-track);
    display: flex; align-items: center; justify-content: center; color: var(--pf-text-faint);
  }
  .pf-activity-btn.active .pf-activity-icon { background: var(--pf-green); color: #06281c; }
  .pf-activity-label { font-size: 9.5px; font-weight: 700; color: var(--pf-text-dimmer); text-align: center; line-height: 1.2; }
  .pf-activity-btn.active .pf-activity-label { color: var(--pf-green); }

  .pf-form-hint {
    font-size: 11.5px; color: var(--pf-text-faint); line-height: 1.6; margin-top: 14px;
    background: var(--pf-surface); border-radius: 10px; padding: 12px 14px;
  }

  .pf-modal-footer {
    display: flex; gap: 10px; padding: 16px 24px 22px;
    position: sticky; bottom: 0; background: var(--pf-modal-bg);
  }
  .pf-btn-cancel {
    flex: 1; padding: 13px; border-radius: 12px; border: 1.5px solid var(--pf-border-soft);
    background: transparent; color: var(--pf-text-dim); font-weight: 700; font-size: 14px;
    font-family: 'Manrope', sans-serif; cursor: pointer; transition: all .2s ease;
  }
  .pf-btn-cancel:hover { background: var(--pf-surface); }
  .pf-btn-save {
    flex: 2; padding: 13px; border-radius: 12px; border: none;
    background: linear-gradient(135deg, #7C3AED, #4F46E5); color: #fff; font-weight: 700; font-size: 14px;
    font-family: 'Manrope', sans-serif; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;
    box-shadow: 0 4px 16px rgba(124,58,237,0.4); transition: all .2s ease;
  }
  .pf-btn-save:hover:not(:disabled) { transform: translateY(-1px); }
  .pf-btn-save:disabled { opacity: .6; cursor: not-allowed; }

  /* ── TOAST ── */
  .pf-toast {
    position: fixed; bottom: 30px; left: 50%;
    display: flex; align-items: center; gap: 10px;
    background: var(--pf-modal-bg); border: 1px solid var(--pf-border);
    border-radius: 14px; padding: 13px 18px; font-size: 13px; font-weight: 600;
    color: var(--pf-text); box-shadow: var(--pf-shadow); z-index: 300;
    animation: pf-toastIn .3s cubic-bezier(.4,0,.2,1) both; max-width: 90vw;
  }
  .pf-toast.error { border-color: rgba(239,68,68,0.4); }
  .pf-toast.success { border-color: rgba(52,211,153,0.4); }

  /* ── PDF REPORT (off-screen, always dark-themed for a consistent brand look) ──
     Rendered as discrete, A4-proportioned "pages" (.pf-report-page) so each one
     is captured and dropped onto its own PDF page — no more mid-element cuts
     from naive pixel-height slicing. */
  .pf-report-doc {
    position: fixed; top: 0; left: -9999px;
    font-family: 'Manrope', sans-serif;
  }
  .pf-report-page {
    width: 760px; min-height: 1076px;
    background: var(--pf-bg-grad-1); color: var(--pf-text);
    padding: 42px 46px 30px; box-sizing: border-box;
    display: flex; flex-direction: column;
    position: relative; overflow: hidden;
  }
  .pf-report-page + .pf-report-page { margin-top: 24px; } /* visual gap only while off-screen; irrelevant to the PDF */
  .pf-report-page::before {
    content: ''; position: absolute; top: -120px; right: -100px;
    width: 320px; height: 320px; border-radius: 50%;
    background: radial-gradient(circle, rgba(124,58,237,0.14), transparent 70%);
    pointer-events: none;
  }
  .pf-report-accent-bar { height: 5px; border-radius: 4px; background: linear-gradient(90deg, #7C3AED, #4F46E5, #06B6D4); margin-bottom: 24px; }

  .pf-report-head { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 22px; border-bottom: 1px solid var(--pf-border-soft); padding-bottom: 18px; position: relative; z-index: 1; }
  .pf-report-logo { display: flex; align-items: center; gap: 10px; }
  .pf-report-logo-mark { width: 34px; height: 34px; border-radius: 9px; background: linear-gradient(135deg, #7C3AED, #4F46E5); display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 16px; color: #fff; }
  .pf-report-logo-text { font-size: 18px; font-weight: 800; color: var(--pf-text); }
  .pf-report-meta { text-align: right; font-size: 12px; color: var(--pf-text-dimmer); line-height: 1.5; }
  .pf-report-meta strong { color: var(--pf-text); }
  .pf-report-page-num {
    position: absolute; bottom: 14px; right: 46px; font-size: 10px;
    color: var(--pf-text-faint); font-weight: 700; letter-spacing: .05em;
  }
  .pf-report-name { font-size: 22px; font-weight: 800; color: var(--pf-text); margin-bottom: 24px; position: relative; z-index: 1; display: flex; align-items: center; gap: 14px; }
  .pf-report-name-avatar {
    width: 46px; height: 46px; border-radius: 50%; flex-shrink: 0;
    background: linear-gradient(135deg, #7C3AED, #4F46E5); color: #fff;
    display: flex; align-items: center; justify-content: center; font-size: 17px; font-weight: 800;
    overflow: hidden;
  }
  .pf-report-name-avatar img { width: 100%; height: 100%; object-fit: cover; }
  .pf-report-section { margin-bottom: 24px; position: relative; z-index: 1; }
  .pf-report-section-title { font-size: 12px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; color: var(--pf-purple); margin-bottom: 14px; display: flex; align-items: center; gap: 7px; }
  .pf-report-stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
  .pf-report-stat { background: var(--pf-surface); border: 1px solid var(--pf-border-soft); border-radius: 14px; padding: 16px; }
  .pf-report-stat-val { font-size: 22px; font-weight: 800; color: var(--pf-text); margin-bottom: 4px; }
  .pf-report-stat-label { font-size: 11px; color: var(--pf-text-dimmer); font-weight: 600; }
  .pf-report-row { display: flex; gap: 24px; }
  .pf-report-col { flex: 1; min-width: 0; }
  .pf-report-vitals-table { width: 100%; border-collapse: collapse; font-size: 13px; }
  .pf-report-vitals-table td { padding: 9px 0; border-bottom: 1px solid var(--pf-border-soft); color: var(--pf-text); }
  .pf-report-vitals-table td:first-child { color: var(--pf-text-dimmer); font-weight: 600; }
  .pf-report-bar-row { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; font-size: 12px; }
  .pf-report-bar-name { width: 90px; flex-shrink: 0; color: var(--pf-text-dim); font-weight: 600; }
  .pf-report-bar-track { flex: 1; height: 10px; border-radius: 6px; background: var(--pf-track); overflow: hidden; }
  .pf-report-bar-fill { height: 100%; border-radius: 6px; }
  .pf-report-bar-pct { width: 38px; text-align: right; color: var(--pf-text-dimmer); font-weight: 700; }
  .pf-report-heatmap-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px; }
  .pf-report-heatmap-cell { aspect-ratio: 1; border-radius: 6px; background: var(--pf-track); display: flex; align-items: center; justify-content: center; font-size: 9px; font-weight: 700; color: var(--pf-text-faint); }
  .pf-report-ach-list { display: flex; flex-wrap: wrap; gap: 8px; }
  .pf-report-ach-badge { display: flex; align-items: center; gap: 6px; background: rgba(251,191,36,0.15); border: 1px solid rgba(251,191,36,0.4); border-radius: 20px; padding: 6px 12px; font-size: 11.5px; font-weight: 700; color: var(--pf-amber); }
  .pf-report-empty { font-size: 12.5px; color: var(--pf-text-faint); }
  .pf-report-footer { text-align: center; font-size: 11px; color: var(--pf-text-faint); margin-top: auto; padding-top: 14px; position: relative; z-index: 1; }
  .pf-report-donut-wrap { display: flex; align-items: center; gap: 18px; }
  .pf-report-donut-legend { display: flex; flex-direction: column; gap: 8px; flex: 1; }
  .pf-report-donut-legend-item { display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--pf-text); }
  .pf-report-donut-dot { width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0; }
  .pf-report-checkin-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
  .pf-report-checkin-card { background: var(--pf-surface); border: 1px solid var(--pf-border-soft); border-radius: 14px; padding: 14px 16px; }
  .pf-report-checkin-label { font-size: 10.5px; font-weight: 700; color: var(--pf-text-dimmer); text-transform: uppercase; letter-spacing: .05em; margin-bottom: 6px; }
  .pf-report-checkin-val { font-size: 16px; font-weight: 800; color: var(--pf-text); }

  @media (max-width: 1100px) {
    .pf-grid2 { grid-template-columns: 1fr; }
  }
  @media (max-width: 640px) {
    .pf-root { padding: 24px 16px 48px; }
    .pf-title { font-size: 28px; }
    .pf-hero { flex-direction: column; text-align: center; padding: 26px 20px; }
    .pf-hero-tags { justify-content: center; }
    .pf-edit-btn { width: 100%; justify-content: center; }
    .pf-heart-svg-box { width: 190px; height: 190px; }
    .pf-activity-grid { grid-template-columns: repeat(2, 1fr); }
    .pf-vitals-row { padding-bottom: 6px; }
    .pf-header { flex-direction: column; }
    .pf-report-btn { width: 100%; justify-content: center; }
  }
`;

/* ── helpers ── */

function getToken() {
  try { return JSON.parse(localStorage.getItem('lumafit_user'))?.token; }
  catch { return null; }
}
function getStoredUser() {
  try { return JSON.parse(localStorage.getItem('lumafit_user')) || {}; }
  catch { return {}; }
}
const authHeaders = () => ({ headers: { Authorization: `Bearer ${getToken()}` } });

function loadLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}
function saveLocal(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore quota errors */ }
}

function initials(name) {
  if (!name) return '?';
  return name.trim().split(/\s+/).slice(0, 2).map(p => p[0]?.toUpperCase()).join('');
}

const ACTIVITY_LEVELS = [
  { id: 'sedentary', label: 'Sedentary', icon: UserIcon },
  { id: 'light', label: 'Light', icon: Activity },
  { id: 'moderate', label: 'Moderate', icon: Activity },
  { id: 'active', label: 'Very Active', icon: Activity },
];

const REMINDER_PRESETS = [
  { icon: Dumbbell, color: '#7C3AED', label: 'Workout reminder' },
  { icon: Droplet, color: '#38bdf8', label: 'Drink water' },
  { icon: Flame, color: '#F97316', label: 'Log calories' },
  { icon: Bell, color: '#fbbf24', label: 'Custom reminder' },
];

const DAY_ABBR = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const WATER_TARGET = 8;
const MOOD_LABELS = { great: 'Great', good: 'Good', okay: 'Okay', low: 'Low', rough: 'Rough' };

// same category palette as Progress.jsx, kept in sync so the report's
// category split reads identically to the chart on that page
const CATEGORY_COLORS = {
  Strength: '#7C3AED',
  Cardio: '#F97316',
  Yoga: '#06B6D4',
  HIIT: '#EF4444',
};

function buildCategoryBreakdown(sessions) {
  const counts = {};
  sessions.forEach((s) => {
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

/* ── last-7-days activity bars for the report ──
   NOTE: session duration field is unconfirmed on the backend (per project
   convention) — this reads whichever of durationMinutes/duration/minutes
   is present and falls back to 0, same defensive pattern used elsewhere
   on this page. */
function buildWeeklyBarData(sessions) {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const daySessions = sessions.filter((s) => new Date(s.date).toISOString().slice(0, 10) === key);
    const minutes = daySessions.reduce((sum, s) => sum + (s.durationMinutes ?? s.duration ?? s.minutes ?? 0), 0);
    days.push({
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      minutes,
      workouts: daySessions.length,
      isToday: i === 0,
    });
  }
  return days;
}

/* ── heart-shaped progress ring (parametric heart curve) ──
   x(t) = 16 sin^3(t)
   y(t) = 13 cos(t) - 5 cos(2t) - 2 cos(3t) - cos(4t)
   Sampled into a closed SVG path, then stroked with dasharray to show
   progress like the circular Ring component in Progress.jsx — same
   value/target/color contract, just a heart silhouette instead of a circle. */
function heartPathPoints(scale, cx, cy, samples = 120) {
  const pts = [];
  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pts.push([cx + x * scale, cy - y * scale]);
  }
  return pts;
}
function pointsToPath(pts) {
  return pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ') + ' Z';
}
function pathLength(pts) {
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  }
  return len;
}

function HeartRing({ value, target, color, scale, cx, cy, strokeWidth }) {
  const pts = useMemo(() => heartPathPoints(scale, cx, cy), [scale, cx, cy]);
  const d = useMemo(() => pointsToPath(pts), [pts]);
  const len = useMemo(() => pathLength(pts), [pts]);
  const pct = target > 0 ? Math.min(value / target, 1) : 0;
  const offset = len * (1 - pct);

  return (
    <>
      <path d={d} fill="none" stroke="var(--pf-track)" strokeWidth={strokeWidth} strokeLinecap="round" />
      <path
        d={d} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round"
        strokeDasharray={len} strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset .9s cubic-bezier(.4,0,.2,1)', filter: `drop-shadow(0 0 5px ${color}88)` }}
      />
    </>
  );
}

function HeartWidget({ workouts, workoutsTarget, minutes, minutesTarget, calories, caloriesTarget }) {
  // three nested hearts, outer -> inner, matching the screenshot's nested-ring read order
  const rings = [
    { value: workouts, target: workoutsTarget, color: '#a3e635', scale: 6.0, stroke: 7, label: 'Workouts' },
    { value: minutes, target: minutesTarget, color: '#67e8f9', scale: 4.85, stroke: 7, label: 'Minutes' },
    { value: calories, target: caloriesTarget, color: '#c084fc', scale: 3.7, stroke: 7, label: 'Calories' },
  ];
  const cx = 110, cy = 112;

  return (
    <div className="pf-heart-wrap">
      <div className="pf-heart-svg-box">
        <svg viewBox="0 0 220 220" width="220" height="220">
          {rings.map((r, i) => (
            <HeartRing key={i} value={r.value} target={r.target} color={r.color} scale={r.scale} cx={cx} cy={cy} strokeWidth={r.stroke} />
          ))}
        </svg>
        <div className="pf-heart-center">
          <span className="pf-heart-center-val">{workouts}</span>
          <span className="pf-heart-center-label">WORKOUTS</span>
        </div>
      </div>
      <div className="pf-heart-legend">
        {rings.map((r, i) => (
          <div className="pf-heart-legend-item" key={i}>
            <span className="pf-heart-dot" style={{ background: r.color, color: r.color }} />
            <span className="pf-heart-legend-val">{r.value}</span>
            <span className="pf-heart-legend-name">/{r.target} {r.label.toLowerCase()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Vitals pill (Image 2 styled) ──
   Now tappable: clicking a pill opens Edit Profile and focuses the
   matching field, since "tap an empty stat to fill it in" is the
   expectation a person reasonably brings to a stat tile like this. */
function VitalPill({ icon, color, label, value, pct, hasData, onActivate, fieldRef }) {
  return (
    <button
      type="button"
      className="pf-vital-pill"
      style={{ '--pf-vital-color': color }}
      onClick={onActivate}
      aria-label={hasData ? `Edit ${label}: ${value}` : `Add ${label}`}
    >
      <div className="pf-vital-fill-track">
        <div
          className={`pf-vital-fill ${pct >= 100 ? 'is-full' : ''}`}
          style={{ height: hasData ? `${Math.max(pct, 6)}%` : '4%', background: `linear-gradient(180deg, ${color}, ${color}aa)` }}
        />
        <div className="pf-vital-icon-badge">{icon}</div>
      </div>
      <span className="pf-vital-label">{label}</span>
      {hasData
        ? <span className="pf-vital-value">{value}</span>
        : <span className="pf-vital-empty-note">Tap to add</span>}
    </button>
  );
}

/* ── month heatmap (Mon-first grid, color-graded by session count) ──
   Same shape Progress.jsx's session calendar would use, but a calendar
   GRID for the month rather than a 7-day strip — genuinely new here,
   not a duplicate of Progress.jsx's "This week" strip. */
function buildMonthHeatmap(sessions, monthOffset = 0) {
  const today = new Date();
  const viewDate = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const countsByDay = {};
  sessions.forEach((s) => {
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
      key, day,
      count: countsByDay[key] || 0,
      isToday: d.toDateString() === today.toDateString(),
    });
  }

  return { cells, label: viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) };
}

function sessionHeatColor(count) {
  if (!count) return null;
  if (count === 1) return '#7C3AED55';
  if (count === 2) return '#7C3AED99';
  return '#7C3AED';
}

/* ── reminder calendar: which of the next 14 days have an active reminder
   scheduled, distinct concept from the session-training heatmap above ── */
function buildReminderCalendar(reminders) {
  const days = [];
  const activeCount = reminders.filter((r) => r.enabled).length;
  for (let i = 0; i < 14; i++) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + i);
    days.push({
      key: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2),
      num: d.getDate(),
      isToday: i === 0,
      reminderCount: activeCount, // daily reminders repeat every day in this simple model
    });
  }
  return days;
}

function MiniGauge({ value, max = 40, size = 96, stroke = 10 }) {
  // semicircular gauge for BMI — zones drawn as colored arcs underneath,
  // a needle-style progress arc on top shows the actual value.
  const r = (size - stroke) / 2;
  const cx = size / 2, cy = size / 2 + 4;
  const startAngle = Math.PI; // left
  const endAngle = 0; // right
  const pct = Math.max(0, Math.min(1, value / max));
  const angle = startAngle - pct * (startAngle - endAngle);

  const polarToCartesian = (a) => [cx + r * Math.cos(a), cy - r * Math.sin(a)];
  const [sx, sy] = polarToCartesian(startAngle);
  const [ex, ey] = polarToCartesian(angle);

  const zones = [
    { from: 0, to: 18.5, color: '#67e8f9' },   // under
    { from: 18.5, to: 25, color: '#34d399' },  // healthy
    { from: 25, to: 30, color: '#fbbf24' },    // over
    { from: 30, to: 40, color: '#fca5a5' },    // obese
  ];

  return (
    <svg width={size} height={size / 2 + 14} viewBox={`0 0 ${size} ${size / 2 + 14}`}>
      {zones.map((z, i) => {
        const a1 = startAngle - (z.from / max) * (startAngle - endAngle);
        const a2 = startAngle - (z.to / max) * (startAngle - endAngle);
        const [x1, y1] = polarToCartesian(a1);
        const [x2, y2] = polarToCartesian(a2);
        return (
          <path
            key={i}
            d={`M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`}
            fill="none" stroke={z.color} strokeWidth={stroke} strokeOpacity={0.35} strokeLinecap="butt"
          />
        );
      })}
      <path
        d={`M ${sx} ${sy} A ${r} ${r} 0 0 1 ${ex} ${ey}`}
        fill="none" stroke="var(--pf-purple-solid)" strokeWidth={stroke} strokeLinecap="round"
        style={{ filter: 'drop-shadow(0 0 5px rgba(124,58,237,0.6))', transition: 'all .6s ease' }}
      />
      <circle cx={cx} cy={cy} r={3.5} fill="var(--pf-text)" />
    </svg>
  );
}

export default function Profile() {
  const { dark, toggleTheme } = useTheme();
  const themeName = dark ? 'dark' : 'light';
  const storedUser = getStoredUser();

  const [stats, setStats] = useState(null);
  const [goal, setGoal] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [monthOffset, setMonthOffset] = useState(0);
  const [weightHistory, setWeightHistory] = useState(() => loadLocal('lumafit_weight_history', []));

  const [avatarUrl, setAvatarUrl] = useState(storedUser?.avatarUrl || null);
  const [avatarSheetOpen, setAvatarSheetOpen] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const [profileMeta, setProfileMeta] = useState(() => loadLocal('lumafit_profile_meta', {
    gender: '', heightCm: '', weightKg: '', dob: '', activityLevel: '',
  }));
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState(profileMeta);
  const [savingProfile, setSavingProfile] = useState(false);

  const [toast, setToast] = useState(null); // { msg, type }
  const toastTimerRef = useRef(null);

  const [reminders, setReminders] = useState(() => loadLocal('lumafit_reminders', []));
  const [remindersLoading, setRemindersLoading] = useState(true);
  const [addingReminder, setAddingReminder] = useState(false);
  const [firingId, setFiringId] = useState(null);
  const [notifPermission, setNotifPermission] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const timersRef = useRef({}); // id -> timeout handle

  // ── water intake — same backend contract as Progress.jsx ──
  const [water, setWater] = useState({ glasses: 0 });
  const [waterBusy, setWaterBusy] = useState(false);

  // ── PDF report ──
  const [generatingReport, setGeneratingReport] = useState(false);
  const [reportExtra, setReportExtra] = useState({ mood: null, achievements: [] });
  const reportRef = useRef(null);

  const showToast = useCallback((msg, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ msg, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  }, []);

  /* ── load weekly stats + sessions (for heart widget + new month heatmap) ──
     same endpoints Progress.jsx uses, so the heatmap reads real training
     days instead of duplicating logic against a different data source. */
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [statsRes, goalRes, sessionsRes] = await Promise.all([
          axios.get('/api/sessions/stats', authHeaders()),
          axios.get('/api/goals/weekly', authHeaders()),
          axios.get('/api/sessions', authHeaders()).catch(() => ({ data: { sessions: [] } })),
        ]);
        if (cancelled) return;
        setStats(statsRes.data.stats);
        setGoal(goalRes.data.goal);
        setSessions(sessionsRes.data.sessions || []);
      } catch (err) {
        if (!cancelled) setLoadError(err.response?.data?.message || 'Could not load your stats.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  /* ── load reminders — try backend, fall back to localStorage silently ── */
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await axios.get('/api/reminders', authHeaders());
        if (!cancelled && Array.isArray(res.data.reminders)) {
          setReminders(res.data.reminders);
          saveLocal('lumafit_reminders', res.data.reminders);
        }
      } catch {
        // backend route unconfirmed — keep whatever was loaded from localStorage
      } finally {
        if (!cancelled) setRemindersLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  /* ── load today's water — same endpoint Progress.jsx uses, kept in its
     own effect so it can't ever block the main stats load above ── */
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await axios.get('/api/water/today', authHeaders());
        if (!cancelled && res.data?.water) setWater(res.data.water);
      } catch {
        // fails quietly — defaults to 0 glasses, same as Progress.jsx's fallback
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  /* ── schedule in-app timers for enabled reminders ── */
  useEffect(() => {
    Object.values(timersRef.current).forEach(clearTimeout);
    timersRef.current = {};

    reminders.forEach((r) => {
      if (!r.enabled || !r.time) return;
      const [h, m] = r.time.split(':').map(Number);
      const now = new Date();
      const target = new Date();
      target.setHours(h, m, 0, 0);
      if (target <= now) target.setDate(target.getDate() + 1);
      const delay = target.getTime() - now.getTime();

      timersRef.current[r.id] = setTimeout(() => {
        setFiringId(r.id);
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          try {
            new Notification('LumaFit', { body: r.label, icon: '/favicon.ico' });
          } catch { /* notification construction can fail in some embedded contexts */ }
        }
        showToast(`Reminder: ${r.label}`, 'success');
        setTimeout(() => setFiringId(null), 4000);
      }, Math.min(delay, 2 ** 31 - 1));
    });

    return () => { Object.values(timersRef.current).forEach(clearTimeout); };
  }, [reminders, showToast]);

  const requestNotifPermission = useCallback(async () => {
    if (typeof Notification === 'undefined') return;
    try {
      const perm = await Notification.requestPermission();
      setNotifPermission(perm);
    } catch { /* ignore */ }
  }, []);

  /* ── avatar handling ── */
  const handleFilePicked = useCallback(async (file) => {
    if (!file) return;
    setAvatarSheetOpen(false);
    setAvatarUploading(true);

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result;
      setAvatarUrl(base64); // optimistic preview
      try {
        const res = await axios.post('/api/users/avatar', { image: base64 }, authHeaders());
        const finalUrl = res.data?.avatarUrl || base64;
        setAvatarUrl(finalUrl);
        const u = getStoredUser();
        localStorage.setItem('lumafit_user', JSON.stringify({ ...u, avatarUrl: finalUrl }));
        showToast('Profile picture updated', 'success');
      } catch {
        // endpoint unconfirmed — keep the optimistic local preview rather than
        // rolling back, since there's nowhere "real" to roll back to yet.
        const u = getStoredUser();
        localStorage.setItem('lumafit_user', JSON.stringify({ ...u, avatarUrl: base64 }));
        showToast('Saved locally — avatar sync is pending backend setup', 'error');
      } finally {
        setAvatarUploading(false);
      }
    };
    reader.onerror = () => {
      setAvatarUploading(false);
      showToast('Could not read that image', 'error');
    };
    reader.readAsDataURL(file);
  }, [showToast]);

  const removeAvatar = useCallback(() => {
    setAvatarSheetOpen(false);
    setAvatarUrl(null);
    const u = getStoredUser();
    localStorage.setItem('lumafit_user', JSON.stringify({ ...u, avatarUrl: null }));
    showToast('Profile picture removed', 'success');
  }, [showToast]);

  /* ── edit profile form ── */
  const [focusField, setFocusField] = useState(null);
  const fieldRefs = useRef({});

  const openEdit = useCallback((fieldToFocus = null) => {
    setEditForm(profileMeta);
    setFocusField(fieldToFocus);
    setEditOpen(true);
  }, [profileMeta]);

  useEffect(() => {
    if (!editOpen || !focusField) return;
    // wait for the modal's mount/animation before focusing/scrolling
    const t = setTimeout(() => {
      const el = fieldRefs.current[focusField];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        // gender's ref points at a div wrapping buttons, not an input —
        // only real inputs (height/weight/dob) should receive keyboard focus
        if (typeof el.focus === 'function' && el.tagName === 'INPUT') el.focus();
      }
    }, 80);
    // clear the highlight after a few seconds so it doesn't linger forever
    const clearT = setTimeout(() => setFocusField(null), 2600);
    return () => { clearTimeout(t); clearTimeout(clearT); };
  }, [editOpen, focusField]);

  const logWeightIfChanged = useCallback((nextWeight, prevWeight) => {
    const w = parseFloat(nextWeight);
    if (!w || nextWeight === prevWeight) return;
    const today = new Date().toISOString().slice(0, 10);
    setWeightHistory((hist) => {
      // one entry per day — overwrite today's reading rather than stacking duplicates
      const withoutToday = hist.filter((h) => h.date !== today);
      const next = [...withoutToday, { date: today, weightKg: w }]
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(-60); // keep last 60 entries, plenty for a trend view
      saveLocal('lumafit_weight_history', next);
      return next;
    });
  }, []);

  const saveProfile = useCallback(async () => {
    setSavingProfile(true);
    const previous = profileMeta;
    setProfileMeta(editForm); // optimistic
    logWeightIfChanged(editForm.weightKg, previous.weightKg);
    try {
      await axios.patch('/api/users/me', editForm, authHeaders());
      saveLocal('lumafit_profile_meta', editForm);
      showToast('Profile updated', 'success');
      setEditOpen(false);
    } catch {
      // endpoint unconfirmed — keep optimistic value locally rather than
      // rolling back entirely, but be honest that it hasn't synced.
      saveLocal('lumafit_profile_meta', editForm);
      showToast('Saved on this device — will sync once backend is ready', 'error');
      setEditOpen(false);
    } finally {
      setSavingProfile(false);
    }
  }, [editForm, profileMeta, showToast, logWeightIfChanged]);

  /* ── reminders CRUD (optimistic, localStorage-backed) ── */
  const persistReminders = useCallback((next) => {
    setReminders(next);
    saveLocal('lumafit_reminders', next);
  }, []);

  const addReminder = useCallback(async (preset) => {
    const tempId = `local-${Date.now()}`;
    const draft = {
      id: tempId, label: preset.label, time: '08:00', enabled: true,
      iconColor: preset.color, iconKey: preset.label,
    };
    const next = [...reminders, draft];
    persistReminders(next);
    setAddingReminder(false);
    try {
      const res = await axios.post('/api/reminders', draft, authHeaders());
      if (res.data?.reminder) {
        persistReminders(next.map(r => r.id === tempId ? res.data.reminder : r));
      }
    } catch {
      // keep the locally-created reminder — backend route unconfirmed
    }
  }, [reminders, persistReminders]);

  const toggleReminder = useCallback(async (id) => {
    const next = reminders.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r);
    persistReminders(next);
    try {
      const r = next.find(x => x.id === id);
      await axios.patch(`/api/reminders/${id}`, { enabled: r.enabled }, authHeaders());
    } catch { /* optimistic state already applied; unconfirmed endpoint */ }
  }, [reminders, persistReminders]);

  const updateReminderTime = useCallback(async (id, time) => {
    const next = reminders.map(r => r.id === id ? { ...r, time } : r);
    persistReminders(next);
    try {
      await axios.patch(`/api/reminders/${id}`, { time }, authHeaders());
    } catch { /* unconfirmed endpoint */ }
  }, [reminders, persistReminders]);

  const deleteReminder = useCallback(async (id) => {
    const previous = reminders;
    persistReminders(reminders.filter(r => r.id !== id));
    try {
      await axios.delete(`/api/reminders/${id}`, authHeaders());
    } catch {
      // rollback only if it's clearly a real server rejection vs. unconfirmed route 404 —
      // we keep deletion optimistic either way since it's a local-first feature for now
    }
  }, [reminders, persistReminders]);

  /* ── water controls — same shared endpoint pair as Progress.jsx ── */
  const adjustWater = useCallback(async (delta) => {
    setWaterBusy(true);
    setWater((w) => ({ ...w, glasses: Math.max(0, (w.glasses || 0) + delta) }));
    try {
      const url = delta > 0 ? '/api/water/add' : '/api/water/remove';
      const res = await axios.post(url, {}, authHeaders());
      setWater(res.data.water);
    } catch {
      // keep the optimistic value — same shared, possibly-unconfirmed endpoint
    } finally {
      setWaterBusy(false);
    }
  }, []);

  const weeklyWorkouts = stats?.weekly?.workoutsDone ?? 0;
  const weeklyMinutes = stats?.weekly?.minutesTrained ?? 0;
  const weeklyCalories = stats?.weekly?.caloriesBurned ?? 0;
  const hasGoal = goal && !goal.isDefault;

  const bmi = useMemo(() => {
    const h = parseFloat(profileMeta.heightCm);
    const w = parseFloat(profileMeta.weightKg);
    if (!h || !w) return null;
    const m = h / 100;
    return +(w / (m * m)).toFixed(1);
  }, [profileMeta.heightCm, profileMeta.weightKg]);

  const age = useMemo(() => {
    if (!profileMeta.dob) return null;
    const d = new Date(profileMeta.dob);
    if (Number.isNaN(d.getTime())) return null;
    const diff = Date.now() - d.getTime();
    return Math.floor(diff / (365.25 * 24 * 3600 * 1000));
  }, [profileMeta.dob]);

  const heatmap = useMemo(() => buildMonthHeatmap(sessions, monthOffset), [sessions, monthOffset]);
  // report always uses the CURRENT month, independent of whatever month the
  // user has navigated to on-page via monthOffset
  const reportHeatmap = useMemo(() => buildMonthHeatmap(sessions, 0), [sessions]);
  const categoryBreakdown = useMemo(() => buildCategoryBreakdown(sessions), [sessions]);
  const weeklyBarData = useMemo(() => buildWeeklyBarData(sessions), [sessions]);
  const reminderCal = useMemo(() => buildReminderCalendar(reminders), [reminders]);
  const weightChartData = useMemo(
    () => weightHistory.map((w) => ({
      ...w,
      label: new Date(w.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
    })),
    [weightHistory]
  );
  const bmiZoneLabel = useMemo(() => {
    if (!bmi) return null;
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Healthy';
    if (bmi < 30) return 'Overweight';
    return 'Obese';
  }, [bmi]);

  /* ── PDF report generation ──
     Pulls in mood + achievements on demand (same endpoints Progress.jsx
     already uses), waits a tick for the off-screen report DOM to render
     with fresh data, then rasterizes it with html2canvas and pages it
     into a PDF with jsPDF. */
  const generateReport = useCallback(async () => {
    setGeneratingReport(true);
    try {
      const [moodRes, achRes] = await Promise.all([
        axios.get('/api/mood/today', authHeaders()).catch(() => ({ data: { mood: null } })),
        axios.get('/api/achievements', authHeaders()).catch(() => ({ data: { achievements: [] } })),
      ]);
      setReportExtra({
        mood: moodRes.data.mood?.mood || null,
        achievements: achRes.data.achievements || [],
      });

      // let the off-screen report re-render with the fresh mood/achievements before capture
      await new Promise((resolve) => setTimeout(resolve, 120));

      const container = reportRef.current;
      if (!container) throw new Error('Report template not ready');
      const pageNodes = container.querySelectorAll('.pf-report-page');
      if (!pageNodes.length) throw new Error('No report pages found');

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidthMm = pdf.internal.pageSize.getWidth();
      const pageHeightMm = pdf.internal.pageSize.getHeight();

      // each .pf-report-page is pre-sized to an A4 ratio, so it's captured and
      // dropped onto its own PDF page whole — nothing gets sliced mid-chart
      for (let i = 0; i < pageNodes.length; i++) {
        const canvas = await html2canvas(pageNodes[i], {
          scale: 2,
          backgroundColor: '#08080f',
          useCORS: true,
        });
        const imgData = canvas.toDataURL('image/png');
        const imgHeightMm = (canvas.height * pageWidthMm) / canvas.width;
        if (i > 0) pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, 0, pageWidthMm, Math.min(imgHeightMm, pageHeightMm));
      }

      const safeName = (storedUser?.name || 'athlete').toLowerCase().replace(/\s+/g, '-');
      const dateStr = new Date().toISOString().slice(0, 10);
      pdf.save(`lumafit-report-${safeName}-${dateStr}.pdf`);
      showToast('Report downloaded', 'success');
    } catch {
      showToast('Could not generate the report — try again', 'error');
    } finally {
      setGeneratingReport(false);
    }
  }, [storedUser, showToast]);

  if (loading) {
    return (
      <>
        <style>{css}</style>
        <div style={{ display: 'flex', minHeight: '100vh' }}>
          <Sidebar />
          <div className="pf-root" data-theme={themeName}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', color: 'var(--pf-text-dimmer)', gap: 10 }}>
              <Loader2 size={18} className="pf-avatar-spin" /> Loading your profile…
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{css}</style>
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar />
        <div className="pf-root" data-theme={themeName}>

          <div className="pf-header">
            <div>
              <span className="pf-eyebrow">YOUR PROFILE</span>
              <h1 className="pf-title">This is you, in training.</h1>
              <p className="pf-sub">Manage your details, vitals, and the nudges that keep you on track.</p>
            </div>
            <button className="pf-report-btn" onClick={generateReport} disabled={generatingReport} type="button">
              {generatingReport ? <Loader2 size={15} className="pf-avatar-spin" /> : <Download size={15} />}
              {generatingReport ? 'Preparing report…' : 'Download report'}
            </button>
          </div>

          {loadError && (
            <div className="pf-perm-banner" style={{ marginBottom: 18 }}>
              <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{loadError} Your weekly stats may be incomplete on this page.</span>
            </div>
          )}

          {/* ── HERO ── */}
          <div className="pf-hero">
            <div className="pf-avatar-wrap">
              <div className="pf-avatar">
                {avatarUploading
                  ? <Loader2 size={26} className="pf-avatar-spin" />
                  : avatarUrl
                    ? <img src={avatarUrl} alt="Profile" />
                    : initials(storedUser?.name || storedUser?.email)}
              </div>
              <button className="pf-avatar-edit" onClick={() => setAvatarSheetOpen(true)} aria-label="Change profile picture" type="button">
                <Camera size={15} />
              </button>
            </div>

            <div className="pf-hero-info">
              <div className="pf-hero-name">{storedUser?.name || 'Athlete'}</div>
              <div className="pf-hero-email">{storedUser?.email || 'No email on file'}</div>
              <div className="pf-hero-tags">
                {age && <span className="pf-tag"><Cake size={11} /> {age} yrs</span>}
                {bmi && <span className="pf-tag"><Activity size={11} /> BMI {bmi}</span>}
                {profileMeta.activityLevel && (
                  <span className="pf-tag"><Sparkles size={11} /> {ACTIVITY_LEVELS.find(a => a.id === profileMeta.activityLevel)?.label}</span>
                )}
                {stats?.activeStreak > 0 && <span className="pf-tag"><Flame size={11} /> {stats.activeStreak}d streak</span>}
              </div>
            </div>

            <button className="pf-edit-btn" onClick={() => openEdit()} type="button">
              <Pencil size={14} /> Edit profile
            </button>
          </div>

          {/* ── HEART WIDGET + VITALS ── */}
          <div className="pf-grid2">
            <div className="pf-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div className="pf-panel-head" style={{ width: '100%' }}>
                <span className="pf-panel-title"><Activity size={15} color="#a78bfa" /> Weekly activity</span>
                <span className="pf-panel-sub">{hasGoal ? 'vs. your goal' : 'no goal set'}</span>
              </div>
              <HeartWidget
                workouts={weeklyWorkouts} workoutsTarget={hasGoal ? goal.targetWorkouts : Math.max(weeklyWorkouts, 5)}
                minutes={weeklyMinutes} minutesTarget={hasGoal ? goal.targetMinutes : Math.max(weeklyMinutes, 150)}
                calories={weeklyCalories} caloriesTarget={hasGoal ? goal.targetCalories : Math.max(weeklyCalories, 2000)}
              />
              {!hasGoal && (
                <p className="pf-form-hint" style={{ width: '100%', marginTop: 18, textAlign: 'center' }}>
                  No weekly goal set yet — showing progress against a placeholder target. Set real targets from Edit Profile or the Progress page.
                </p>
              )}
            </div>

            <div className="pf-panel">
              <div className="pf-panel-head">
                <span className="pf-panel-title"><Ruler size={15} color="#67e8f9" /> Vitals</span>
                <span className="pf-panel-sub">From your profile</span>
              </div>
              <div className="pf-vitals-row">
                <VitalPill
                  icon={<Ruler size={11} color="#67e8f9" />} color="#06B6D4" label="Height"
                  value={profileMeta.heightCm ? `${profileMeta.heightCm} cm` : ''}
                  pct={profileMeta.heightCm ? Math.min(100, (profileMeta.heightCm / 220) * 100) : 0}
                  hasData={!!profileMeta.heightCm}
                  onActivate={() => openEdit('heightCm')}
                />
                <VitalPill
                  icon={<Weight size={11} color="#fb923c" />} color="#F97316" label="Weight"
                  value={profileMeta.weightKg ? `${profileMeta.weightKg} kg` : ''}
                  pct={profileMeta.weightKg ? Math.min(100, (profileMeta.weightKg / 150) * 100) : 0}
                  hasData={!!profileMeta.weightKg}
                  onActivate={() => openEdit('weightKg')}
                />
                <VitalPill
                  icon={<Activity size={11} color="#c084fc" />} color="#a78bfa" label="BMI"
                  value={bmi ?? ''}
                  pct={bmi ? Math.min(100, (bmi / 35) * 100) : 0}
                  hasData={!!bmi}
                  onActivate={() => openEdit('heightCm')}
                />
                <VitalPill
                  icon={<Cake size={11} color="#fca5a5" />} color="#EF4444" label="Age"
                  value={age ? `${age} yrs` : ''}
                  pct={age ? Math.min(100, (age / 80) * 100) : 0}
                  hasData={!!age}
                  onActivate={() => openEdit('dob')}
                />
                <VitalPill
                  icon={<UserIcon size={11} color="#34d399" />} color="#34d399" label="Gender"
                  value={profileMeta.gender || ''}
                  pct={profileMeta.gender ? 60 : 0}
                  hasData={!!profileMeta.gender}
                  onActivate={() => openEdit('gender')}
                />
              </div>
              <p className="pf-form-hint" style={{ marginTop: 4 }}>
                For full body metrics — BMR, TDEE, body fat %, and ideal weight range — visit Health Hub.
              </p>
            </div>
          </div>

          {/* ── MONTH HEATMAP (compact) ── */}
          <div className="pf-panel" style={{ marginBottom: 18 }}>
            <div className="pf-panel-head">
              <span className="pf-panel-title"><CalendarDays size={15} color="#a78bfa" /> {heatmap.label}</span>
              <div className="pf-heatmap-nav">
                <button type="button" onClick={() => setMonthOffset((m) => m - 1)} aria-label="Previous month">
                  <ChevronLeft size={14} />
                </button>
                <button
                  type="button" onClick={() => setMonthOffset((m) => Math.min(0, m + 1))}
                  disabled={monthOffset >= 0} aria-label="Next month"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
            <div className="pf-heatmap-grid-wrap">
              <div className="pf-heatmap-dow">
                {DAY_ABBR.map((d) => <span key={d}>{d}</span>)}
              </div>
              <div className="pf-heatmap-grid">
                {heatmap.cells.map((cell, i) => {
                  if (!cell) return <div key={i} className="pf-heatmap-cell pf-empty-cell" />;
                  const bg = sessionHeatColor(cell.count);
                  return (
                    <div
                      key={cell.key}
                      className={`pf-heatmap-cell ${cell.count ? 'pf-has-session' : ''} ${cell.isToday ? 'pf-today-cell' : ''}`}
                      style={bg ? { background: bg } : undefined}
                      title={cell.count ? `${cell.count} session${cell.count === 1 ? '' : 's'}` : 'No sessions'}
                    >
                      {cell.day}
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="pf-heatmap-legend">
              <span>Less</span>
              <span className="pf-heatmap-legend-swatch" style={{ background: 'var(--pf-track)' }} />
              <span className="pf-heatmap-legend-swatch" style={{ background: '#7C3AED55' }} />
              <span className="pf-heatmap-legend-swatch" style={{ background: '#7C3AED99' }} />
              <span className="pf-heatmap-legend-swatch" style={{ background: '#7C3AED' }} />
              <span>More</span>
            </div>
          </div>

          {/* ── BMI GAUGE + WEIGHT TREND ── */}
          <div className="pf-grid2">
            <div className="pf-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div className="pf-panel-head" style={{ width: '100%' }}>
                <span className="pf-panel-title"><Activity size={15} color="#a78bfa" /> BMI gauge</span>
              </div>
              {bmi ? (
                <div className="pf-bmi-gauge-wrap">
                  <MiniGauge value={bmi} />
                  <span className="pf-bmi-gauge-val">{bmi}</span>
                  <span className="pf-bmi-gauge-zone">{bmiZoneLabel}</span>
                </div>
              ) : (
                <div className="pf-weight-empty">
                  <Activity size={20} color="var(--pf-text-faint)" />
                  Add your height and weight to see your BMI gauge.
                </div>
              )}
            </div>

            <div className="pf-panel">
              <div className="pf-panel-head">
                <span className="pf-panel-title"><TrendingUp size={15} color="#fb923c" /> Weight trend</span>
                <span className="pf-panel-sub">{weightChartData.length} logged</span>
              </div>
              {weightChartData.length < 2 ? (
                <div className="pf-weight-empty">
                  <TrendingUp size={20} color="var(--pf-text-faint)" />
                  Update your weight in Edit Profile a couple of times to start a trend line.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={150}>
                  <LineChart data={weightChartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--pf-border-soft)" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: 'var(--pf-text-dimmer)', fontSize: 10 }} axisLine={false} tickLine={false} interval={Math.max(0, Math.floor(weightChartData.length / 5))} />
                    <YAxis tick={{ fill: 'var(--pf-text-dimmer)', fontSize: 10 }} axisLine={false} tickLine={false} width={32} domain={['auto', 'auto']} />
                    <Tooltip
                      contentStyle={{ background: 'var(--pf-modal-bg)', border: '1px solid var(--pf-border-soft)', borderRadius: 10, fontSize: 12 }}
                      labelStyle={{ color: 'var(--pf-text)', fontWeight: 700 }}
                      formatter={(v) => [`${v} kg`, 'Weight']}
                    />
                    <Line type="monotone" dataKey="weightKg" stroke="#fb923c" strokeWidth={2.5} dot={{ r: 3, fill: '#fb923c' }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* ── WATER INTAKE (mirrors Progress.jsx, shared endpoints) ── */}
          <div className="pf-panel" style={{ marginBottom: 18 }}>
            <div className="pf-panel-head">
              <span className="pf-panel-title"><Droplet size={15} color="#38bdf8" /> Water intake</span>
              <span className="pf-panel-sub">Goal: {WATER_TARGET} glasses/day</span>
            </div>
            <div className="pf-water-body">
              <div className="pf-water-glass">
                <div
                  className="pf-water-fill"
                  style={{ height: `${Math.min(100, Math.round((water.glasses / WATER_TARGET) * 100))}%` }}
                />
              </div>
              <div className="pf-water-info">
                <div className="pf-water-count">
                  {water.glasses} <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--pf-text-dimmer)' }}>glasses today</span>
                </div>
                <div className="pf-water-controls">
                  <button className="pf-water-btn" onClick={() => adjustWater(-1)} disabled={waterBusy || water.glasses <= 0} aria-label="Remove a glass" type="button">
                    <Minus size={14} />
                  </button>
                  <button className="pf-water-btn" onClick={() => adjustWater(1)} disabled={waterBusy} aria-label="Add a glass" type="button">
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* ── REMINDERS ── */}
          <div className="pf-panel" style={{ marginBottom: 18 }}>
            <div className="pf-panel-head">
              <span className="pf-panel-title"><BellRing size={15} color="#fbbf24" /> Reminders</span>
              <span className="pf-panel-sub">{reminders.filter(r => r.enabled).length} active</span>
            </div>

            {reminders.some((r) => r.enabled) && (
              <div className="pf-remcal-row" style={{ marginBottom: 18 }}>
                {reminderCal.map((d) => (
                  <div key={d.key} className={`pf-remcal-day ${d.isToday ? 'pf-remcal-today' : ''}`}>
                    <span>{d.label}</span>
                    <span className="pf-remcal-num">{d.num}</span>
                    <div className="pf-remcal-dot-row">
                      {Array.from({ length: Math.min(d.reminderCount, 3) }).map((_, i) => (
                        <span key={i} className="pf-remcal-dot" />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {notifPermission === 'default' && (
              <div className="pf-perm-banner">
                <Bell size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                <span style={{ flex: 1 }}>Allow notifications to get reminders even when this tab isn't focused.</span>
                <button onClick={requestNotifPermission} type="button">Enable</button>
              </div>
            )}
            {notifPermission === 'denied' && (
              <div className="pf-perm-banner">
                <BellOff size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>Notifications are blocked in your browser. In-app reminders will still show as a toast while this tab is open.</span>
              </div>
            )}

            {remindersLoading ? (
              <div className="pf-rem-empty">Loading reminders…</div>
            ) : reminders.length === 0 ? (
              <div className="pf-rem-empty">No reminders yet — add one below to stay on track.</div>
            ) : (
              <div className="pf-rem-list">
                {reminders.map((r) => (
                  <div key={r.id} className={`pf-rem-card ${firingId === r.id ? 'is-firing' : ''}`}>
                    <div className="pf-rem-icon" style={{ background: `${r.iconColor}22`, color: r.iconColor }}>
                      <Bell size={17} />
                    </div>
                    <div className="pf-rem-info">
                      <div className="pf-rem-label">{r.label}</div>
                      <div className="pf-rem-meta">
                        <Clock size={11} />
                        <input
                          type="time" value={r.time}
                          onChange={(e) => updateReminderTime(r.id, e.target.value)}
                          style={{
                            background: 'transparent', border: 'none', color: 'var(--pf-text-dimmer)',
                            fontFamily: 'Manrope, sans-serif', fontWeight: 600, fontSize: 11.5,
                          }}
                        />
                        daily
                      </div>
                    </div>
                    <div className="pf-rem-actions">
                      <button className={`pf-toggle-sw ${r.enabled ? 'on' : ''}`} onClick={() => toggleReminder(r.id)} type="button" aria-label="Toggle reminder">
                        <span className="pf-toggle-sw-knob" />
                      </button>
                      <button className="pf-icon-btn danger" onClick={() => deleteReminder(r.id)} type="button" aria-label="Delete reminder">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {addingReminder ? (
              <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {REMINDER_PRESETS.map((p, i) => (
                  <button
                    key={i} className="pf-sheet-opt" style={{ background: 'var(--pf-surface)', borderRadius: 12 }}
                    onClick={() => addReminder(p)} type="button"
                  >
                    <span className="pf-sheet-opt-icon" style={{ background: `${p.color}22`, color: p.color }}><p.icon size={16} /></span>
                    {p.label}
                  </button>
                ))}
                <button className="pf-btn-cancel" onClick={() => setAddingReminder(false)} type="button" style={{ marginTop: 2 }}>Cancel</button>
              </div>
            ) : (
              <button className="pf-add-rem-btn" onClick={() => setAddingReminder(true)} type="button">
                <Plus size={15} /> Add reminder
              </button>
            )}
          </div>

        </div>
      </div>

      {/* ── AVATAR PICKER SHEET ── */}
      {avatarSheetOpen && (
        <div className="pf-overlay" onClick={() => setAvatarSheetOpen(false)}>
          <div className="pf-sheet" data-theme={themeName} onClick={(e) => e.stopPropagation()}>
            <div className="pf-sheet-head">
              <span className="pf-sheet-title">Change profile picture</span>
              <button className="pf-sheet-close" onClick={() => setAvatarSheetOpen(false)} type="button" aria-label="Close">
                <X size={15} />
              </button>
            </div>

            <button className="pf-sheet-opt" onClick={() => fileInputRef.current?.click()} type="button">
              <span className="pf-sheet-opt-icon"><ImageIcon size={16} color="var(--pf-purple)" /></span>
              Choose from gallery
            </button>
            <button className="pf-sheet-opt" onClick={() => cameraInputRef.current?.click()} type="button">
              <span className="pf-sheet-opt-icon"><Camera size={16} color="var(--pf-purple)" /></span>
              Take a photo
            </button>
            {avatarUrl && (
              <button className="pf-sheet-opt danger" onClick={removeAvatar} type="button">
                <span className="pf-sheet-opt-icon"><UserCircle2 size={16} color="var(--pf-red)" /></span>
                Remove current picture
              </button>
            )}
            <p className="pf-sheet-note">
              Avatar sync to your account isn't connected on the backend yet — your picture is saved on this device for now.
            </p>

            <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={(e) => handleFilePicked(e.target.files?.[0])} />
            <input ref={cameraInputRef} type="file" accept="image/*" capture="user" hidden onChange={(e) => handleFilePicked(e.target.files?.[0])} />
          </div>
        </div>
      )}

      {/* ── EDIT PROFILE MODAL ── */}
      {editOpen && (
        <div className="pf-overlay" onClick={() => setEditOpen(false)}>
          <div className="pf-modal-card" data-theme={themeName} onClick={(e) => e.stopPropagation()}>
            <div className="pf-modal-head">
              <span className="pf-modal-title">Edit profile</span>
              <button className="pf-sheet-close" onClick={() => setEditOpen(false)} type="button" aria-label="Close">
                <X size={15} />
              </button>
            </div>

            <div className="pf-modal-body">
              <div className={`pf-form-row ${focusField === 'gender' ? 'pf-form-row-highlight' : ''}`}>
                <label className="pf-form-label"><UserIcon size={12} /> Gender</label>
                <div className="pf-gender-row" ref={(el) => (fieldRefs.current.gender = el)}>
                  {['Female', 'Male', 'Other'].map((g) => (
                    <button
                      key={g} type="button"
                      className={`pf-gender-btn ${editForm.gender === g ? 'active' : ''}`}
                      onClick={() => setEditForm(f => ({ ...f, gender: g }))}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className={`pf-form-row ${focusField === 'heightCm' ? 'pf-form-row-highlight' : ''}`}>
                <label className="pf-form-label"><Ruler size={12} /> Height</label>
                <div className="pf-unit-input-row">
                  <input
                    ref={(el) => (fieldRefs.current.heightCm = el)}
                    className="pf-form-input" type="number" placeholder="e.g. 172"
                    value={editForm.heightCm}
                    onChange={(e) => setEditForm(f => ({ ...f, heightCm: e.target.value }))}
                  />
                  <span className="pf-unit-suffix">cm</span>
                </div>
              </div>

              <div className={`pf-form-row ${focusField === 'weightKg' ? 'pf-form-row-highlight' : ''}`}>
                <label className="pf-form-label"><Weight size={12} /> Weight</label>
                <div className="pf-unit-input-row">
                  <input
                    ref={(el) => (fieldRefs.current.weightKg = el)}
                    className="pf-form-input" type="number" placeholder="e.g. 68"
                    value={editForm.weightKg}
                    onChange={(e) => setEditForm(f => ({ ...f, weightKg: e.target.value }))}
                  />
                  <span className="pf-unit-suffix">kg</span>
                </div>
              </div>

              <div className={`pf-form-row ${focusField === 'dob' ? 'pf-form-row-highlight' : ''}`}>
                <label className="pf-form-label"><Cake size={12} /> Date of birth</label>
                <input
                  ref={(el) => (fieldRefs.current.dob = el)}
                  className="pf-form-input" type="date"
                  value={editForm.dob}
                  onChange={(e) => setEditForm(f => ({ ...f, dob: e.target.value }))}
                />
              </div>

              <div className="pf-form-row">
                <label className="pf-form-label"><Activity size={12} /> Activity level</label>
                <div className="pf-activity-grid">
                  {ACTIVITY_LEVELS.map((a) => (
                    <button
                      key={a.id} type="button"
                      className={`pf-activity-btn ${editForm.activityLevel === a.id ? 'active' : ''}`}
                      onClick={() => setEditForm(f => ({ ...f, activityLevel: a.id }))}
                    >
                      <span className="pf-activity-icon"><a.icon size={14} /></span>
                      <span className="pf-activity-label">{a.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <p className="pf-form-hint">
                Gender, height, weight, and date of birth are used to calculate BMR, TDEE, and calorie targets in Health Hub. None of this is required, but estimates get more accurate the more you fill in.
              </p>
            </div>

            <div className="pf-modal-footer">
              <button className="pf-btn-cancel" onClick={() => setEditOpen(false)} type="button">Cancel</button>
              <button className="pf-btn-save" onClick={saveProfile} disabled={savingProfile} type="button">
                {savingProfile ? <Loader2 size={15} className="pf-avatar-spin" /> : <Check size={15} />}
                {savingProfile ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── TOAST ── */}
      {toast && (
        <div className={`pf-toast ${toast.type}`} data-theme={themeName}>
          {toast.type === 'error' ? <AlertCircle size={15} color="var(--pf-red)" /> : <Check size={15} color="var(--pf-green)" />}
          {toast.msg}
        </div>
      )}

      {/* ── PDF REPORT TEMPLATE (always mounted, off-screen) ──
         Two A4-proportioned pages, captured independently by generateReport
         so charts and tables are never sliced mid-element. */}
      <div className="pf-report-doc" data-theme="dark" ref={reportRef}>

        {/* ═══ PAGE 1 — overview, weekly performance, body vitals ═══ */}
        <div className="pf-report-page">
          <div className="pf-report-accent-bar" />
          <div className="pf-report-head">
            <div className="pf-report-logo">
              <div className="pf-report-logo-mark">L</div>
              <span className="pf-report-logo-text">LumaFit</span>
            </div>
            <div className="pf-report-meta">
              <strong>Fitness Report</strong><br />
              Generated {new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
          </div>

          <div className="pf-report-name">
            <div className="pf-report-name-avatar">
              {avatarUrl ? <img src={avatarUrl} alt="" /> : initials(storedUser?.name || storedUser?.email)}
            </div>
            <div>
              {storedUser?.name || 'Athlete'}
              <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--pf-text-dimmer)', marginTop: 3 }}>
                {storedUser?.email || 'No email on file'}
                {stats?.activeStreak > 0 && <span> · {stats.activeStreak}-day streak 🔥</span>}
              </div>
            </div>
          </div>

          <div className="pf-report-section">
            <div className="pf-report-section-title">Overview</div>
            <div className="pf-report-stats-grid">
              <div className="pf-report-stat">
                <div className="pf-report-stat-val">{stats?.workoutsDone ?? 0}</div>
                <div className="pf-report-stat-label">Total workouts</div>
              </div>
              <div className="pf-report-stat">
                <div className="pf-report-stat-val">{(stats?.caloriesBurned ?? 0).toLocaleString()}</div>
                <div className="pf-report-stat-label">Calories burned</div>
              </div>
              <div className="pf-report-stat">
                <div className="pf-report-stat-val">{Math.floor((stats?.timeTrained ?? 0) / 60)}m</div>
                <div className="pf-report-stat-label">Time trained</div>
              </div>
              <div className="pf-report-stat">
                <div className="pf-report-stat-val">{stats?.activeStreak ?? 0}</div>
                <div className="pf-report-stat-label">Day streak</div>
              </div>
            </div>
          </div>

          <div className="pf-report-row pf-report-section">
            <div className="pf-report-col">
              <div className="pf-report-section-title"><Activity size={12} /> This week vs. goal</div>
              <HeartWidget
                workouts={weeklyWorkouts} workoutsTarget={hasGoal ? goal.targetWorkouts : Math.max(weeklyWorkouts, 5)}
                minutes={weeklyMinutes} minutesTarget={hasGoal ? goal.targetMinutes : Math.max(weeklyMinutes, 150)}
                calories={weeklyCalories} caloriesTarget={hasGoal ? goal.targetCalories : Math.max(weeklyCalories, 2000)}
              />
            </div>
            <div className="pf-report-col">
              <div className="pf-report-section-title"><Ruler size={12} /> Body vitals</div>
              <table className="pf-report-vitals-table">
                <tbody>
                  <tr><td>Gender</td><td>{profileMeta.gender || '—'}</td></tr>
                  <tr><td>Height</td><td>{profileMeta.heightCm ? `${profileMeta.heightCm} cm` : '—'}</td></tr>
                  <tr><td>Weight</td><td>{profileMeta.weightKg ? `${profileMeta.weightKg} kg` : '—'}</td></tr>
                  <tr><td>Age</td><td>{age ? `${age} yrs` : '—'}</td></tr>
                  <tr><td>BMI</td><td>{bmi ? `${bmi} (${bmiZoneLabel})` : '—'}</td></tr>
                  <tr><td>Activity level</td><td>{ACTIVITY_LEVELS.find(a => a.id === profileMeta.activityLevel)?.label || '—'}</td></tr>
                </tbody>
              </table>
              {bmi && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 14 }}>
                  <MiniGauge value={bmi} size={84} />
                  <span style={{ fontSize: 11, color: 'var(--pf-text-dimmer)', fontWeight: 700, marginTop: -2 }}>BMI gauge</span>
                </div>
              )}
            </div>
          </div>

          <div className="pf-report-row pf-report-section">
            <div className="pf-report-col">
              <div className="pf-report-section-title"><TrendingUp size={12} /> Last 7 days — minutes trained</div>
              <ResponsiveContainer width="100%" height={140}>
                <BarChart data={weeklyBarData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--pf-border-soft)" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: 'var(--pf-text-dimmer)', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--pf-text-dimmer)', fontSize: 10 }} axisLine={false} tickLine={false} width={28} allowDecimals={false} />
                  <Bar dataKey="minutes" radius={[5, 5, 0, 0]}>
                    {weeklyBarData.map((d, i) => (
                      <Cell key={i} fill={d.isToday ? '#a78bfa' : '#7C3AED77'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="pf-report-col">
              <div className="pf-report-section-title"><TrendingUp size={12} /> Weight trend</div>
              {weightChartData.length >= 2 ? (
                <ResponsiveContainer width="100%" height={140}>
                  <LineChart data={weightChartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--pf-border-soft)" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: 'var(--pf-text-dimmer)', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: 'var(--pf-text-dimmer)', fontSize: 10 }} axisLine={false} tickLine={false} width={28} domain={['auto', 'auto']} />
                    <Line type="monotone" dataKey="weightKg" stroke="#fb923c" strokeWidth={2.5} dot={{ r: 3, fill: '#fb923c' }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="pf-report-empty">Not enough weight entries yet to chart a trend.</div>
              )}
            </div>
          </div>

          <div className="pf-report-page-num">LUMAFIT · PAGE 1 OF 2</div>
        </div>

        {/* ═══ PAGE 2 — consistency, category mix, check-in, reminders ═══ */}
        <div className="pf-report-page">
          <div className="pf-report-accent-bar" />
          <div className="pf-report-head">
            <div className="pf-report-logo">
              <div className="pf-report-logo-mark">L</div>
              <span className="pf-report-logo-text">LumaFit</span>
            </div>
            <div className="pf-report-meta">
              <strong>{storedUser?.name || 'Athlete'}</strong><br />
              {new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
          </div>

          <div className="pf-report-row pf-report-section">
            <div className="pf-report-col">
              <div className="pf-report-section-title"><CalendarDays size={12} /> {reportHeatmap.label}</div>
              <div className="pf-report-heatmap-grid">
                {reportHeatmap.cells.map((cell, i) => cell ? (
                  <div
                    key={cell.key}
                    className="pf-report-heatmap-cell"
                    style={sessionHeatColor(cell.count) ? { background: sessionHeatColor(cell.count), color: '#fff' } : undefined}
                  >
                    {cell.day}
                  </div>
                ) : <div key={i} className="pf-report-heatmap-cell" style={{ background: 'transparent' }} />)}
              </div>
            </div>
            <div className="pf-report-col">
              <div className="pf-report-section-title"><Dumbbell size={12} /> Category split</div>
              {categoryBreakdown.length ? (
                <div className="pf-report-donut-wrap">
                  <ResponsiveContainer width={110} height={110}>
                    <PieChart>
                      <Pie
                        data={categoryBreakdown} dataKey="value" nameKey="name"
                        innerRadius={32} outerRadius={50} paddingAngle={2} stroke="none"
                      >
                        {categoryBreakdown.map((c, i) => <Cell key={i} fill={c.color} />)}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pf-report-donut-legend">
                    {categoryBreakdown.map((c) => (
                      <div className="pf-report-donut-legend-item" key={c.name}>
                        <span className="pf-report-donut-dot" style={{ background: c.color }} />
                        {c.name} <strong style={{ marginLeft: 'auto' }}>{c.pct}%</strong>
                      </div>
                    ))}
                  </div>
                </div>
              ) : <div className="pf-report-empty">No sessions logged yet.</div>}
            </div>
          </div>

          <div className="pf-report-section">
            <div className="pf-report-section-title"><Sparkles size={12} /> Today's check-in</div>
            <div className="pf-report-checkin-grid">
              <div className="pf-report-checkin-card">
                <div className="pf-report-checkin-label">Mood</div>
                <div className="pf-report-checkin-val">{reportExtra.mood ? (MOOD_LABELS[reportExtra.mood] || reportExtra.mood) : 'Not logged'}</div>
              </div>
              <div className="pf-report-checkin-card">
                <div className="pf-report-checkin-label">Water intake</div>
                <div className="pf-report-checkin-val">{water.glasses} / {WATER_TARGET} glasses</div>
              </div>
            </div>
          </div>

          <div className="pf-report-section">
            <div className="pf-report-section-title"><Flame size={12} /> Achievements</div>
            {reportExtra.achievements.filter(a => a.unlocked).length ? (
              <div className="pf-report-ach-list">
                {reportExtra.achievements.filter(a => a.unlocked).map((a) => (
                  <span className="pf-report-ach-badge" key={a.id}>{a.label}</span>
                ))}
              </div>
            ) : <div className="pf-report-empty">No achievements unlocked yet.</div>}
          </div>

          <div className="pf-report-section">
            <div className="pf-report-section-title"><BellRing size={12} /> Active reminders</div>
            {reminders.filter(r => r.enabled).length ? reminders.filter(r => r.enabled).map((r) => (
              <div key={r.id} style={{ fontSize: 13, marginBottom: 6, color: 'var(--pf-text)' }}>• {r.label} — daily at {r.time}</div>
            )) : <div className="pf-report-empty">No active reminders.</div>}
          </div>

          <div className="pf-report-footer">Generated by LumaFit · reflects your data as of {new Date().toLocaleDateString()}</div>
          <div className="pf-report-page-num">LUMAFIT · PAGE 2 OF 2</div>
        </div>

      </div>
    </>
  );
}