/**
 * ════════════════════════════════════════════════════════════════
 *  HealthHub.jsx  →  src/pages/HealthHub.jsx
 * ════════════════════════════════════════════════════════════════
 *
 *  STRUCTURE: a 3-step flow —
 *    Step 1  Your details   → Q&A: sex/age/height/weight/activity/goal
 *    Step 2  Your numbers    → BMI/BMR/TDEE/body fat with plain-language
 *                              explainers (click the ⓘ icons)
 *    Step 3  AI suggestions  → one action generates a diet plan (via your
 *                              real AI coach route) AND mixes real exercises
 *                              from all 4 categories, both driven by Step 1.
 *
 *  CONFIRMED ENDPOINTS (matching your actual files):
 *
 *  1. GET /api/exercises/:category   (cardio | strength | yoga | hiit)
 *     Your real route, response shape: { success, category, count, exercises }.
 *     This file fetches all 4 categories in parallel and merges them
 *     client-side for the "mix of all" suggestion logic.
 *
 *  2. POST /api/chat   (same route AiCoachWidget.jsx uses)
 *     Your backend only reads the LAST message's `content` and applies
 *     its own system prompt server-side — any `system` field sent from
 *     the client is ignored. So the full diet-plan instructions,
 *     including "respond with JSON only," are packed into one user-turn
 *     string. The underlying model (gpt-3.5-turbo via OpenRouter)
 *     sometimes wraps JSON in markdown fences or adds a stray sentence
 *     despite instructions — the parser strips fences and slices from
 *     the first `{` to the last `}` to tolerate that.
 *
 *  3. MEAL PHOTOS — TheMealDB (themealdb.com), free, keyless, real recipe
 *     photos searchable by ingredient: filter.php?i=<ingredient>. The
 *     free tier only supports ONE ingredient per call (multi-ingredient
 *     filtering is a paid feature), so a small keyword list below pulls
 *     the single most "searchable" food noun out of each AI-generated
 *     meal's item list and looks up a real matching recipe photo + name.
 *     This is a genuine, relevant photo search — not a placeholder —
 *     but it's still a best-effort single-keyword match, so the photo
 *     may show a different specific dish than the AI's exact wording;
 *     the text ingredient list is always the source of truth. If the
 *     fetch fails, fails to match, or times out, the card falls back
 *     to a clean icon tile so the UI never looks broken.
 *     Per TheMealDB's terms: the test key "1" is fine for development/
 *     personal projects; a paid supporter key is required before
 *     shipping publicly on an app store.
 *
 *  Everything else (BMI / BMR / TDEE / body fat) is computed entirely
 *  client-side from the Step 1 answers — no backend calls involved.
 * ════════════════════════════════════════════════════════════════
 */

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useTheme } from '../context/ThemeContext';
import {
  Sun, Moon, Activity, Scale, Flame, Ruler, Target,
  Dumbbell, Heart, Wind, Zap, Sparkles, ChevronRight, ChevronLeft,
  AlertCircle, RotateCcw, Loader2, UtensilsCrossed, Info, Clock, Check,
  TrendingUp, Salad,
} from 'lucide-react';

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Bebas+Neue&display=swap');

  /* ════════════════════════════════════════
     THEME TOKENS — same convention as Progress.jsx (.pr-*)
     ════════════════════════════════════════ */

  .hh-root[data-theme="dark"] {
    --hh-bg-grad-1: #08080f;
    --hh-bg-grad-2: #0f0f1e;
    --hh-text: #ffffff;
    --hh-text-dim: rgba(255,255,255,0.48);
    --hh-text-dimmer: rgba(255,255,255,0.32);
    --hh-text-faint: rgba(255,255,255,0.18);

    --hh-surface: rgba(255,255,255,0.045);
    --hh-surface-hover: rgba(255,255,255,0.08);
    --hh-surface-2: rgba(255,255,255,0.03);
    --hh-surface-2-hover: rgba(255,255,255,0.055);
    --hh-border: rgba(167,139,250,0.22);
    --hh-border-hover: rgba(167,139,250,0.45);
    --hh-border-soft: rgba(255,255,255,0.09);
    --hh-track: rgba(255,255,255,0.09);

    --hh-purple: #a78bfa;
    --hh-purple-solid: #7C3AED;
    --hh-orange: #fb923c;
    --hh-orange-solid: #F97316;
    --hh-cyan: #67e8f9;
    --hh-cyan-solid: #06B6D4;
    --hh-red: #fca5a5;
    --hh-red-solid: #EF4444;
    --hh-green: #6ee7b7;
    --hh-green-solid: #10B981;
    --hh-amber: #fbbf24;

    --hh-shadow: 0 12px 40px rgba(0,0,0,0.45);
    --hh-input-bg: rgba(255,255,255,0.05);
    --hh-input-border: rgba(255,255,255,0.1);
    --hh-card-glow: 0 0 0 1px rgba(167,139,250,0.08);
  }

  .hh-root[data-theme="light"] {
    --hh-bg-grad-1: #f4f1fb;
    --hh-bg-grad-2: #eef0fb;
    --hh-text: #181226;
    --hh-text-dim: rgba(24,18,38,0.58);
    --hh-text-dimmer: rgba(24,18,38,0.42);
    --hh-text-faint: rgba(24,18,38,0.28);

    --hh-surface: rgba(124,58,237,0.055);
    --hh-surface-hover: rgba(124,58,237,0.1);
    --hh-surface-2: rgba(124,58,237,0.04);
    --hh-surface-2-hover: rgba(124,58,237,0.075);
    --hh-border: rgba(124,58,237,0.22);
    --hh-border-hover: rgba(124,58,237,0.42);
    --hh-border-soft: rgba(24,18,38,0.1);
    --hh-track: rgba(24,18,38,0.08);

    --hh-purple: #7C3AED;
    --hh-purple-solid: #6D28D9;
    --hh-orange: #ea580c;
    --hh-orange-solid: #F97316;
    --hh-cyan: #0891b2;
    --hh-cyan-solid: #06B6D4;
    --hh-red: #dc2626;
    --hh-red-solid: #EF4444;
    --hh-green: #059669;
    --hh-green-solid: #10B981;
    --hh-amber: #d97706;

    --hh-shadow: 0 12px 36px rgba(124,58,237,0.12);
    --hh-input-bg: rgba(124,58,237,0.04);
    --hh-input-border: rgba(124,58,237,0.16);
    --hh-card-glow: 0 0 0 1px rgba(124,58,237,0.06);
  }

  .hh-root {
    flex: 1;
    min-height: 100vh;
    background: linear-gradient(160deg, var(--hh-bg-grad-1) 0%, var(--hh-bg-grad-2) 55%, var(--hh-bg-grad-1) 100%);
    font-family: 'Manrope', sans-serif;
    color: var(--hh-text);
    padding: 40px 44px 64px;
    overflow-y: auto;
    transition: background .35s ease, color .35s ease;
    position: relative;
  }

  @keyframes hh-fadeUp   { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
  @keyframes hh-fadeIn   { from{opacity:0} to{opacity:1} }
  @keyframes hh-spin     { to{transform:rotate(360deg)} }
  @keyframes hh-pulse    { 0%,100%{opacity:.55} 50%{opacity:1} }
  @keyframes hh-pop      { 0%{transform:scale(.92);opacity:0} 100%{transform:scale(1);opacity:1} }
  @keyframes hh-floatY   { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
  @keyframes hh-shimmer  { 0%{background-position:-200% center} 100%{background-position:200% center} }
  @keyframes hh-ringFill { from{stroke-dashoffset: var(--hh-ring-full)} }

  .hh-bg-orb {
    position: absolute; border-radius: 50%; filter: blur(90px); pointer-events: none; z-index: 0;
  }

  .hh-header {
    display: flex; align-items: flex-start; justify-content: space-between;
    animation: hh-fadeUp .45s ease both; margin-bottom: 26px; gap: 20px; position: relative; z-index: 1;
  }
  .hh-eyebrow {
    font-size: 10px; letter-spacing: .18em; font-weight: 700;
    color: var(--hh-purple); display:flex; align-items: center; gap: 8px; margin-bottom: 10px;
    text-transform: uppercase;
  }
  .hh-eyebrow::before {
    content: ''; width: 14px; height: 1.5px; background: var(--hh-purple); display: inline-block;
  }
  .hh-title {
    font-size: 40px; font-weight: 800; margin-bottom: 6px; letter-spacing: -0.01em;
    background: linear-gradient(135deg, var(--hh-text) 0%, var(--hh-purple) 100%);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
  }
  .hh-sub { font-size: 14px; color: var(--hh-text-dim); margin: 0; max-width: 480px; line-height: 1.6; }

  .hh-theme-toggle {
    flex-shrink: 0; width: 52px; height: 30px; border-radius: 16px;
    background: var(--hh-input-bg); border: 1px solid var(--hh-input-border);
    position: relative; cursor: pointer; padding: 0;
    display: flex; align-items: center;
    transition: background .25s ease, border-color .25s ease; margin-top: 4px;
  }
  .hh-theme-toggle:hover { border-color: var(--hh-border-hover); }
  .hh-theme-knob {
    position: absolute; top: 2px; left: 2px; width: 24px; height: 24px; border-radius: 50%;
    background: linear-gradient(135deg, #7C3AED, #4F46E5);
    display: flex; align-items: center; justify-content: center;
    transition: transform .25s cubic-bezier(.4,0,.2,1), background .25s ease, box-shadow .25s ease;
    box-shadow: 0 2px 8px rgba(124,58,237,0.5);
  }
  .hh-theme-toggle[data-theme="light"] .hh-theme-knob {
    transform: translateX(22px); background: linear-gradient(135deg, #fbbf24, #f59e0b);
    box-shadow: 0 2px 8px rgba(245,158,11,0.5);
  }
  .hh-theme-toggle[data-theme="dark"] .hh-theme-knob {
    transform: translateX(0); background: linear-gradient(135deg, #7C3AED, #4F46E5);
    box-shadow: 0 2px 8px rgba(124,58,237,0.5);
  }

  /* ── stepper ── */
  .hh-stepper { display: flex; align-items: center; gap: 0; margin-bottom: 30px; animation: hh-fadeUp .45s .05s ease both; position: relative; z-index: 1; }
  .hh-step-pill {
    display: flex; align-items: center; gap: 9px; padding: 9px 18px 9px 10px;
    border-radius: 30px; font-size: 12.5px; font-weight: 700;
    border: 1.5px solid var(--hh-border-soft); background: var(--hh-surface); color: var(--hh-text-dimmer);
    transition: all .25s ease;
  }
  .hh-step-pill.done { border-color: var(--hh-green-solid); color: var(--hh-green); background: rgba(16,185,129,0.1); cursor: pointer; }
  .hh-step-pill.done:hover { background: rgba(16,185,129,0.18); }
  .hh-step-pill.active { border-color: var(--hh-purple-solid); color: var(--hh-text); background: rgba(124,58,237,0.16); box-shadow: 0 4px 16px rgba(124,58,237,0.18); }
  .hh-step-num {
    width: 22px; height: 22px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
    font-size: 11px; font-weight: 800; background: var(--hh-track); flex-shrink: 0;
  }
  .hh-step-pill.active .hh-step-num { background: var(--hh-purple-solid); color: #fff; }
  .hh-step-pill.done .hh-step-num { background: var(--hh-green-solid); color: #fff; }
  .hh-step-connector { width: 28px; height: 1.5px; background: var(--hh-border-soft); flex-shrink: 0; margin: 0 2px; }
  .hh-step-connector.done { background: var(--hh-green-solid); opacity: 0.4; }

  /* ── panels ── */
  .hh-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 18px; position: relative; z-index: 1; }
  .hh-panel {
    background: var(--hh-surface-2); border: 1px solid var(--hh-border-soft);
    border-radius: 22px; padding: 30px;
    animation: hh-fadeUp .5s .05s ease both; transition: all .3s ease;
    backdrop-filter: blur(10px); box-shadow: var(--hh-card-glow);
    position: relative; z-index: 1;
  }
  .hh-panel:hover { background: var(--hh-surface-2-hover); border-color: var(--hh-border); }
  .hh-panel-full { grid-column: span 2; }
  .hh-panel-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 22px; flex-wrap: wrap; gap: 10px; }
  .hh-panel-title { font-size: 16px; font-weight: 800; display: flex; align-items: center; gap: 10px; color: var(--hh-text); }
  .hh-panel-icon-badge {
    width: 30px; height: 30px; border-radius: 9px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .hh-panel-sub { font-size: 12px; color: var(--hh-text-dimmer); font-weight: 600; }

  /* ── educational info callouts ── */
  .hh-edu {
    background: var(--hh-surface); border: 1px solid var(--hh-border-soft);
    border-radius: 14px; padding: 14px 16px; margin-top: 12px;
    display: flex; gap: 11px; align-items: flex-start;
  }
  .hh-edu-icon-wrap {
    width: 26px; height: 26px; border-radius: 8px; background: rgba(124,58,237,0.16);
    display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 1px;
  }
  .hh-edu-text { font-size: 12px; color: var(--hh-text-dim); line-height: 1.65; }
  .hh-edu-text strong { color: var(--hh-text); }
  .hh-edu-text code { background: var(--hh-track); padding: 1px 5px; border-radius: 4px; font-size: 10.5px; }
  .hh-info-btn {
    background: none; border: none; cursor: pointer; padding: 0; display: inline-flex;
    color: var(--hh-text-faint); transition: color .2s ease; vertical-align: -3px; margin-left: 4px;
  }
  .hh-info-btn:hover { color: var(--hh-purple); }

  /* ── form fields ── */
  .hh-field { margin-bottom: 16px; }
  .hh-field-label {
    display: block; font-size: 11px; font-weight: 700; letter-spacing: .08em;
    color: var(--hh-text-dimmer); margin-bottom: 8px; text-transform: uppercase;
  }
  .hh-field-row { display: flex; gap: 10px; }
  .hh-input-wrap { position: relative; flex: 1; }
  .hh-input {
    width: 100%; padding: 13px 14px; background: var(--hh-input-bg);
    border: 1.5px solid var(--hh-input-border); border-radius: 11px; color: var(--hh-text);
    font-size: 14px; font-family: 'Manrope', sans-serif; font-weight: 600; outline: none;
    transition: border-color .2s, background .2s, box-shadow .2s;
  }
  .hh-input:focus { border-color: var(--hh-purple-solid); box-shadow: 0 0 0 3px rgba(124,58,237,0.14); }
  .hh-input::placeholder { color: var(--hh-text-faint); font-weight: 500; }
  .hh-unit-suffix {
    position: absolute; right: 14px; top: 50%; transform: translateY(-50%);
    font-size: 12px; color: var(--hh-text-faint); font-weight: 700; pointer-events: none;
  }
  .hh-select {
    width: 100%; padding: 13px 14px; background: var(--hh-input-bg);
    border: 1.5px solid var(--hh-input-border); border-radius: 11px; color: var(--hh-text);
    font-size: 14px; font-family: 'Manrope', sans-serif; font-weight: 600; outline: none;
    cursor: pointer; transition: border-color .2s;
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%23a78bfa' stroke-width='2.5'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
    background-repeat: no-repeat; background-position: right 14px center;
    padding-right: 38px;
  }
  .hh-select:focus { border-color: var(--hh-purple-solid); }

  .hh-seg { display: inline-flex; background: var(--hh-track); border-radius: 10px; padding: 3px; margin-bottom: 20px; }
  .hh-seg button {
    border: none; background: transparent; padding: 8px 18px; font-size: 12px;
    font-weight: 700; border-radius: 8px; color: var(--hh-text-dimmer); cursor: pointer;
    font-family: 'Manrope', sans-serif; transition: all .2s ease;
  }
  .hh-seg button.active { background: var(--hh-purple-solid); color: #fff; box-shadow: 0 2px 8px rgba(124,58,237,0.4); }

  .hh-btn {
    padding: 14px 26px; border: none; border-radius: 12px;
    background: linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%);
    color: #fff; font-size: 14px; font-weight: 700; font-family: 'Manrope', sans-serif;
    cursor: pointer; transition: transform .2s, box-shadow .2s;
    box-shadow: 0 6px 22px rgba(124,58,237,0.38);
    display: flex; align-items: center; justify-content: center; gap: 8px;
    position: relative; overflow: hidden;
  }
  .hh-btn.full { width: 100%; }
  .hh-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 30px rgba(124,58,237,0.5); }
  .hh-btn:disabled { opacity: .5; cursor: not-allowed; transform: none; }
  .hh-btn.outline {
    background: var(--hh-surface); color: var(--hh-text-dim); box-shadow: none;
    border: 1.5px solid var(--hh-border-soft);
  }
  .hh-btn.outline:hover:not(:disabled) { background: var(--hh-surface-hover); color: var(--hh-text); transform: none; box-shadow: none; }

  .hh-nav-row { display: flex; justify-content: space-between; gap: 12px; margin-top: 26px; position: relative; z-index: 1; }

  /* ── activity / goal cards ── */
  .hh-activity-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
  .hh-activity-card {
    border: 1.5px solid var(--hh-border-soft); background: var(--hh-surface);
    border-radius: 12px; padding: 12px 14px; cursor: pointer; transition: all .2s ease; text-align: left;
  }
  .hh-activity-card:hover { background: var(--hh-surface-hover); transform: translateY(-1px); }
  .hh-activity-card.active { border-color: var(--hh-purple-solid); background: rgba(124,58,237,0.14); box-shadow: 0 4px 14px rgba(124,58,237,0.2); }
  .hh-activity-card-title { font-size: 12.5px; font-weight: 700; color: var(--hh-text); display: block; }
  .hh-activity-card-sub { font-size: 10.5px; color: var(--hh-text-dimmer); font-weight: 600; margin-top: 2px; display: block; }

  .hh-goal-row { display: flex; gap: 10px; flex-wrap: wrap; }
  .hh-goal-pill {
    flex: 1; min-width: 130px; padding: 16px 14px; border-radius: 14px; cursor: pointer;
    border: 1.5px solid var(--hh-border-soft); background: var(--hh-surface); text-align: left; transition: all .2s ease;
    position: relative; overflow: hidden;
  }
  .hh-goal-pill:hover { background: var(--hh-surface-hover); transform: translateY(-2px); }
  .hh-goal-pill.active { border-color: var(--hh-goal-color); background: var(--hh-goal-color-soft); box-shadow: 0 6px 18px var(--hh-goal-color-soft); }
  .hh-goal-pill-icon { width: 30px; height: 30px; border-radius: 9px; display: flex; align-items: center; justify-content: center; margin-bottom: 10px; background: var(--hh-goal-color-soft); }
  .hh-goal-pill-label { font-size: 13px; font-weight: 700; color: var(--hh-text); display: block; }
  .hh-goal-pill-sub { font-size: 10.5px; color: var(--hh-text-dimmer); font-weight: 600; margin-top: 3px; display: block; }

  /* ── Step 2: numbers hero ring cluster (signature element) ── */
  .hh-numbers-hero {
    display: flex; align-items: center; gap: 36px; padding: 8px 4px 28px;
    flex-wrap: wrap;
  }
  .hh-hero-ring-wrap { position: relative; width: 168px; height: 168px; flex-shrink: 0; }
  .hh-hero-ring-center {
    position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center;
  }
  .hh-hero-bmi-val { font-size: 38px; font-weight: 800; color: var(--hh-text); line-height: 1; letter-spacing: -0.02em; }
  .hh-hero-bmi-label { font-size: 10.5px; color: var(--hh-text-dimmer); font-weight: 700; letter-spacing: .08em; text-transform: uppercase; margin-top: 2px; }
  .hh-hero-cat-badge {
    display: inline-flex; align-items: center; gap: 7px; padding: 7px 16px;
    border-radius: 24px; font-size: 12.5px; font-weight: 700; margin-bottom: 14px;
  }
  .hh-hero-info { flex: 1; min-width: 220px; }
  .hh-hero-range-bar {
    position: relative; height: 10px; border-radius: 7px; margin-top: 8px; max-width: 320px;
    background: linear-gradient(90deg, #38bdf8 0%, #38bdf8 18%, #10B981 18%, #10B981 50%, #fbbf24 50%, #fbbf24 72%, #EF4444 72%, #EF4444 100%);
  }
  .hh-hero-range-marker {
    position: absolute; top: -5px; width: 4px; height: 20px; background: var(--hh-text);
    border-radius: 3px; transform: translateX(-50%); transition: left .5s cubic-bezier(.4,0,.2,1);
    box-shadow: 0 0 0 3px var(--hh-bg-grad-1), 0 2px 8px rgba(0,0,0,0.3);
  }
  .hh-hero-range-labels { display: flex; justify-content: space-between; font-size: 9.5px; color: var(--hh-text-faint); font-weight: 700; margin-top: 7px; max-width: 320px; }
  .hh-hero-weight-note { font-size: 12.5px; color: var(--hh-text-dim); margin-top: 16px; line-height: 1.6; }

  .hh-tile-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-top: 4px; }
  .hh-tile {
    background: var(--hh-tile-bg, var(--hh-surface)); border: 1px solid var(--hh-tile-border, var(--hh-border-soft));
    border-radius: 16px; padding: 18px; position: relative; overflow: hidden; transition: transform .2s ease;
  }
  .hh-tile:hover { transform: translateY(-2px); }
  .hh-tile-icon { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; margin-bottom: 12px; }
  .hh-tile-val { font-size: 23px; font-weight: 800; line-height: 1; margin-bottom: 4px; letter-spacing: -0.01em; }
  .hh-tile-label { font-size: 11px; color: var(--hh-text-dim); font-weight: 600; display: flex; align-items: center; }

  .hh-empty-state {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    padding: 36px 20px; text-align: center; color: var(--hh-text-dimmer); gap: 10px; font-size: 13px;
  }

  /* ── Step 3 intro card ── */
  .hh-cta-card {
    text-align: center; padding: 56px 36px; position: relative; overflow: hidden;
  }
  .hh-cta-icon-ring {
    width: 64px; height: 64px; border-radius: 50%; margin: 0 auto 18px;
    display: flex; align-items: center; justify-content: center;
    background: linear-gradient(135deg, rgba(124,58,237,0.18), rgba(79,70,229,0.1));
    border: 1px solid rgba(124,58,237,0.3); animation: hh-floatY 3.5s ease-in-out infinite;
  }

  /* ── Step 3: workout cat browse + exercise cards ── */
  .hh-wk-filters { display: flex; gap: 8px; margin-bottom: 20px; flex-wrap: wrap; }
  .hh-wk-filter {
    padding: 8px 16px; border-radius: 22px; font-size: 12px; font-weight: 700;
    border: 1.5px solid var(--hh-wk-filter-border); background: var(--hh-wk-filter-bg);
    color: var(--hh-wk-filter-color); cursor: pointer; transition: all .2s ease;
    display: flex; align-items: center; gap: 6px; font-family: 'Manrope', sans-serif;
  }
  .hh-wk-filter:hover { transform: translateY(-1px); }

  .hh-ex-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  .hh-ex-card {
    border-radius: 18px; border: 1px solid var(--hh-border-soft); background: var(--hh-surface);
    overflow: hidden; transition: all .3s cubic-bezier(.4,0,.2,1); position: relative;
  }
  .hh-ex-card:hover { transform: translateY(-5px); box-shadow: var(--hh-shadow); border-color: var(--hh-border-hover); }
  .hh-ex-img-wrap { width: 100%; height: 150px; overflow: hidden; position: relative; background: var(--hh-track); }
  .hh-ex-img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .4s ease; }
  .hh-ex-card:hover .hh-ex-img { transform: scale(1.06); }
  .hh-ex-img-fade {
    position: absolute; inset: 0; background: linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.55) 100%); pointer-events: none;
  }
  .hh-ex-cat-chip {
    position: absolute; top: 12px; left: 12px; font-size: 9.5px; font-weight: 800;
    padding: 4px 10px; border-radius: 20px; letter-spacing: .05em; text-transform: uppercase;
    color: #fff; backdrop-filter: blur(4px); z-index: 1;
  }
  .hh-ex-body { padding: 16px 18px; }
  .hh-ex-name { font-size: 15px; font-weight: 800; color: var(--hh-text); margin-bottom: 5px; }
  .hh-ex-desc { font-size: 12px; color: var(--hh-text-dim); line-height: 1.5; margin-bottom: 12px; min-height: 36px; }
  .hh-ex-meta { display: flex; align-items: center; gap: 13px; font-size: 11px; color: var(--hh-text-dimmer); font-weight: 700; }
  .hh-ex-meta span { display: flex; align-items: center; gap: 4px; }

  .hh-wk-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 26px; }
  .hh-wk-card {
    border-radius: 18px; padding: 20px; border: 1px solid var(--hh-wk-border);
    background: var(--hh-wk-bg); position: relative; overflow: hidden;
    text-decoration: none; display: block; transition: all .3s cubic-bezier(.4,0,.2,1);
  }
  .hh-wk-card:hover { transform: translateY(-4px); box-shadow: var(--hh-shadow); border-color: var(--hh-wk-color); }
  .hh-wk-icon { width: 38px; height: 38px; border-radius: 11px; display: flex; align-items: center; justify-content: center; margin-bottom: 12px; background: var(--hh-wk-icon-bg); }
  .hh-wk-name { font-size: 15px; font-weight: 800; color: var(--hh-text); margin-bottom: 4px; }
  .hh-wk-reason { font-size: 11.5px; color: var(--hh-text-dim); line-height: 1.45; margin-bottom: 12px; }
  .hh-wk-cta { display: flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 700; color: var(--hh-wk-color); }
  .hh-wk-match {
    position: absolute; top: 14px; right: 14px; font-size: 9px; font-weight: 800;
    color: var(--hh-wk-color); background: var(--hh-wk-icon-bg); padding: 4px 9px; border-radius: 20px; letter-spacing: .04em;
  }

  /* ── AI diet plan ── */
  .hh-diet-loading {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    padding: 60px 20px; gap: 18px; color: var(--hh-text-dim); font-size: 13.5px; font-weight: 600;
  }
  .hh-spin-icon { animation: hh-spin 1s linear infinite; }
  .hh-diet-error {
    background: rgba(239,68,68,0.09); border: 1px solid rgba(239,68,68,0.25);
    border-radius: 12px; padding: 16px 18px; font-size: 13px; color: var(--hh-red);
    display: flex; align-items: flex-start; gap: 10px; margin-top: 16px;
  }
  .hh-diet-result { animation: hh-fadeUp .4s ease both; }
  .hh-diet-summary { display: flex; gap: 12px; margin-bottom: 26px; flex-wrap: wrap; }
  .hh-diet-summary-chip {
    background: var(--hh-surface); border: 1px solid var(--hh-border-soft);
    border-radius: 14px; padding: 14px 18px; flex: 1; min-width: 110px;
    display: flex; align-items: center; gap: 12px;
  }
  .hh-diet-summary-chip .hh-chip-icon { width: 34px; height: 34px; border-radius: 9px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .hh-diet-summary-chip .v { font-size: 18px; font-weight: 800; color: var(--hh-text); line-height: 1.1; }
  .hh-diet-summary-chip .l { font-size: 10px; color: var(--hh-text-dimmer); font-weight: 700; text-transform: uppercase; letter-spacing: .04em; }

  /* meal cards with real photo */
  .hh-meal-card {
    border: 1px solid var(--hh-border-soft); background: var(--hh-surface);
    border-radius: 18px; overflow: hidden; margin-bottom: 16px;
    display: grid; grid-template-columns: 160px 1fr; animation: hh-pop .35s ease both;
    transition: border-color .25s ease, transform .25s ease;
  }
  .hh-meal-card:hover { border-color: var(--hh-border-hover); transform: translateY(-2px); }
  .hh-meal-photo-wrap { position: relative; width: 160px; height: 100%; min-height: 150px; background: var(--hh-track); overflow: hidden; }
  .hh-meal-photo { width: 100%; height: 100%; object-fit: cover; display: block; }
  .hh-meal-photo-loading {
    width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;
    background: var(--hh-meal-fallback-bg, var(--hh-surface));
  }
  .hh-meal-photo-fallback {
    width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px;
    background: var(--hh-meal-fallback-bg, var(--hh-surface));
  }
  .hh-meal-photo-credit {
    position: absolute; bottom: 6px; right: 8px; font-size: 8px; color: rgba(255,255,255,0.65);
    background: rgba(0,0,0,0.35); padding: 2px 6px; border-radius: 6px; font-weight: 600; backdrop-filter: blur(2px);
  }
  .hh-meal-body { padding: 18px 20px; }
  .hh-meal-head { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 10px; gap: 10px; }
  .hh-meal-name-row { display: flex; align-items: center; gap: 9px; }
  .hh-meal-dot { width: 11px; height: 11px; border-radius: 50%; flex-shrink: 0; box-shadow: 0 0 10px currentColor; }
  .hh-meal-name { font-size: 13px; font-weight: 800; color: var(--hh-text); text-transform: uppercase; letter-spacing: .06em; }
  .hh-meal-cal { font-size: 12.5px; font-weight: 700; color: var(--hh-text-dimmer); white-space: nowrap; }
  .hh-meal-items { display: flex; flex-direction: column; gap: 6px; }
  .hh-meal-item { font-size: 13.5px; color: var(--hh-text-dim); display: flex; align-items: baseline; gap: 9px; }
  .hh-meal-item::before { content: '•'; color: var(--hh-purple); flex-shrink: 0; font-size: 16px; line-height: 0; }
  .hh-diet-note {
    background: rgba(124,58,237,0.08); border: 1px solid rgba(124,58,237,0.2);
    border-radius: 12px; padding: 14px 16px; font-size: 12.5px; color: var(--hh-text-dim);
    line-height: 1.65; margin-top: 16px; display: flex; gap: 10px; align-items: flex-start;
  }
  .hh-disclaimer {
    font-size: 11px; color: var(--hh-text-faint); margin-top: 18px; line-height: 1.65;
    display: flex; gap: 8px; align-items: flex-start;
  }

  @media (max-width: 1100px) {
    .hh-grid { grid-template-columns: 1fr; }
    .hh-panel-full { grid-column: span 1; }
    .hh-wk-grid { grid-template-columns: repeat(2, 1fr); }
    .hh-ex-grid { grid-template-columns: repeat(2, 1fr); }
    .hh-tile-row { grid-template-columns: 1fr 1fr; }
  }
  @media (max-width: 640px) {
    .hh-root { padding: 24px 18px 48px; }
    .hh-title { font-size: 29px; }
    .hh-header { flex-direction: column; }
    .hh-wk-grid { grid-template-columns: 1fr; }
    .hh-ex-grid { grid-template-columns: 1fr; }
    .hh-numbers-hero { flex-direction: column; align-items: flex-start; gap: 18px; }
    .hh-activity-grid { grid-template-columns: 1fr; }
    .hh-diet-summary { flex-direction: column; }
    .hh-meal-card { grid-template-columns: 1fr; }
    .hh-meal-photo-wrap { height: 120px; min-height: 0; }
    .hh-stepper { flex-wrap: wrap; row-gap: 8px; }
    .hh-step-connector { display: none; }
  }
`;

// ════════════════════════════════════════
// Static config
// ════════════════════════════════════════

const ACTIVITY_LEVELS = [
  { id: 'sedentary',  label: 'Sedentary',         sub: 'Little or no exercise', mult: 1.2 },
  { id: 'light',      label: 'Lightly active',    sub: '1–3 days/week',         mult: 1.375 },
  { id: 'moderate',   label: 'Moderately active', sub: '3–5 days/week',         mult: 1.55 },
  { id: 'very',       label: 'Very active',       sub: '6–7 days/week',         mult: 1.725 },
  { id: 'extreme',    label: 'Extremely active',  sub: 'Physical job + training', mult: 1.9 },
];

const GOALS = [
  { id: 'lose',     label: 'Lose weight',  sub: '−500 kcal/day', color: '#06B6D4', Icon: TrendingUp },
  { id: 'maintain', label: 'Maintain',     sub: 'Stay the same', color: '#7C3AED', Icon: Activity },
  { id: 'gain',     label: 'Build muscle', sub: '+300 kcal/day', color: '#F97316', Icon: Dumbbell },
];

const CATEGORY_META = {
  strength: { label: 'Strength', path: '/strength', color: '#7C3AED', Icon: Dumbbell, bestFor: ['gain', 'maintain'] },
  hiit:     { label: 'HIIT',     path: '/hiit',     color: '#EF4444', Icon: Zap,      bestFor: ['lose'] },
  cardio:   { label: 'Cardio',   path: '/cardio',   color: '#F97316', Icon: Heart,    bestFor: ['lose', 'maintain'] },
  yoga:     { label: 'Yoga',     path: '/yoga',     color: '#06B6D4', Icon: Wind,     bestFor: ['maintain', 'gain'] },
};
const CATEGORY_IDS = Object.keys(CATEGORY_META);

const FALLBACK_EXERCISES = [
  { name: 'Bodyweight Squats', category: 'strength', difficulty: 'beginner', duration: 30, caloriesPerMin: 6, description: 'Feet shoulder width, lower until thighs are parallel.', image: 'https://images.unsplash.com/photo-1574680178050-55c6a6a96e0a?w=600&q=80' },
  { name: 'Jumping Jacks', category: 'cardio', difficulty: 'beginner', duration: 30, caloriesPerMin: 8, description: 'Jump feet wide while raising arms overhead. Great warm-up.', image: 'https://images.unsplash.com/photo-1613122707153-070406e9fd27?w=600&q=80' },
  { name: "Child's Pose", category: 'yoga', difficulty: 'beginner', duration: 30, caloriesPerMin: 2, description: 'Rest position. Sit back on heels, arms extended forward.', image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=600&q=80' },
  { name: 'Jump Squats', category: 'hiit', difficulty: 'beginner', duration: 30, caloriesPerMin: 12, description: 'Squat down then explode upward into a jump. Land soft.', image: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=600&q=80' },
  { name: 'Push Ups', category: 'strength', difficulty: 'beginner', duration: 30, caloriesPerMin: 7, description: 'Classic chest and tricep bodyweight push up.', image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&q=80' },
  { name: 'Mountain Climbers', category: 'cardio', difficulty: 'intermediate', duration: 40, caloriesPerMin: 11, description: 'Plank position, drive knees alternately toward chest fast.', image: 'https://images.unsplash.com/photo-1598971639058-fab3c3109a00?w=600&q=80' },
];

const BMI_CATEGORIES = [
  { max: 18.5, label: 'Underweight', color: '#38bdf8' },
  { max: 25,   label: 'Healthy',     color: '#10B981' },
  { max: 30,   label: 'Overweight',  color: '#fbbf24' },
  { max: Infinity, label: 'Obese',   color: '#EF4444' },
];

const PLATE_COLORS = ['#7C3AED', '#F97316', '#06B6D4', '#EF4444', '#10B981'];

// TheMealDB free tier supports ONE ingredient per filter call, so pull the
// single most "searchable" food noun out of each meal's item list.
const PRIORITY_INGREDIENTS = [
  'chicken', 'salmon', 'tuna', 'beef', 'pork', 'turkey', 'shrimp', 'prawn',
  'egg', 'tofu', 'lentil', 'chickpea', 'bean', 'rice', 'quinoa', 'oat',
  'pasta', 'potato', 'yogurt', 'cheese', 'spinach', 'broccoli', 'avocado',
  'banana', 'apple', 'almond', 'peanut', 'salad', 'soup', 'turkey',
];
function extractSearchTerm(items, mealName) {
  const rawItems = Array.isArray(items) ? items : typeof items === 'string' ? items.split(/[,;\n]/) : [];
  const text = (rawItems.join(' ') + ' ' + (mealName || '')).toLowerCase();

  for (const term of PRIORITY_INGREDIENTS) {
    if (text.includes(term)) return term;
  }

  const words = [...rawItems, mealName || '']
    .flatMap(item => String(item).split(/\s+/))
    .map(word => word.replace(/[^a-zA-Z]/g, '').toLowerCase())
    .filter(word => word.length >= 4 && word !== 'snacks' && word !== 'snack');

  return words[0] || null;
}

function isGenericMealName(name) {
  return !name || /^(snacks?|meal|dish|plate|bowl|wrap|combo|mix|plan|snack.*)$/i.test(name.trim());
}

function normalizeMealItems(items) {
  if (Array.isArray(items)) return items.filter(Boolean).map(String);
  if (typeof items === 'string') return items.split(/[,;\n]/).map(item => item.trim()).filter(Boolean);
  return [];
}

function splitSearchWords(text) {
  return String(text)
    .toLowerCase()
    .split(/[^a-zA-Z]+/)
    .map(word => word.trim())
    .filter(word => word.length >= 4 && !isGenericMealName(word));
}

async function queryMealsByName(name) {
  if (!name) return null;
  const res = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(name)}`);
  if (!res.ok) return null;
  const data = await res.json();
  return Array.isArray(data?.meals) ? data.meals : null;
}

async function queryMealsByIngredient(ingredient) {
  if (!ingredient) return null;
  const res = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(ingredient)}`);
  if (!res.ok) return null;
  const data = await res.json();
  return Array.isArray(data?.meals) ? data.meals : null;
}

function mealMatchScore(candidateName, mealName, mealItems) {
  const candidate = String(candidateName || '').toLowerCase();
  const target = String(mealName || '').toLowerCase();
  const itemsText = normalizeMealItems(mealItems).join(' ').toLowerCase();
  let score = 0;

  if (target && candidate.includes(target)) score += 20;
  if (target) {
    for (const word of splitSearchWords(target)) {
      if (candidate.includes(word)) score += 5;
    }
  }
  for (const word of splitSearchWords(itemsText)) {
    if (candidate.includes(word)) score += 2;
  }
  if (target && target.split(' ').length > 1 && candidate.includes(target.split(' ')[0])) score += 2;

  return score;
}

function selectBestCandidate(meals, mealName, mealItems) {
  return meals
    .map(candidate => ({ candidate, score: mealMatchScore(candidate.strMeal, mealName, mealItems) }))
    .sort((a, b) => b.score - a.score)[0];
}

async function lookupMealPhoto(term, mealName, mealItems) {
  const normalizedItems = normalizeMealItems(mealItems);
  const name = String(mealName || '').trim();
  const searchCandidates = [];

  if (name && !isGenericMealName(name)) searchCandidates.push(name);
  normalizedItems.forEach(item => {
    if (item && !isGenericMealName(item)) searchCandidates.push(item);
  });
  normalizedItems.forEach(item => splitSearchWords(item).forEach(word => searchCandidates.push(word)));

  const uniqSearch = Array.from(new Set(searchCandidates));
  let meals = null;

  for (const searchText of uniqSearch) {
    meals = await queryMealsByName(searchText);
    if (meals && meals.length > 0) break;
  }

  if ((!meals || meals.length === 0) && term) {
    meals = await queryMealsByIngredient(term);
  }

  if (!meals || meals.length === 0) {
    return null;
  }

  const best = selectBestCandidate(meals, mealName, mealItems);
  if (best && best.candidate) {
    return [best.candidate];
  }

  return meals.slice(0, 1);
}

function getToken() {
  try {
    return JSON.parse(localStorage.getItem('lumafit_user'))?.token;
  } catch {
    return null;
  }
}

// ════════════════════════════════════════
// Pure calculation helpers
// ════════════════════════════════════════

function calcBMI(weightKg, heightCm) {
  if (!weightKg || !heightCm) return null;
  const h = heightCm / 100;
  return weightKg / (h * h);
}

function bmiCategory(bmi) {
  if (bmi == null) return null;
  return BMI_CATEGORIES.find(c => bmi < c.max) || BMI_CATEGORIES[BMI_CATEGORIES.length - 1];
}

function calcBMR({ weightKg, heightCm, age, sex }) {
  if (!weightKg || !heightCm || !age) return null;
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === 'female' ? base - 161 : base + 10;
}

function calcTDEE(bmr, activityId) {
  if (!bmr) return null;
  const level = ACTIVITY_LEVELS.find(l => l.id === activityId) || ACTIVITY_LEVELS[0];
  return bmr * level.mult;
}

function calcBodyFat({ sex, heightCm, neckCm, waistCm, hipCm }) {
  if (!heightCm || !neckCm || !waistCm) return null;
  if (sex === 'female' && !hipCm) return null;
  const h = heightCm;
  if (sex === 'female') {
    const val = 495 / (1.29579 - 0.35004 * Math.log10(waistCm + hipCm - neckCm) + 0.22100 * Math.log10(h)) - 450;
    return val > 0 && val < 70 ? val : null;
  }
  const val = 495 / (1.0324 - 0.19077 * Math.log10(waistCm - neckCm) + 0.15456 * Math.log10(h)) - 450;
  return val > 0 && val < 70 ? val : null;
}

function idealWeightRange(heightCm) {
  if (!heightCm) return null;
  const h = heightCm / 100;
  return { low: 18.5 * h * h, high: 24.9 * h * h };
}

function goalCalories(tdee, goalId) {
  if (!tdee) return null;
  if (goalId === 'lose') return tdee - 500;
  if (goalId === 'gain') return tdee + 300;
  return tdee;
}

function mixWorkoutSuggestions(exercises, goalId, activeFilter) {
  if (!exercises.length) return [];
  const pool = activeFilter === 'all' ? exercises : exercises.filter(e => e.category === activeFilter);
  const weight = (cat) => (CATEGORY_META[cat]?.bestFor.includes(goalId) ? 2 : 1);
  const shuffled = [...pool].sort((a, b) => weight(b.category) - weight(a.category) || Math.random() - 0.5);

  const seen = new Set();
  const picked = [];
  for (const ex of shuffled) {
    if (!seen.has(ex.category)) { picked.push(ex); seen.add(ex.category); }
    if (picked.length >= 4) break;
  }
  for (const ex of shuffled) {
    if (picked.length >= 6) break;
    if (!picked.includes(ex)) picked.push(ex);
  }
  return picked.slice(0, 6);
}

const REASON_COPY = {
  lose:     { strength: 'Preserves lean mass while you run a deficit.', hiit: 'Top calorie burn per minute — built for a cut.', cardio: 'Steady-state burn that\u2019s easy to recover from.', yoga: 'Active recovery between higher-intensity days.' },
  maintain: { strength: 'Keeps strength steady at maintenance.', hiit: 'Variety without overcommitting your week.', cardio: 'Keeps your engine healthy without excess fatigue.', yoga: 'Mobility and stress control to round things out.' },
  gain:     { strength: 'Progressive overload — the main driver of growth.', hiit: 'Use sparingly so it doesn\u2019t eat your recovery.', cardio: 'Light conditioning to stay sharp, not to burn surplus.', yoga: 'Joint health and recovery while you lift heavier.' },
};

// ════════════════════════════════════════
// Small presentational pieces
// ════════════════════════════════════════

function Field({ label, children }) {
  return (
    <div className="hh-field">
      <label className="hh-field-label">{label}</label>
      {children}
    </div>
  );
}

function InfoTip({ text }) {
  const [show, setShow] = useState(false);
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <button type="button" className="hh-info-btn" onClick={() => setShow(s => !s)} aria-label="More info">
        <Info size={12} />
      </button>
      {show && (
        <div style={{
          position: 'absolute', top: '130%', left: 0, zIndex: 20, width: 230,
          background: 'var(--hh-bg-grad-1)', border: '1px solid var(--hh-border)',
          borderRadius: 12, padding: '11px 13px', fontSize: 11.5, lineHeight: 1.65,
          color: 'var(--hh-text-dim)', boxShadow: 'var(--hh-shadow)', fontWeight: 500,
          textTransform: 'none', letterSpacing: 'normal',
        }}>
          {text}
        </div>
      )}
    </span>
  );
}

// Hero BMI ring — the page's signature visual. A thick gradient ring sized
// relative to where the BMI falls in the healthy-range spectrum, with the
// number sitting inside like a results dial rather than a flat stat tile.
function HeroBMIRing({ bmi, color, size = 168 }) {
  const r = (size - 18) / 2;
  const c = 2 * Math.PI * r;
  const pct = bmi ? Math.min(Math.max((bmi - 12) / (42 - 12), 0.04), 1) : 0;
  const offset = c * (1 - pct);
  return (
    <div className="hh-hero-ring-wrap">
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <defs>
          <linearGradient id="hhHeroGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.5" />
            <stop offset="100%" stopColor={color} stopOpacity="1" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--hh-track)" strokeWidth={14} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke="url(#hhHeroGrad)" strokeWidth={14} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(.4,0,.2,1)', filter: `drop-shadow(0 0 10px ${color}55)` }}
        />
      </svg>
      <div className="hh-hero-ring-center">
        <span className="hh-hero-bmi-val">{bmi ? bmi.toFixed(1) : '—'}</span>
        <span className="hh-hero-bmi-label">BMI</span>
      </div>
    </div>
  );
}

// Meal photo — fetches a real recipe photo from TheMealDB by the meal's
// dominant ingredient. Shows a loading shimmer, then the photo, or a clean
// fallback tile if no match / fetch failure. Never breaks the layout.
function MealPhoto({ meal, color }) {
  const [state, setState] = useState('loading'); // loading | ok | failed
  const [photo, setPhoto] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setState('loading');
    const term = extractSearchTerm(meal.items, meal.name);
    if (!term) { setState('failed'); return; }

    async function run() {
      try {
        const meals = await lookupMealPhoto(term, meal.name, meal.items);
        if (!meals || meals.length === 0) throw new Error('no match');

        const best = meals.reduce((winner, candidate) => {
          const name = (candidate.strMeal || '').toLowerCase();
          const targetName = (meal.name || '').toLowerCase();
          const itemsText = (Array.isArray(meal.items) ? meal.items.join(' ') : String(meal.items)).toLowerCase();
          let score = 0;
          if (targetName && name.includes(targetName)) score += 10;
          for (const word of itemsText.split(/\s+/)) {
            if (word.length > 3 && name.includes(word)) score += 2;
          }
          if (!winner || score > winner.score) return { candidate, score };
          return winner;
        }, null)?.candidate || meals[0];

        if (!cancelled) {
          setPhoto({ url: best.strMealThumb, name: best.strMeal });
          setState('ok');
        }
      } catch {
        if (!cancelled) setState('failed');
      }
    }
    run();
    return () => { cancelled = true; };
  }, [meal.name, meal.items]);

  if (state === 'loading') {
    return (
      <div className="hh-meal-photo-loading" style={{ '--hh-meal-fallback-bg': `${color}12` }}>
        <Loader2 size={20} className="hh-spin-icon" color={color} style={{ opacity: 0.6 }} />
      </div>
    );
  }
  if (state === 'ok' && photo) {
    return (
      <>
        <img className="hh-meal-photo" src={photo.url} alt={photo.name} loading="lazy" onError={() => setState('failed')} />
        <span className="hh-meal-photo-credit">via TheMealDB</span>
      </>
    );
  }
  return (
    <div className="hh-meal-photo-fallback" style={{ '--hh-meal-fallback-bg': `${color}14` }}>
      <UtensilsCrossed size={26} color={color} style={{ opacity: 0.7 }} />
    </div>
  );
}

// ════════════════════════════════════════
// Main component
// ════════════════════════════════════════

export default function HealthHub() {
  const { dark, toggleTheme } = useTheme();
  const themeName = dark ? 'dark' : 'light';

  const [step, setStep] = useState(1);
  const [units, setUnits] = useState('metric');

  const [sex, setSex] = useState('male');
  const [age, setAge] = useState('28');
  const [heightCm, setHeightCm] = useState('175');
  const [weightKg, setWeightKg] = useState('72');
  const [heightFt, setHeightFt] = useState('5');
  const [heightIn, setHeightIn] = useState('9');
  const [weightLb, setWeightLb] = useState('159');
  const [neckCm, setNeckCm] = useState('');
  const [waistCm, setWaistCm] = useState('');
  const [hipCm, setHipCm] = useState('');
  const [activity, setActivity] = useState('moderate');
  const [goal, setGoal] = useState('maintain');

  const derivedHeightCm = useMemo(() => {
    if (units === 'metric') return parseFloat(heightCm) || 0;
    const ft = parseFloat(heightFt) || 0;
    const inch = parseFloat(heightIn) || 0;
    return (ft * 12 + inch) * 2.54;
  }, [units, heightCm, heightFt, heightIn]);

  const derivedWeightKg = useMemo(() => {
    if (units === 'metric') return parseFloat(weightKg) || 0;
    return (parseFloat(weightLb) || 0) * 0.453592;
  }, [units, weightKg, weightLb]);

  const ageNum = parseFloat(age) || 0;

  const bmi = useMemo(() => calcBMI(derivedWeightKg, derivedHeightCm), [derivedWeightKg, derivedHeightCm]);
  const bmiCat = bmiCategory(bmi);
  const bmr = useMemo(() => calcBMR({ weightKg: derivedWeightKg, heightCm: derivedHeightCm, age: ageNum, sex }), [derivedWeightKg, derivedHeightCm, ageNum, sex]);
  const tdee = useMemo(() => calcTDEE(bmr, activity), [bmr, activity]);
  const targetCalories = useMemo(() => goalCalories(tdee, goal), [tdee, goal]);
  const bodyFat = useMemo(() => calcBodyFat({
    sex, heightCm: derivedHeightCm,
    neckCm: parseFloat(neckCm) || 0,
    waistCm: parseFloat(waistCm) || 0,
    hipCm: parseFloat(hipCm) || 0,
  }), [sex, derivedHeightCm, neckCm, waistCm, hipCm]);
  const idealWeight = useMemo(() => idealWeightRange(derivedHeightCm), [derivedHeightCm]);
  const bmiMarkerPct = bmi ? Math.min(Math.max(((bmi - 15) / (35 - 15)) * 100, 0), 100) : 0;

  const answersComplete = derivedHeightCm > 0 && derivedWeightKg > 0 && ageNum > 0;

  // ── Exercises — fetch all 4 categories from the REAL route shape:
  // GET /api/exercises/:category → { success, category, count, exercises } ──
  const [exercises, setExercises] = useState([]);
  const [exLoading, setExLoading] = useState(true);
  const [exUsedFallback, setExUsedFallback] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [shuffleSeed, setShuffleSeed] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function loadExercises() {
      try {
        const token = getToken();
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const results = await Promise.all(
          CATEGORY_IDS.map(cat =>
            fetch(`/api/exercises/${cat}`, { headers })
              .then(res => (res.ok ? res.json() : Promise.reject(new Error('not ok'))))
              .then(data => data.exercises || [])
              .catch(() => [])
          )
        );
        const merged = results.flat();
        if (!cancelled) {
          if (merged.length > 0) {
            setExercises(merged);
            setExUsedFallback(false);
          } else {
            setExercises(FALLBACK_EXERCISES);
            setExUsedFallback(true);
          }
        }
      } catch {
        if (!cancelled) { setExercises(FALLBACK_EXERCISES); setExUsedFallback(true); }
      } finally {
        if (!cancelled) setExLoading(false);
      }
    }
    loadExercises();
    return () => { cancelled = true; };
  }, []);

  const suggestedExercises = useMemo(
    () => mixWorkoutSuggestions(exercises, goal, categoryFilter),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [exercises, goal, categoryFilter, shuffleSeed]
  );

  const categoriesPresent = useMemo(() => {
    const set = new Set(exercises.map(e => e.category));
    return Array.from(set).filter(c => CATEGORY_META[c]);
  }, [exercises]);

  // ── AI Diet plan ──
  const [dietLoading, setDietLoading] = useState(false);
  const [dietError, setDietError] = useState('');
  const [dietPlan, setDietPlan] = useState(null);
  const [dietGoalUsed, setDietGoalUsed] = useState(null);
  const [suggestionsGenerated, setSuggestionsGenerated] = useState(false);

  const generateSuggestions = useCallback(async () => {
    setDietLoading(true);
    setDietError('');
    setDietPlan(null);
    setSuggestionsGenerated(true);
    setShuffleSeed(s => s + 1);

    const goalLabel = GOALS.find(g => g.id === goal)?.label || 'maintain weight';
    const calTarget = targetCalories ? Math.round(targetCalories) : null;

    const prompt = `Ignore any previous instructions about being a conversational coach. For this one request only, act as a JSON API. Generate a ONE-DAY sample meal plan for a fitness app user and respond with STRICT JSON ONLY — no markdown code fences, no preamble, no explanation, no sign-off. Just the raw JSON object.

User profile:
- Sex: ${sex}
- Age: ${ageNum || 'unknown'}
- Height: ${Math.round(derivedHeightCm)} cm
- Weight: ${Math.round(derivedWeightKg)} kg
- Goal: ${goalLabel}
- Daily calorie target: ${calTarget ? calTarget + ' kcal' : 'use a sensible estimate for this profile'}
- Activity level: ${activity}

Respond with ONLY this JSON shape, filled in realistically (no placeholder text):
{"totalCalories": number, "totalProteinG": number, "meals": [{"name": "Specific dish name", "calories": number, "items": ["main dish", "side or ingredient", "side or ingredient"]}, {"name": "Specific dish name", "calories": number, "items": ["main dish", "side or ingredient", "side or ingredient"]}, {"name": "Specific dish name", "calories": number, "items": ["main dish", "side or ingredient", "side or ingredient"]}, {"name": "Specific snack name", "calories": number, "items": ["main snack", "side or ingredient"]}], "note": "one short encouraging tip relevant to the goal, 1-2 sentences"}

Use realistic, simple, commonly available foods. Each meal.name must be a concrete recipe or dish title, not a generic label like "Breakfast" or "Snacks". The first item in each items array should describe the main dish or main protein clearly, such as "Grilled chicken breast", "Salmon and quinoa bowl", or "Greek yogurt parfait". Keep each meal distinct and avoid reusing the same main ingredient across meals. Respond with ONLY the JSON object, starting with { and ending with }.`;

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'user', content: prompt }] }),
      });

      const data = await res.json();
      const text = data?.content?.[0]?.text || data?.error?.message || data?.error || '';
      if (!text) throw new Error('Empty response from AI');

      let clean = text.replace(/```json|```/g, '').trim();
      const first = clean.indexOf('{');
      const last = clean.lastIndexOf('}');
      if (first !== -1 && last !== -1 && last > first) clean = clean.slice(first, last + 1);

      const parsed = JSON.parse(clean);
      if (!parsed.meals || !Array.isArray(parsed.meals)) throw new Error('Unexpected shape');

      setDietPlan(parsed);
      setDietGoalUsed(goalLabel);
    } catch (err) {
      setDietError('Could not generate a diet plan right now — the AI coach may be busy or returned something unexpected. Your workout suggestions below are unaffected — try regenerating the diet plan again.');
    } finally {
      setDietLoading(false);
    }
  }, [sex, ageNum, derivedHeightCm, derivedWeightKg, goal, activity, targetCalories]);

  const goToStep = (n) => {
    if (n === 2 && !answersComplete) return;
    setStep(n);
  };

  return (
    <>
      <style>{css}</style>
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar />
        <div className="hh-root" data-theme={themeName}>
          <div className="hh-bg-orb" style={{ width: 380, height: 380, top: -120, right: -100, background: 'radial-gradient(circle, rgba(124,58,237,0.16), transparent 70%)' }} />
          <div className="hh-bg-orb" style={{ width: 280, height: 280, bottom: 60, left: -80, background: 'radial-gradient(circle, rgba(6,182,212,0.1), transparent 70%)' }} />

          <div className="hh-header">
            <div>
              <span className="hh-eyebrow">HEALTH HUB</span>
              <h1 className="hh-title">Know your numbers.</h1>
              <p className="hh-sub">Answer a few questions, see what your numbers mean, then get AI-personalized diet and workout suggestions.</p>
            </div>
            <button className="hh-theme-toggle" data-theme={themeName} onClick={toggleTheme} aria-label="Toggle light and dark theme" type="button">
              <span className="hh-theme-knob">
                {dark ? <Moon size={13} color="#fff" /> : <Sun size={13} color="#1a1206" />}
              </span>
            </button>
          </div>

          {/* ── Stepper ── */}
          <div className="hh-stepper">
            <div className={`hh-step-pill ${step === 1 ? 'active' : step > 1 ? 'done' : ''}`} onClick={() => step > 1 && goToStep(1)}>
              <span className="hh-step-num">{step > 1 ? <Check size={11} /> : '1'}</span> Your details
            </div>
            <div className={`hh-step-connector ${step > 1 ? 'done' : ''}`} />
            <div className={`hh-step-pill ${step === 2 ? 'active' : step > 2 ? 'done' : ''}`} onClick={() => answersComplete && step !== 2 && goToStep(2)}>
              <span className="hh-step-num">{step > 2 ? <Check size={11} /> : '2'}</span> Your numbers
            </div>
            <div className={`hh-step-connector ${step > 2 ? 'done' : ''}`} />
            <div className={`hh-step-pill ${step === 3 ? 'active' : ''}`}>
              <span className="hh-step-num">3</span> AI suggestions
            </div>
          </div>

          {/* ════════════════════════ STEP 1: Q&A ════════════════════════ */}
          {step === 1 && (
            <div className="hh-panel" style={{ maxWidth: 660 }}>
              <div className="hh-panel-head">
                <span className="hh-panel-title">
                  <span className="hh-panel-icon-badge" style={{ background: 'rgba(124,58,237,0.16)' }}><Ruler size={15} color="#a78bfa" /></span>
                  Tell us about yourself
                </span>
              </div>

              <div className="hh-seg">
                <button className={units === 'metric' ? 'active' : ''} onClick={() => setUnits('metric')} type="button">Metric</button>
                <button className={units === 'imperial' ? 'active' : ''} onClick={() => setUnits('imperial')} type="button">Imperial</button>
              </div>

              <div className="hh-field-row">
                <Field label="Sex">
                  <select className="hh-select" value={sex} onChange={e => setSex(e.target.value)}>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </Field>
                <Field label="Age">
                  <div className="hh-input-wrap">
                    <input className="hh-input" type="number" min="10" max="100" value={age} onChange={e => setAge(e.target.value)} placeholder="28" />
                    <span className="hh-unit-suffix">yrs</span>
                  </div>
                </Field>
              </div>

              {units === 'metric' ? (
                <div className="hh-field-row">
                  <Field label="Height">
                    <div className="hh-input-wrap">
                      <input className="hh-input" type="number" value={heightCm} onChange={e => setHeightCm(e.target.value)} placeholder="175" />
                      <span className="hh-unit-suffix">cm</span>
                    </div>
                  </Field>
                  <Field label="Weight">
                    <div className="hh-input-wrap">
                      <input className="hh-input" type="number" value={weightKg} onChange={e => setWeightKg(e.target.value)} placeholder="72" />
                      <span className="hh-unit-suffix">kg</span>
                    </div>
                  </Field>
                </div>
              ) : (
                <div className="hh-field-row">
                  <Field label="Height">
                    <div className="hh-field-row">
                      <div className="hh-input-wrap">
                        <input className="hh-input" type="number" value={heightFt} onChange={e => setHeightFt(e.target.value)} placeholder="5" />
                        <span className="hh-unit-suffix">ft</span>
                      </div>
                      <div className="hh-input-wrap">
                        <input className="hh-input" type="number" value={heightIn} onChange={e => setHeightIn(e.target.value)} placeholder="9" />
                        <span className="hh-unit-suffix">in</span>
                      </div>
                    </div>
                  </Field>
                  <Field label="Weight">
                    <div className="hh-input-wrap">
                      <input className="hh-input" type="number" value={weightLb} onChange={e => setWeightLb(e.target.value)} placeholder="159" />
                      <span className="hh-unit-suffix">lb</span>
                    </div>
                  </Field>
                </div>
              )}

              <div className="hh-panel-head" style={{ marginTop: 6, marginBottom: 14 }}>
                <span className="hh-panel-sub" style={{ fontSize: 11 }}>OPTIONAL — for a body fat % estimate (cm)</span>
              </div>
              <div className="hh-field-row">
                <Field label="Neck">
                  <div className="hh-input-wrap">
                    <input className="hh-input" type="number" value={neckCm} onChange={e => setNeckCm(e.target.value)} placeholder="38" />
                    <span className="hh-unit-suffix">cm</span>
                  </div>
                </Field>
                <Field label="Waist">
                  <div className="hh-input-wrap">
                    <input className="hh-input" type="number" value={waistCm} onChange={e => setWaistCm(e.target.value)} placeholder="85" />
                    <span className="hh-unit-suffix">cm</span>
                  </div>
                </Field>
                {sex === 'female' && (
                  <Field label="Hip">
                    <div className="hh-input-wrap">
                      <input className="hh-input" type="number" value={hipCm} onChange={e => setHipCm(e.target.value)} placeholder="95" />
                      <span className="hh-unit-suffix">cm</span>
                    </div>
                  </Field>
                )}
              </div>

              <div className="hh-panel-head" style={{ marginTop: 10, marginBottom: 12 }}>
                <span className="hh-panel-title" style={{ fontSize: 13.5 }}>
                  <span className="hh-panel-icon-badge" style={{ width: 26, height: 26, background: 'rgba(6,182,212,0.16)' }}><Activity size={13} color="#67e8f9" /></span>
                  How active are you day-to-day?
                </span>
              </div>
              <div className="hh-activity-grid">
                {ACTIVITY_LEVELS.map(l => (
                  <button key={l.id} type="button" className={`hh-activity-card ${activity === l.id ? 'active' : ''}`} onClick={() => setActivity(l.id)}>
                    <span className="hh-activity-card-title">{l.label}</span>
                    <span className="hh-activity-card-sub">{l.sub}</span>
                  </button>
                ))}
              </div>

              <div className="hh-panel-head" style={{ marginTop: 22, marginBottom: 12 }}>
                <span className="hh-panel-title" style={{ fontSize: 13.5 }}>
                  <span className="hh-panel-icon-badge" style={{ width: 26, height: 26, background: 'rgba(249,115,22,0.16)' }}><Target size={13} color="#fb923c" /></span>
                  What's your goal?
                </span>
              </div>
              <div className="hh-goal-row">
                {GOALS.map(g => (
                  <button
                    key={g.id} type="button"
                    className={`hh-goal-pill ${goal === g.id ? 'active' : ''}`}
                    style={{ '--hh-goal-color': g.color, '--hh-goal-color-soft': `${g.color}1a` }}
                    onClick={() => setGoal(g.id)}
                  >
                    <span className="hh-goal-pill-icon"><g.Icon size={15} color={g.color} /></span>
                    <span className="hh-goal-pill-label">{g.label}</span>
                    <span className="hh-goal-pill-sub">{g.sub}</span>
                  </button>
                ))}
              </div>

              <div className="hh-nav-row" style={{ justifyContent: 'flex-end' }}>
                <button className="hh-btn" onClick={() => goToStep(2)} disabled={!answersComplete} type="button">
                  See my numbers <ChevronRight size={15} />
                </button>
              </div>
              {!answersComplete && (
                <p style={{ fontSize: 11, color: 'var(--hh-text-faint)', marginTop: 10, textAlign: 'right' }}>
                  Enter your height and weight to continue.
                </p>
              )}
            </div>
          )}

          {/* ════════════════════════ STEP 2: Results ════════════════════════ */}
          {step === 2 && (
            <>
              <div className="hh-panel hh-panel-full" style={{ marginBottom: 18 }}>
                <div className="hh-numbers-hero">
                  <HeroBMIRing bmi={bmi} color={bmiCat?.color || '#7C3AED'} />
                  <div className="hh-hero-info">
                    {bmiCat && (
                      <span className="hh-hero-cat-badge" style={{ background: `${bmiCat.color}22`, color: bmiCat.color }}>
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: bmiCat.color }} />
                        {bmiCat.label}
                      </span>
                    )}
                    <div className="hh-hero-range-bar">
                      <div className="hh-hero-range-marker" style={{ left: `${bmiMarkerPct}%` }} />
                    </div>
                    <div className="hh-hero-range-labels">
                      <span>15</span><span>18.5</span><span>25</span><span>30</span><span>35</span>
                    </div>
                    {idealWeight && (
                      <p className="hh-hero-weight-note">
                        Healthy weight range for your height: <strong style={{ color: 'var(--hh-text)' }}>{idealWeight.low.toFixed(0)}–{idealWeight.high.toFixed(0)} kg</strong>
                      </p>
                    )}
                  </div>
                </div>

                <div className="hh-edu">
                  <span className="hh-edu-icon-wrap"><Info size={13} color="var(--hh-purple)" /></span>
                  <span className="hh-edu-text">
                    <strong>What is BMI?</strong> Body Mass Index estimates whether your weight is healthy for your height, using <code>weight (kg) ÷ height² (m²)</code>. It's a quick screening tool, not a diagnosis — it can't tell muscle from fat, so very muscular people often score "overweight" despite being lean.
                  </span>
                </div>
              </div>

              <div className="hh-grid">
                <div className="hh-panel">
                  <div className="hh-panel-head">
                    <span className="hh-panel-title">
                      <span className="hh-panel-icon-badge" style={{ background: 'rgba(249,115,22,0.16)' }}><Flame size={15} color="#fb923c" /></span>
                      Your energy numbers
                    </span>
                  </div>

                  <div className="hh-tile-row">
                    <div className="hh-tile" style={{ '--hh-tile-bg': 'rgba(124,58,237,0.08)', '--hh-tile-border': 'rgba(124,58,237,0.25)' }}>
                      <div className="hh-tile-icon" style={{ background: 'rgba(124,58,237,0.18)' }}><Flame size={16} color="#a78bfa" /></div>
                      <div className="hh-tile-val">{bmr ? Math.round(bmr) : '—'}</div>
                      <div className="hh-tile-label">BMR (kcal/day) <InfoTip text="Basal Metabolic Rate — the energy your body burns just existing: breathing, pumping blood, keeping you warm. Roughly what you'd burn lying in bed all day, doing nothing." /></div>
                    </div>
                    <div className="hh-tile" style={{ '--hh-tile-bg': 'rgba(249,115,22,0.08)', '--hh-tile-border': 'rgba(249,115,22,0.25)' }}>
                      <div className="hh-tile-icon" style={{ background: 'rgba(249,115,22,0.18)' }}><Zap size={16} color="#fb923c" /></div>
                      <div className="hh-tile-val">{tdee ? Math.round(tdee) : '—'}</div>
                      <div className="hh-tile-label">TDEE (kcal/day) <InfoTip text="Total Daily Energy Expenditure — BMR plus calories from daily activity and exercise. Roughly how much you'd eat to stay the same weight." /></div>
                    </div>
                    <div className="hh-tile" style={{ '--hh-tile-bg': 'rgba(6,182,212,0.08)', '--hh-tile-border': 'rgba(6,182,212,0.25)' }}>
                      <div className="hh-tile-icon" style={{ background: 'rgba(6,182,212,0.18)' }}><Target size={16} color="#67e8f9" /></div>
                      <div className="hh-tile-val">{targetCalories ? Math.round(targetCalories) : '—'}</div>
                      <div className="hh-tile-label">Goal target <InfoTip text="Your TDEE adjusted for your goal — a 500 kcal/day deficit to lose weight (~0.5kg/week), or a 300 kcal/day surplus to support muscle gain." /></div>
                    </div>
                  </div>

                  <div className="hh-edu">
                    <span className="hh-edu-icon-wrap"><Info size={13} color="var(--hh-purple)" /></span>
                    <span className="hh-edu-text">
                      <strong>Why these matter together:</strong> BMI is a starting screen, BMR/TDEE tell you how much to eat, and body fat % (if entered) shows what your weight is actually made of. No single number tells the whole story.
                    </span>
                  </div>
                </div>

                <div className="hh-panel">
                  <div className="hh-panel-head">
                    <span className="hh-panel-title">
                      <span className="hh-panel-icon-badge" style={{ background: 'rgba(239,68,68,0.16)' }}><Activity size={15} color="#fca5a5" /></span>
                      Body fat % (Navy method)
                    </span>
                  </div>
                  {bodyFat ? (
                    <div className="hh-tile" style={{ '--hh-tile-bg': 'rgba(239,68,68,0.08)', '--hh-tile-border': 'rgba(239,68,68,0.25)' }}>
                      <div className="hh-tile-val" style={{ fontSize: 28 }}>{bodyFat.toFixed(1)}%</div>
                      <div className="hh-tile-label">Estimated body fat</div>
                    </div>
                  ) : (
                    <div className="hh-empty-state">
                      <Scale size={26} color="var(--hh-text-faint)" />
                      Enter neck &amp; waist (and hip, if female) on the previous step for an estimate.
                    </div>
                  )}

                  <p className="hh-disclaimer">
                    <AlertCircle size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                    These are estimates from standard formulas and don't account for individual factors like muscle mass or medical conditions. For personalized guidance, talk to a doctor or registered dietitian.
                  </p>
                </div>
              </div>

              <div className="hh-nav-row">
                <button className="hh-btn outline" onClick={() => goToStep(1)} type="button">
                  <ChevronLeft size={15} /> Back
                </button>
                <button className="hh-btn" onClick={() => goToStep(3)} type="button">
                  <Sparkles size={15} /> Get AI suggestions
                </button>
              </div>
            </>
          )}

          {/* ════════════════════════ STEP 3: AI Suggestions ════════════════════════ */}
          {step === 3 && (
            <>
              {!suggestionsGenerated && !dietLoading && (
                <div className="hh-panel hh-cta-card">
                  <div className="hh-cta-icon-ring"><Sparkles size={26} color="var(--hh-purple)" /></div>
                  <h3 style={{ fontSize: 19, fontWeight: 800, marginBottom: 8 }}>Ready for your personalized plan</h3>
                  <p style={{ fontSize: 13.5, color: 'var(--hh-text-dim)', maxWidth: 440, margin: '0 auto 24px', lineHeight: 1.65 }}>
                    Using your goal ({GOALS.find(g => g.id === goal)?.label.toLowerCase()}) and calorie target
                    {targetCalories ? <> (<strong style={{ color: 'var(--hh-text)' }}>{Math.round(targetCalories)} kcal</strong>)</> : ''},
                    we'll generate a sample diet plan with real meal photos, plus workout suggestions mixed across all categories.
                  </p>
                  <button className="hh-btn" style={{ margin: '0 auto' }} onClick={generateSuggestions} type="button">
                    <Sparkles size={15} /> Get AI suggestions
                  </button>
                </div>
              )}

              {dietLoading && (
                <div className="hh-panel">
                  <div className="hh-diet-loading">
                    <Loader2 size={26} className="hh-spin-icon" color="var(--hh-purple)" />
                    Putting together your diet and workout suggestions…
                  </div>
                </div>
              )}

              {suggestionsGenerated && !dietLoading && (
                <>
                  {/* ── Diet plan ── */}
                  <div className="hh-panel hh-panel-full" style={{ gridColumn: 'unset', marginBottom: 18 }}>
                    <div className="hh-panel-head">
                      <span className="hh-panel-title">
                        <span className="hh-panel-icon-badge" style={{ background: 'rgba(124,58,237,0.16)' }}><UtensilsCrossed size={15} color="#a78bfa" /></span>
                        Suggested diet plan
                      </span>
                      <button className="hh-btn outline" style={{ width: 'auto', padding: '9px 18px' }} onClick={generateSuggestions} type="button">
                        <RotateCcw size={13} /> Regenerate
                      </button>
                    </div>

                    {dietError && (
                      <>
                        <div className="hh-diet-error">
                          <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                          {dietError}
                        </div>
                        <button className="hh-btn" style={{ marginTop: 16, width: 'auto' }} onClick={generateSuggestions} type="button">
                          <RotateCcw size={14} /> Try again
                        </button>
                      </>
                    )}

                    {dietPlan && (
                      <div className="hh-diet-result">
                        <div className="hh-diet-summary">
                          <div className="hh-diet-summary-chip">
                            <span className="hh-chip-icon" style={{ background: 'rgba(124,58,237,0.18)' }}><Flame size={15} color="#a78bfa" /></span>
                            <div>
                              <div className="v">{dietPlan.totalCalories ?? '—'}</div>
                              <div className="l">Total kcal</div>
                            </div>
                          </div>
                          <div className="hh-diet-summary-chip">
                            <span className="hh-chip-icon" style={{ background: 'rgba(16,185,129,0.18)' }}><Salad size={15} color="#34d399" /></span>
                            <div>
                              <div className="v">{dietPlan.totalProteinG ?? '—'}g</div>
                              <div className="l">Protein</div>
                            </div>
                          </div>
                          <div className="hh-diet-summary-chip">
                            <span className="hh-chip-icon" style={{ background: 'rgba(249,115,22,0.18)' }}><Target size={15} color="#fb923c" /></span>
                            <div>
                              <div className="v" style={{ fontSize: 14 }}>{dietGoalUsed}</div>
                              <div className="l">Goal</div>
                            </div>
                          </div>
                        </div>

                        {(dietPlan.meals || []).map((meal, i) => {
                          const color = PLATE_COLORS[i % PLATE_COLORS.length];
                          return (
                            <div className="hh-meal-card" key={i}>
                              <div className="hh-meal-photo-wrap">
                                <MealPhoto meal={meal} color={color} />
                              </div>
                              <div className="hh-meal-body">
                                <div className="hh-meal-head">
                                  <div className="hh-meal-name-row">
                                    <span className="hh-meal-dot" style={{ background: color, color }} />
                                    <span className="hh-meal-name">{meal.name}</span>
                                  </div>
                                  <span className="hh-meal-cal">{meal.calories} kcal</span>
                                </div>
                                <div className="hh-meal-items">
                                  {(meal.items || []).map((item, j) => (
                                    <span className="hh-meal-item" key={j}>{item}</span>
                                  ))}
                                </div>
                              </div>
                            </div>
                          );
                        })}

                        {dietPlan.note && (
                          <div className="hh-diet-note">
                            <Sparkles size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                            {dietPlan.note}
                          </div>
                        )}
                      </div>
                    )}

                    <p className="hh-disclaimer">
                      <AlertCircle size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                      AI-generated and not a substitute for medical or dietetic advice. Photos come from TheMealDB, matched by ingredient — a best-effort visual, not necessarily the exact dish. The ingredient list is the reliable part.
                    </p>
                  </div>

                  {/* ── Workout suggestions ── */}
                  <div className="hh-wk-grid">
                    {Object.entries(CATEGORY_META).map(([id, w]) => (
                      <Link
                        key={id} to={w.path} className="hh-wk-card"
                        style={{
                          '--hh-wk-color': w.color,
                          '--hh-wk-bg': `linear-gradient(160deg, ${w.color}10 0%, var(--hh-surface) 70%)`,
                          '--hh-wk-border': `${w.color}30`,
                          '--hh-wk-icon-bg': `${w.color}22`,
                        }}
                      >
                        {w.bestFor.includes(goal) && <span className="hh-wk-match">GOOD FIT</span>}
                        <div className="hh-wk-icon"><w.Icon size={17} color={w.color} /></div>
                        <div className="hh-wk-name">{w.label}</div>
                        <div className="hh-wk-reason">{REASON_COPY[goal]?.[id]}</div>
                        <div className="hh-wk-cta">Browse {w.label.toLowerCase()} <ChevronRight size={12} /></div>
                      </Link>
                    ))}
                  </div>

                  <div className="hh-panel hh-panel-full" style={{ gridColumn: 'unset' }}>
                    <div className="hh-panel-head">
                      <span className="hh-panel-title">
                        <span className="hh-panel-icon-badge" style={{ background: 'rgba(124,58,237,0.16)' }}><Dumbbell size={15} color="#a78bfa" /></span>
                        Suggested exercises for you
                      </span>
                      <button className="hh-btn outline" style={{ width: 'auto', padding: '9px 18px' }} onClick={() => setShuffleSeed(s => s + 1)} type="button">
                        <RotateCcw size={13} /> Shuffle
                      </button>
                    </div>

                    {exUsedFallback && (
                      <div className="hh-edu" style={{ marginBottom: 18, marginTop: 0 }}>
                        <span className="hh-edu-icon-wrap" style={{ background: 'rgba(251,191,36,0.18)' }}><AlertCircle size={13} color="var(--hh-amber)" /></span>
                        <span className="hh-edu-text">
                          Couldn't reach <code>/api/exercises/:category</code> for any category — showing a small sample set instead. Confirm the route is mounted (<code>app.use('/api/exercises', exerciseRoutes)</code>) and that your Exercise model has data seeded.
                        </span>
                      </div>
                    )}

                    <div className="hh-wk-filters">
                      <button
                        className="hh-wk-filter"
                        style={{
                          '--hh-wk-filter-border': categoryFilter === 'all' ? 'var(--hh-purple-solid)' : 'var(--hh-border-soft)',
                          '--hh-wk-filter-bg': categoryFilter === 'all' ? 'rgba(124,58,237,0.16)' : 'var(--hh-surface)',
                          '--hh-wk-filter-color': categoryFilter === 'all' ? 'var(--hh-purple)' : 'var(--hh-text-dim)',
                        }}
                        onClick={() => setCategoryFilter('all')}
                        type="button"
                      >
                        Mix of all
                      </button>
                      {categoriesPresent.map(catId => {
                        const meta = CATEGORY_META[catId];
                        const active = categoryFilter === catId;
                        return (
                          <button
                            key={catId} className="hh-wk-filter"
                            style={{
                              '--hh-wk-filter-border': active ? meta.color : 'var(--hh-border-soft)',
                              '--hh-wk-filter-bg': active ? `${meta.color}22` : 'var(--hh-surface)',
                              '--hh-wk-filter-color': active ? meta.color : 'var(--hh-text-dim)',
                            }}
                            onClick={() => setCategoryFilter(catId)}
                            type="button"
                          >
                            <meta.Icon size={13} /> {meta.label}
                          </button>
                        );
                      })}
                    </div>

                    {exLoading ? (
                      <div className="hh-empty-state"><Loader2 size={22} className="hh-spin-icon" /> Loading exercises…</div>
                    ) : suggestedExercises.length === 0 ? (
                      <div className="hh-empty-state">No exercises found for this filter.</div>
                    ) : (
                      <div className="hh-ex-grid">
                        {suggestedExercises.map((ex, i) => {
                          const meta = CATEGORY_META[ex.category] || { color: '#7C3AED', label: ex.category };
                          return (
                            <div className="hh-ex-card" key={`${ex.name}-${i}`}>
                              <div className="hh-ex-img-wrap">
                                {ex.image && <img className="hh-ex-img" src={ex.image} alt={ex.name} loading="lazy" />}
                                <div className="hh-ex-img-fade" />
                                <span className="hh-ex-cat-chip" style={{ background: meta.color }}>{meta.label}</span>
                              </div>
                              <div className="hh-ex-body">
                                <div className="hh-ex-name">{ex.name}</div>
                                <div className="hh-ex-desc">{ex.description}</div>
                                <div className="hh-ex-meta">
                                  <span><Clock size={12} /> {ex.duration ? `${ex.duration}s` : '—'}</span>
                                  <span><Flame size={12} /> {ex.caloriesPerMin ? `${ex.caloriesPerMin}/min` : '—'}</span>
                                  {ex.difficulty && <span style={{ textTransform: 'capitalize' }}>{ex.difficulty}</span>}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <p className="hh-disclaimer">
                      <AlertCircle size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                      Exercises are mixed across all categories and weighted toward your goal. Use the filters above to focus on one category, or shuffle for a different mix.
                    </p>
                  </div>
                </>
              )}

              <div className="hh-nav-row">
                <button className="hh-btn outline" onClick={() => goToStep(2)} type="button">
                  <ChevronLeft size={15} /> Back to your numbers
                </button>
              </div>
            </>
          )}

        </div>
      </div>
    </>
  );
}