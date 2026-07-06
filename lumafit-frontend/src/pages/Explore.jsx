import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import SaveButton from '../components/SaveButton';
import { useTheme } from '../context/ThemeContext';
import {
  Search, Flame, Zap, Heart, Dumbbell, Clock,
  X, Play, Pause, RotateCcw, Check,
  ChevronLeft, ChevronRight,
} from 'lucide-react';

/* ═══════════════════════════════════════════════
   STYLES
═══════════════════════════════════════════════ */
const css = `
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800;900&family=Bebas+Neue&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}

@keyframes fadeUp   {from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeIn   {from{opacity:0}to{opacity:1}}
@keyframes shimmer  {0%{background-position:-200% center}100%{background-position:200% center}}
@keyframes pulse    {0%,100%{opacity:.6;transform:scale(1)}50%{opacity:1;transform:scale(1.2)}}
@keyframes spin     {to{transform:rotate(360deg)}}
@keyframes popIn    {from{opacity:0;transform:scale(.92) translateY(16px)}to{opacity:1;transform:scale(1) translateY(0)}}
@keyframes countAnim{from{opacity:0;transform:scale(1.3)}to{opacity:1;transform:scale(1)}}

/* ── ROOT ── */
.xp{min-height:100vh;background:#090910;font-family:'Manrope',sans-serif;color:#fff;overflow-x:hidden}

/* ── NAV ── */
.xp-nav{
  position:sticky;top:0;z-index:200;
  display:flex;align-items:center;gap:12px;
  padding:0 28px;height:56px;
  background:rgba(9,9,16,.9);backdrop-filter:blur(18px);
  border-bottom:1px solid rgba(255,255,255,.06);
}
.xp-logo{display:flex;align-items:center;gap:8px;text-decoration:none}
.xp-logo-mark{
  width:28px;height:28px;border-radius:7px;
  background:linear-gradient(135deg,#7C3AED,#4F46E5);
  display:flex;align-items:center;justify-content:center;
  font-weight:900;font-size:13px;color:#fff;
  box-shadow:0 0 14px rgba(124,58,237,.4);
}
.xp-logo-text{font-size:15px;font-weight:800;color:#fff}
.xp-logo-text span{color:#a78bfa}
.xp-nav-links{display:flex;gap:2px;margin-left:6px}
.xp-nav-link{
  padding:5px 12px;border-radius:7px;font-size:12px;
  font-weight:600;color:rgba(255,255,255,.38);text-decoration:none;
  transition:color .2s,background .2s;
}
.xp-nav-link:hover,.xp-nav-link.act{color:#fff;background:rgba(255,255,255,.06)}
.xp-nav-sp{flex:1}
.xp-nav-btn{
  padding:7px 16px;border-radius:8px;border:none;
  background:linear-gradient(135deg,#7C3AED,#4F46E5);
  color:#fff;font-size:12px;font-weight:700;
  font-family:'Manrope',sans-serif;cursor:pointer;
  box-shadow:0 0 16px rgba(124,58,237,.3);
  transition:transform .2s,box-shadow .2s;
}
.xp-nav-btn:hover{transform:translateY(-1px);box-shadow:0 4px 20px rgba(124,58,237,.5)}

/* ── COMPACT HERO + CONTROLS ── */
.xp-top{
  padding:28px 28px 0;
  display:grid;
  grid-template-columns:1fr auto;
  gap:0 32px;
  align-items:start;
  animation:fadeUp .5s ease both;
}

/* Left: title block */
.xp-title-block{display:flex;flex-direction:column;gap:6px}
.xp-eyebrow{
  display:inline-flex;align-items:center;gap:6px;
  background:rgba(124,58,237,.15);border:1px solid rgba(124,58,237,.28);
  border-radius:99px;padding:3px 11px;
  font-size:10px;letter-spacing:.14em;font-weight:700;color:#c4b5fd;
  width:fit-content;
}
.xp-dot{width:5px;height:5px;border-radius:50%;background:#7C3AED;box-shadow:0 0 6px #7C3AED;animation:pulse 2s ease-in-out infinite}
.xp-title{
  font-family:'Bebas Neue',sans-serif;
  font-size:clamp(38px,5vw,62px);
  line-height:.95;letter-spacing:.02em;color:#fff;
}
.xp-title em{
  font-style:normal;
  background:linear-gradient(90deg,#7C3AED,#a78bfa,#6366F1);
  background-size:200% 100%;
  -webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;
  animation:shimmer 3s linear infinite;
}
.xp-sub{font-size:12.5px;color:rgba(255,255,255,.32);font-weight:400;line-height:1.6;max-width:380px}

/* Right: stat pills */
.xp-stat-pills{
  display:flex;flex-direction:column;gap:6px;
  padding-top:6px;
}
.xp-stat-row{display:flex;gap:6px;flex-wrap:wrap}
.xp-stat-pill{
  display:flex;align-items:center;gap:7px;
  padding:7px 13px;border-radius:10px;
  background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);
  font-size:12px;font-weight:700;color:#fff;
  cursor:pointer;transition:all .18s;
  text-decoration:none;
}
.xp-stat-pill:hover{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.14)}
.xp-stat-pill.sp-cardio  {border-color:rgba(249,115,22,.25);background:rgba(249,115,22,.07)}
.xp-stat-pill.sp-strength{border-color:rgba(124,58,237,.25);background:rgba(124,58,237,.07)}
.xp-stat-pill.sp-yoga    {border-color:rgba(6,182,212,.25); background:rgba(6,182,212,.07)}
.xp-stat-pill.sp-hiit    {border-color:rgba(239,68,68,.25); background:rgba(239,68,68,.07)}
.xp-stat-num{font-family:'Bebas Neue',sans-serif;font-size:20px;line-height:1}
.xp-stat-lbl{font-size:10px;font-weight:700;letter-spacing:.08em;opacity:.55}

/* ── FILTER BAR ── */
.xp-bar{
  padding:16px 28px 0;
  display:flex;flex-direction:column;gap:10px;
  animation:fadeUp .5s .06s ease both;
}
.xp-search-wrap{position:relative;max-width:440px}
.xp-search-ico{position:absolute;left:13px;top:50%;transform:translateY(-50%);color:rgba(255,255,255,.25);pointer-events:none;display:flex}
.xp-search{
  width:100%;padding:11px 40px;
  background:rgba(255,255,255,.05);border:1.5px solid rgba(255,255,255,.08);
  border-radius:10px;color:#fff;
  font-size:13px;font-family:'Manrope',sans-serif;font-weight:500;
  outline:none;transition:border-color .2s,box-shadow .2s;
}
.xp-search::placeholder{color:rgba(255,255,255,.2)}
.xp-search:focus{border-color:rgba(124,58,237,.5);box-shadow:0 0 0 3px rgba(124,58,237,.1)}
.xp-search-clr{
  position:absolute;right:10px;top:50%;transform:translateY(-50%);
  background:rgba(255,255,255,.09);border:none;cursor:pointer;
  color:rgba(255,255,255,.5);width:20px;height:20px;border-radius:50%;
  display:flex;align-items:center;justify-content:center;transition:background .2s;
}
.xp-search-clr:hover{background:rgba(255,255,255,.16)}

.xp-tabs{display:flex;gap:6px;flex-wrap:wrap}
.xp-tab{
  display:flex;align-items:center;gap:6px;
  padding:7px 14px;border-radius:8px;
  border:1.5px solid rgba(255,255,255,.07);
  font-size:12px;font-weight:700;cursor:pointer;
  font-family:'Manrope',sans-serif;
  transition:all .18s;background:rgba(255,255,255,.03);
  color:rgba(255,255,255,.38);
}
.xp-tab:hover{color:#fff;background:rgba(255,255,255,.07);border-color:rgba(255,255,255,.12)}
.xp-tab-n{font-size:10px;opacity:.45;font-weight:600}
.xp-tab.ta.t-all     {background:rgba(124,58,237,.13);border-color:rgba(124,58,237,.38);color:#c4b5fd}
.xp-tab.ta.t-cardio  {background:rgba(249,115,22,.1); border-color:rgba(249,115,22,.35);color:#fb923c}
.xp-tab.ta.t-strength{background:rgba(124,58,237,.1); border-color:rgba(124,58,237,.35);color:#a78bfa}
.xp-tab.ta.t-yoga    {background:rgba(6,182,212,.1);  border-color:rgba(6,182,212,.35); color:#22d3ee}
.xp-tab.ta.t-hiit    {background:rgba(239,68,68,.1);  border-color:rgba(239,68,68,.35); color:#f87171}

.xp-diffs{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.xp-dlbl{font-size:10px;font-weight:700;letter-spacing:.1em;color:rgba(255,255,255,.22)}
.xp-dpill{
  padding:4px 12px;border-radius:99px;font-size:11px;font-weight:700;
  border:1.5px solid rgba(255,255,255,.08);cursor:pointer;
  font-family:'Manrope',sans-serif;transition:all .18s;
  background:transparent;color:rgba(255,255,255,.32);
}
.xp-dpill:hover{color:#fff;border-color:rgba(255,255,255,.18)}
.xp-dpill.da.d-all        {background:rgba(124,58,237,.13);border-color:rgba(124,58,237,.4);color:#c4b5fd}
.xp-dpill.da.d-beginner   {background:rgba(34,197,94,.1); border-color:rgba(34,197,94,.38);color:#86efac}
.xp-dpill.da.d-intermediate{background:rgba(234,179,8,.1);border-color:rgba(234,179,8,.38);color:#fde047}
.xp-dpill.da.d-advanced   {background:rgba(239,68,68,.1); border-color:rgba(239,68,68,.38);color:#fca5a5}

/* ── RESULTS ROW ── */
.xp-results{
  padding:12px 28px 0;
  display:flex;align-items:center;gap:10px;
  font-size:12px;color:rgba(255,255,255,.28);font-weight:600;
  animation:fadeUp .4s .1s ease both;
}
.xp-results strong{color:#a78bfa}
.xp-results-line{flex:1;height:1px;background:rgba(255,255,255,.05)}
.xp-results-hint{font-size:10px;opacity:.6}

/* ── UNIFORM CARD GRID ── */
.xp-grid{
  padding:14px 28px 24px;
  display:grid;
  grid-template-columns:repeat(auto-fill,minmax(220px,1fr));
  gap:12px;
  animation:fadeUp .4s .12s ease both;
}

/* ── CARD ── */
.xp-card{
  border-radius:13px;overflow:hidden;
  position:relative;cursor:pointer;
  display:flex;flex-direction:column;
  border:1px solid rgba(255,255,255,.06);
  background:#0e0e1b;
  transition:transform .24s cubic-bezier(.34,1.4,.64,1),box-shadow .24s ease,border-color .24s;
  animation:fadeUp .4s ease both;
  height:100%;
}
.xp-card.cc-cardio  {--cc:#F97316;--cd:rgba(249,115,22,.12);--cb:rgba(249,115,22,.3)}
.xp-card.cc-strength{--cc:#7C3AED;--cd:rgba(124,58,237,.12);--cb:rgba(124,58,237,.3)}
.xp-card.cc-yoga    {--cc:#06B6D4;--cd:rgba(6,182,212,.12); --cb:rgba(6,182,212,.3)}
.xp-card.cc-hiit    {--cc:#EF4444;--cd:rgba(239,68,68,.12); --cb:rgba(239,68,68,.3)}
.xp-card:hover{
  transform:translateY(-4px);
  border-color:var(--cb);
  box-shadow:0 14px 40px rgba(0,0,0,.5),0 0 0 1px var(--cb),inset 0 1px 0 rgba(255,255,255,.05);
}
/* left accent */
.xp-card::before{
  content:'';position:absolute;left:0;top:0;bottom:0;width:3px;
  background:var(--cc);border-radius:13px 0 0 13px;
  opacity:0;transition:opacity .2s;
}
.xp-card:hover::before{opacity:1}

/* fixed-height image */
.xp-card-img{
  position:relative;overflow:hidden;
  height:140px;flex-shrink:0;
}
.xp-card-img img{
  width:100%;height:100%;object-fit:cover;display:block;
  transition:transform .5s ease;
}
.xp-card:hover .xp-card-img img{transform:scale(1.08)}
.xp-card-scrim{
  position:absolute;inset:0;
  background:linear-gradient(to top,rgba(9,9,16,.95) 0%,rgba(9,9,16,.15) 55%,transparent 100%);
}
.xp-card-badge{
  position:absolute;top:9px;left:9px;
  padding:2px 8px;border-radius:99px;
  font-size:8px;font-weight:800;letter-spacing:.14em;
  background:var(--cd);color:var(--cc);border:1px solid var(--cb);
  backdrop-filter:blur(8px);
}
.xp-card-cal{
  position:absolute;top:9px;right:9px;
  display:flex;align-items:center;gap:3px;
  background:rgba(9,9,16,.6);backdrop-filter:blur(8px);
  border:1px solid rgba(255,255,255,.09);border-radius:6px;
  padding:2px 6px;font-size:10px;font-weight:700;color:#fff;
}
.xp-card-play{
  position:absolute;bottom:8px;right:8px;
  width:30px;height:30px;border-radius:8px;
  background:var(--cc);border:none;cursor:pointer;
  display:flex;align-items:center;justify-content:center;
  opacity:0;transform:scale(.75) translateY(4px);
  transition:opacity .2s,transform .22s cubic-bezier(.34,1.4,.64,1);
  color:#fff;
}
.xp-card:hover .xp-card-play{opacity:1;transform:scale(1) translateY(0)}

/* body — fixed height so all cards align */
.xp-card-body{
  padding:12px;
  display:flex;flex-direction:column;gap:5px;
  flex:1;
}
.xp-card-meta{display:flex;align-items:center;gap:5px}
.xp-card-diff{
  font-size:8px;font-weight:800;letter-spacing:.1em;
  padding:2px 7px;border-radius:99px;flex-shrink:0;
}
.df-beginner    {background:rgba(34,197,94,.12); color:#86efac}
.df-intermediate{background:rgba(234,179,8,.12); color:#fde047}
.df-advanced    {background:rgba(239,68,68,.12); color:#fca5a5}
.xp-card-muscle{
  font-size:10px;font-weight:600;color:rgba(255,255,255,.26);
  margin-left:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:80px;
}
.xp-card-name{
  font-size:13.5px;font-weight:800;color:#fff;line-height:1.25;
  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;
}
.xp-card-desc{
  font-size:11px;color:rgba(255,255,255,.3);line-height:1.6;font-weight:400;
  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;
  flex:1;
}
.xp-card-foot{
  display:flex;align-items:center;gap:8px;
  padding-top:8px;border-top:1px solid rgba(255,255,255,.05);
  margin-top:auto;
}
.xp-card-stat{
  display:flex;align-items:center;gap:3px;
  font-size:10px;font-weight:600;color:rgba(255,255,255,.28);
}
.xp-card-go{
  margin-left:auto;display:flex;align-items:center;gap:4px;
  padding:4px 9px;border-radius:6px;border:none;cursor:pointer;
  background:var(--cd);color:var(--cc);
  font-size:10px;font-weight:700;font-family:'Manrope',sans-serif;
  transition:background .2s,transform .15s;
}
.xp-card-go:hover{background:var(--cb);transform:scale(1.05)}

/* ── PAGINATION ── */
.xp-page{
  padding:0 28px 48px;
  display:flex;align-items:center;justify-content:center;gap:8px;
  animation:fadeUp .4s .14s ease both;
}
.xp-page-info{font-size:12px;color:rgba(255,255,255,.28);font-weight:600;margin-right:4px}
.xp-page-btn{
  width:34px;height:34px;border-radius:8px;border:1.5px solid rgba(255,255,255,.08);
  background:rgba(255,255,255,.04);color:rgba(255,255,255,.5);
  display:flex;align-items:center;justify-content:center;cursor:pointer;
  transition:all .18s;font-family:'Manrope',sans-serif;font-size:12px;font-weight:700;
}
.xp-page-btn:hover:not(:disabled){background:rgba(255,255,255,.09);color:#fff;border-color:rgba(255,255,255,.16)}
.xp-page-btn:disabled{opacity:.3;cursor:not-allowed}
.xp-page-btn.active{background:rgba(124,58,237,.2);border-color:rgba(124,58,237,.45);color:#c4b5fd}
.xp-page-dots{color:rgba(255,255,255,.2);font-size:12px;padding:0 2px}

/* ── EMPTY ── */
.xp-empty{
  grid-column:1/-1;display:flex;flex-direction:column;
  align-items:center;justify-content:center;padding:60px 20px;
}
.xp-empty-ic{
  width:52px;height:52px;border-radius:12px;
  background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);
  display:flex;align-items:center;justify-content:center;font-size:22px;margin-bottom:12px;
}
.xp-empty p{font-size:13px;font-weight:600;color:rgba(255,255,255,.28)}

/* ════════════════════════════════
   TIMER MODAL
════════════════════════════════ */
.xp-backdrop{
  position:fixed;inset:0;z-index:500;
  background:rgba(4,4,10,.9);backdrop-filter:blur(14px);
  display:flex;align-items:center;justify-content:center;padding:20px;
  animation:fadeIn .2s ease;
}
.xp-modal{
  width:100%;max-width:480px;
  background:#0e0e1b;border-radius:20px;
  border:1px solid rgba(255,255,255,.08);
  overflow:hidden;box-shadow:0 28px 72px rgba(0,0,0,.7);
  animation:popIn .28s cubic-bezier(.34,1.4,.64,1) both;
  position:relative;
}
.xp-mhead{position:relative;height:200px;overflow:hidden;flex-shrink:0}
.xp-mhead img{width:100%;height:100%;object-fit:cover}
.xp-mhead-scrim{
  position:absolute;inset:0;
  background:linear-gradient(to top,#0e0e1b 0%,rgba(14,14,27,.35) 55%,transparent 100%);
}
.xp-mclose{
  position:absolute;top:12px;right:12px;
  width:30px;height:30px;border-radius:8px;
  background:rgba(0,0,0,.5);border:1px solid rgba(255,255,255,.12);
  color:rgba(255,255,255,.65);cursor:pointer;
  display:flex;align-items:center;justify-content:center;transition:background .2s;
}
.xp-mclose:hover{background:rgba(239,68,68,.2);color:#fca5a5}
.xp-mbadges{
  position:absolute;bottom:12px;left:14px;
  display:flex;gap:6px;
}
.xp-mbadge{
  padding:2px 9px;border-radius:99px;
  font-size:9px;font-weight:800;letter-spacing:.12em;
  backdrop-filter:blur(8px);
}

.xp-mbody{padding:20px 22px 24px}
.xp-mname{font-size:22px;font-weight:900;color:#fff;line-height:1.2;margin-bottom:5px}
.xp-mdesc{font-size:12.5px;color:rgba(255,255,255,.38);line-height:1.65;margin-bottom:16px}
.xp-mchips{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:18px}
.xp-mchip{
  display:flex;align-items:center;gap:5px;
  padding:5px 10px;border-radius:8px;
  background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.07);
  font-size:11px;font-weight:600;color:rgba(255,255,255,.45);
}

/* ring */
.xp-ring-wrap{display:flex;flex-direction:column;align-items:center;gap:0;margin-bottom:20px}
.xp-ring-svg-wrap{position:relative;width:160px;height:160px}
.xp-ring-svg{transform:rotate(-90deg)}
.xp-ring-bg{stroke:rgba(255,255,255,.06);fill:none}
.xp-ring-arc{fill:none;stroke-linecap:round;transition:stroke-dashoffset .4s ease,stroke .4s}
.xp-ring-center{
  position:absolute;inset:0;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;
}
.xp-ring-num{font-family:'Bebas Neue',sans-serif;font-size:52px;color:#fff;line-height:1;animation:countAnim .35s ease both}
.xp-ring-lbl{font-size:10px;font-weight:700;letter-spacing:.14em;color:rgba(255,255,255,.28)}

/* done */
.xp-done{display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 0}
.xp-done-circle{
  width:80px;height:80px;border-radius:50%;
  display:flex;align-items:center;justify-content:center;margin-bottom:2px;
  animation:popIn .4s cubic-bezier(.34,1.56,.64,1) both;
}
.xp-done-title{font-family:'Bebas Neue',sans-serif;font-size:24px;color:#fff;letter-spacing:.05em}
.xp-done-sub{font-size:12px;color:rgba(255,255,255,.35);font-weight:600}

/* controls */
.xp-ctrl{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:16px}
.xp-ctrl-btn{
  display:flex;align-items:center;justify-content:center;
  border:none;cursor:pointer;font-family:'Manrope',sans-serif;
  transition:transform .18s cubic-bezier(.34,1.4,.64,1),background .2s;
}
.xp-ctrl-btn:active{transform:scale(.88)!important}
.xp-ctrl-sec{
  width:40px;height:40px;border-radius:11px;
  background:rgba(255,255,255,.07);color:rgba(255,255,255,.55);
}
.xp-ctrl-sec:hover{background:rgba(255,255,255,.13);color:#fff;transform:scale(1.06)}
.xp-ctrl-main{
  width:58px;height:58px;border-radius:16px;color:#fff;
  box-shadow:0 6px 24px rgba(0,0,0,.4);
}
.xp-ctrl-main:hover{transform:scale(1.07)}

/* MOBILE */
@media(max-width:860px){
  .xp-top{grid-template-columns:1fr;gap:12px}
  .xp-stat-pills{flex-direction:row;flex-wrap:wrap}
  .xp-nav-links{display:none}
}
@media(max-width:600px){
  .xp-nav,.xp-top,.xp-bar,.xp-results,.xp-grid,.xp-page{padding-left:14px;padding-right:14px}
  .xp-top{padding-top:20px}
  .xp-title{font-size:38px}
  .xp-grid{grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:9px}
  .xp-card-img{height:110px}
}
`;

/* ═══════════════════════════════════════════════
   ALL 192 EXERCISES
═══════════════════════════════════════════════ */
const EX = [
  // CARDIO 48
  {name:'Jumping Jacks',cat:'cardio',dur:30,cal:8,diff:'beginner',muscle:'full body',desc:'Jump feet wide while raising arms overhead. Great warm-up.'},
  {name:'High Knees',cat:'cardio',dur:30,cal:10,diff:'beginner',muscle:'legs',desc:'Run in place driving knees up to hip height.'},
  {name:'Jump Rope',cat:'cardio',dur:45,cal:12,diff:'beginner',muscle:'full body',desc:'Classic cardio jump rope at a steady pace.'},
  {name:'Butt Kicks',cat:'cardio',dur:30,cal:9,diff:'beginner',muscle:'legs',desc:'Run in place kicking heels up toward your glutes.'},
  {name:'March in Place',cat:'cardio',dur:30,cal:5,diff:'beginner',muscle:'legs',desc:'Lift knees to hip height alternately. Perfect low-impact warm-up.'},
  {name:'Step Touch',cat:'cardio',dur:30,cal:5,diff:'beginner',muscle:'full body',desc:'Step side to side tapping feet together.'},
  {name:'Arm Circles',cat:'cardio',dur:30,cal:4,diff:'beginner',muscle:'shoulders',desc:'Extend arms out and rotate in large circles to warm up shoulders.'},
  {name:'Skipping',cat:'cardio',dur:40,cal:9,diff:'beginner',muscle:'legs',desc:'Skip forward or in place alternating feet with a hop.'},
  {name:'Mountain Climbers',cat:'cardio',dur:40,cal:11,diff:'intermediate',muscle:'core',desc:'Plank position, drive knees alternately toward chest fast.'},
  {name:'Burpees',cat:'cardio',dur:40,cal:15,diff:'intermediate',muscle:'full body',desc:'Squat, jump back to plank, push up, jump up. Full body blast.'},
  {name:'Box Jumps',cat:'cardio',dur:35,cal:13,diff:'intermediate',muscle:'legs',desc:'Explosive jump onto a platform. Land soft, step down.'},
  {name:'Lateral Shuffles',cat:'cardio',dur:30,cal:10,diff:'intermediate',muscle:'legs',desc:'Shuffle quickly side to side in an athletic stance.'},
  {name:'Jump Lunges',cat:'cardio',dur:35,cal:12,diff:'intermediate',muscle:'legs',desc:'Alternate lunge positions with an explosive jump between each rep.'},
  {name:'Bear Crawls',cat:'cardio',dur:40,cal:11,diff:'intermediate',muscle:'full body',desc:'On hands and feet, crawl forward keeping knees just off the ground.'},
  {name:'Rowing Machine',cat:'cardio',dur:60,cal:11,diff:'intermediate',muscle:'back',desc:'Drive legs, lean back, pull handle to chest. Full body cardio.'},
  {name:'Cycling Sprints',cat:'cardio',dur:60,cal:13,diff:'intermediate',muscle:'legs',desc:'Alternate between easy pedaling and all-out sprint intervals.'},
  {name:'HIIT Sprints',cat:'cardio',dur:60,cal:14,diff:'advanced',muscle:'full body',desc:'30s full sprint, 30s rest. Maximum effort each sprint.'},
  {name:'Treadmill Run',cat:'cardio',dur:60,cal:12,diff:'intermediate',muscle:'legs',desc:'Sustained moderate-to-high pace run on the treadmill.'},
  {name:'Stair Climber',cat:'cardio',dur:60,cal:13,diff:'intermediate',muscle:'legs',desc:'Step machine targeting glutes, quads and cardiovascular system.'},
  {name:'Dance Cardio',cat:'cardio',dur:45,cal:9,diff:'beginner',muscle:'full body',desc:'Free-form dance movements to raise heart rate and have fun.'},
  {name:'Shadow Boxing',cat:'cardio',dur:45,cal:11,diff:'beginner',muscle:'full body',desc:'Punch combinations in the air. Jabs, crosses, hooks and uppercuts.'},
  {name:'Elliptical Intervals',cat:'cardio',dur:60,cal:10,diff:'beginner',muscle:'full body',desc:'Low-impact machine cardio alternating resistance levels.'},
  {name:'Squat Jumps',cat:'cardio',dur:35,cal:12,diff:'intermediate',muscle:'legs',desc:'Lower into a squat then explode upward. Land and immediately repeat.'},
  {name:'Inchworms',cat:'cardio',dur:40,cal:7,diff:'beginner',muscle:'full body',desc:'Hinge forward, walk hands out to plank, walk back, stand up.'},
  {name:'Ski Jumps',cat:'cardio',dur:30,cal:12,diff:'intermediate',muscle:'legs',desc:'Jump side to side over an imaginary line, landing on both feet.'},
  {name:'Power Skips',cat:'cardio',dur:35,cal:11,diff:'intermediate',muscle:'legs',desc:'Exaggerated skip driving knee high and reaching arm overhead.'},
  {name:'Crab Walk',cat:'cardio',dur:35,cal:8,diff:'beginner',muscle:'arms',desc:'Reverse table top position, walk forward and backward on all fours.'},
  {name:'Frog Jumps',cat:'cardio',dur:35,cal:13,diff:'intermediate',muscle:'legs',desc:'Wide squat then jump forward landing back in squat position.'},
  {name:'Plank to Downdog',cat:'cardio',dur:40,cal:8,diff:'beginner',muscle:'core',desc:'Alternate between plank and downward dog. Flows cardio and mobility.'},
  {name:'Broad Jumps',cat:'cardio',dur:35,cal:13,diff:'intermediate',muscle:'legs',desc:'Two-foot jump forward for maximum distance. Walk back and repeat.'},
  {name:'Tornado Runs',cat:'cardio',dur:40,cal:13,diff:'advanced',muscle:'full body',desc:'Agility ladder-style rapid foot patterns. Fast feet, high intensity.'},
  {name:'Plyometric Lunges',cat:'cardio',dur:40,cal:13,diff:'advanced',muscle:'legs',desc:'Explosive alternating lunges with maximum height at the top.'},
  {name:'180 Jump Squats',cat:'cardio',dur:35,cal:14,diff:'advanced',muscle:'legs',desc:'Jump squat rotating 180° in the air each rep.'},
  {name:'Cardio Kickboxing',cat:'cardio',dur:60,cal:13,diff:'intermediate',muscle:'full body',desc:'Punch and kick combos for a full body cardio workout.'},
  {name:'Agility Ladder Drills',cat:'cardio',dur:45,cal:12,diff:'intermediate',muscle:'legs',desc:'Quick foot patterns through an agility ladder for coordination.'},
  {name:'Swimming Laps',cat:'cardio',dur:60,cal:11,diff:'intermediate',muscle:'full body',desc:'Freestyle or breaststroke laps. Excellent low-impact full-body cardio.'},
  {name:'Hiking Simulation',cat:'cardio',dur:60,cal:9,diff:'beginner',muscle:'legs',desc:'Incline treadmill walk or step-up simulation mimicking trail hiking.'},
  {name:'Jump Rope Double Unders',cat:'cardio',dur:30,cal:15,diff:'advanced',muscle:'full body',desc:'Rope passes under feet twice per jump. High intensity and skill.'},
  {name:'Versa Climber',cat:'cardio',dur:45,cal:14,diff:'advanced',muscle:'full body',desc:'Vertical climbing machine. Alternating arm and leg drive.'},
  {name:'Sled Push',cat:'cardio',dur:40,cal:16,diff:'advanced',muscle:'full body',desc:'Drive a weighted sled across the floor using leg and hip power.'},
  {name:'Tire Flips',cat:'cardio',dur:45,cal:15,diff:'advanced',muscle:'full body',desc:'Deadlift a large tire, tip it, push it over. Maximum power output.'},
  {name:'Wall Ball Shots',cat:'cardio',dur:40,cal:14,diff:'intermediate',muscle:'full body',desc:'Squat holding med ball then explosively throw it at a wall target.'},
  {name:'Jump Rope Fast Feet',cat:'cardio',dur:30,cal:13,diff:'advanced',muscle:'legs',desc:'Maximum speed jump rope. Small hops, rapid turnover.'},
  {name:'Sprint Intervals',cat:'cardio',dur:60,cal:15,diff:'advanced',muscle:'legs',desc:'20s all-out sprint, 40s jog. 3+ rounds. Maximum cardiovascular effort.'},
  {name:'Stair Sprints',cat:'cardio',dur:45,cal:15,diff:'advanced',muscle:'legs',desc:'Sprint up stairs at maximum speed. Walk down for recovery.'},
  {name:'Assault Bike',cat:'cardio',dur:45,cal:16,diff:'advanced',muscle:'full body',desc:'Air resistance bike. The harder you push, the harder it gets.'},
  {name:'Cone Drills',cat:'cardio',dur:40,cal:12,diff:'intermediate',muscle:'legs',desc:'Sprint, shuffle and backpedal around cone patterns.'},
  {name:'Kettlebell Cardio Complex',cat:'cardio',dur:60,cal:15,diff:'advanced',muscle:'full body',desc:'Swing, clean, press, squat sequence with no rest between movements.'},
  // STRENGTH 48
  {name:'Push Ups',cat:'strength',dur:30,cal:7,diff:'beginner',muscle:'chest',desc:'Classic chest and tricep bodyweight push up.'},
  {name:'Bodyweight Squats',cat:'strength',dur:30,cal:6,diff:'beginner',muscle:'legs',desc:'Feet shoulder width, lower until thighs are parallel.'},
  {name:'Plank Hold',cat:'strength',dur:45,cal:5,diff:'beginner',muscle:'core',desc:'Hold a straight plank position engaging your core throughout.'},
  {name:'Dumbbell Lunges',cat:'strength',dur:40,cal:7,diff:'beginner',muscle:'legs',desc:'Step forward lowering back knee toward the floor.'},
  {name:'Bench Press',cat:'strength',dur:45,cal:6,diff:'intermediate',muscle:'chest',desc:'Barbell or dumbbell chest press on a flat bench.'},
  {name:'Deadlift',cat:'strength',dur:45,cal:8,diff:'intermediate',muscle:'back',desc:'Hinge at hips, keep back flat, drive through your heels.'},
  {name:'Pull Ups',cat:'strength',dur:30,cal:8,diff:'intermediate',muscle:'back',desc:'Hang from bar, pull chest up to bar level.'},
  {name:'Shoulder Press',cat:'strength',dur:40,cal:6,diff:'intermediate',muscle:'shoulders',desc:'Press dumbbells from shoulder height to full arm extension overhead.'},
  {name:'Barbell Squat',cat:'strength',dur:50,cal:9,diff:'advanced',muscle:'legs',desc:'Bar on upper back, squat deep maintaining an upright torso.'},
  {name:'Romanian Deadlift',cat:'strength',dur:45,cal:8,diff:'advanced',muscle:'hamstrings',desc:'Hinge forward with soft knees, feel the hamstring stretch.'},
  {name:'Tricep Dips',cat:'strength',dur:35,cal:6,diff:'beginner',muscle:'triceps',desc:'Use parallel bars or a sturdy chair. Lower until elbows hit 90°.'},
  {name:'Glute Bridges',cat:'strength',dur:35,cal:5,diff:'beginner',muscle:'glutes',desc:'Lie on back, feet flat, drive hips up and squeeze glutes at the top.'},
  {name:'Incline Push Ups',cat:'strength',dur:30,cal:6,diff:'beginner',muscle:'chest',desc:'Hands elevated on a bench or step. Easier angle to build push up strength.'},
  {name:'Dumbbell Rows',cat:'strength',dur:40,cal:7,diff:'beginner',muscle:'back',desc:'Hinge forward, pull dumbbell to hip, keep elbow close to body.'},
  {name:'Lateral Raises',cat:'strength',dur:35,cal:5,diff:'intermediate',muscle:'shoulders',desc:'Raise dumbbells out to the sides to shoulder height.'},
  {name:'Bicep Curls',cat:'strength',dur:35,cal:5,diff:'intermediate',muscle:'biceps',desc:'Curl dumbbells from hip to shoulder keeping elbows pinned to your sides.'},
  {name:'Cable Fly',cat:'strength',dur:40,cal:6,diff:'intermediate',muscle:'chest',desc:'Wide arc motion bringing handles together at chest height.'},
  {name:'Bent Over Row',cat:'strength',dur:45,cal:8,diff:'intermediate',muscle:'back',desc:'Hinge to 45°, pull barbell to lower chest, retract shoulder blades hard.'},
  {name:'Hip Thrust',cat:'strength',dur:45,cal:7,diff:'intermediate',muscle:'glutes',desc:'Upper back on bench, barbell across hips, drive upward and squeeze.'},
  {name:'Skull Crushers',cat:'strength',dur:40,cal:6,diff:'intermediate',muscle:'triceps',desc:'Lie flat, lower barbell toward forehead by bending elbows, press back up.'},
  {name:'Hack Squat',cat:'strength',dur:50,cal:9,diff:'advanced',muscle:'legs',desc:'Machine or barbell behind legs. Deep squat targeting quads heavily.'},
  {name:'Weighted Pull Ups',cat:'strength',dur:35,cal:9,diff:'advanced',muscle:'back',desc:'Standard pull up with a weight belt or dumbbell between legs.'},
  {name:'Overhead Squat',cat:'strength',dur:50,cal:10,diff:'advanced',muscle:'full body',desc:'Barbell locked out overhead throughout the squat. Demands mobility.'},
  {name:'Zercher Squat',cat:'strength',dur:50,cal:10,diff:'advanced',muscle:'legs',desc:'Bar cradled in the crook of your elbows. Forces upright torso.'},
  {name:'Diamond Push Ups',cat:'strength',dur:30,cal:7,diff:'beginner',muscle:'triceps',desc:'Hands form a diamond shape under chest. Maximizes tricep activation.'},
  {name:'Wall Sit',cat:'strength',dur:45,cal:5,diff:'beginner',muscle:'legs',desc:'Back flat on wall, thighs parallel to floor. Hold for time.'},
  {name:'Superman Hold',cat:'strength',dur:30,cal:4,diff:'beginner',muscle:'back',desc:'Lie face down, raise arms and legs simultaneously.'},
  {name:'Side Plank',cat:'strength',dur:30,cal:4,diff:'beginner',muscle:'core',desc:'Balance on one forearm and foot. Targets obliques and lateral stability.'},
  {name:'Reverse Lunges',cat:'strength',dur:35,cal:6,diff:'beginner',muscle:'legs',desc:'Step backward instead of forward. Easier on the knees than forward lunges.'},
  {name:'Resistance Band Pull Apart',cat:'strength',dur:30,cal:4,diff:'beginner',muscle:'shoulders',desc:'Hold band at chest height and pull apart to work rear deltoids.'},
  {name:'Dumbbell Chest Fly',cat:'strength',dur:40,cal:6,diff:'intermediate',muscle:'chest',desc:'Wide arc motion on a bench bringing dumbbells together at chest height.'},
  {name:'T-Bar Row',cat:'strength',dur:45,cal:8,diff:'intermediate',muscle:'back',desc:'Narrow grip row using T-bar or barbell in a corner.'},
  {name:'Arnold Press',cat:'strength',dur:40,cal:6,diff:'intermediate',muscle:'shoulders',desc:'Rotating press hitting all three delt heads.'},
  {name:'Hammer Curls',cat:'strength',dur:35,cal:5,diff:'intermediate',muscle:'biceps',desc:'Neutral grip curl working brachialis and brachioradialis alongside biceps.'},
  {name:'Leg Press',cat:'strength',dur:45,cal:7,diff:'intermediate',muscle:'legs',desc:'Push platform away with feet on a leg press machine. Heavy quad builder.'},
  {name:'Seated Cable Row',cat:'strength',dur:40,cal:7,diff:'intermediate',muscle:'back',desc:'Pull cable handle to abdomen keeping chest tall and elbows tucked.'},
  {name:'Calf Raises',cat:'strength',dur:30,cal:4,diff:'beginner',muscle:'legs',desc:'Rise onto toes and lower under control. Can be weighted for progression.'},
  {name:'Face Pulls',cat:'strength',dur:35,cal:5,diff:'intermediate',muscle:'shoulders',desc:'Pull rope attachment toward face with elbows high. Rear delt health.'},
  {name:'Sumo Deadlift',cat:'strength',dur:45,cal:9,diff:'advanced',muscle:'legs',desc:'Wide stance deadlift with toes flared. Emphasizes inner thighs and glutes.'},
  {name:'Muscle Ups',cat:'strength',dur:30,cal:10,diff:'advanced',muscle:'back',desc:'Pull up transitioning into a dip above the bar. Elite upper body strength.'},
  {name:'Front Squat',cat:'strength',dur:50,cal:10,diff:'advanced',muscle:'legs',desc:'Barbell across front deltoids. More upright torso than back squat.'},
  {name:'Incline Bench Press',cat:'strength',dur:45,cal:7,diff:'intermediate',muscle:'chest',desc:'Bench set to 30-45°. Shifts load to upper chest and front deltoids.'},
  {name:'Good Mornings',cat:'strength',dur:40,cal:7,diff:'intermediate',muscle:'hamstrings',desc:'Bar on upper back, hinge forward at the hips. Strengthens posterior chain.'},
  {name:'Single Leg Deadlift',cat:'strength',dur:40,cal:7,diff:'intermediate',muscle:'hamstrings',desc:'Hinge on one leg, other extends behind. Balance and hamstring challenge.'},
  {name:'Pallof Press',cat:'strength',dur:35,cal:5,diff:'intermediate',muscle:'core',desc:'Anti-rotation cable press. Resists twisting to build core stability.'},
  {name:'Box Squat',cat:'strength',dur:50,cal:8,diff:'intermediate',muscle:'legs',desc:'Squat to a box or bench, pause, then drive back up explosively.'},
  {name:'Trap Bar Deadlift',cat:'strength',dur:45,cal:9,diff:'advanced',muscle:'back',desc:'Hexagonal bar keeps weight at sides. More quad friendly than straight bar.'},
  {name:'Log Press',cat:'strength',dur:45,cal:10,diff:'advanced',muscle:'shoulders',desc:'Strongman log cleaned to shoulder then pressed overhead. Neutral grip.'},
  // YOGA 48
  {name:"Child's Pose",cat:'yoga',dur:30,cal:2,diff:'beginner',muscle:'back',desc:"Rest position. Sit back on heels, arms extended forward, forehead down."},
  {name:'Downward Dog',cat:'yoga',dur:30,cal:3,diff:'beginner',muscle:'full body',desc:'Inverted V shape. Press palms and heels toward the floor.'},
  {name:'Warrior I',cat:'yoga',dur:30,cal:3,diff:'beginner',muscle:'legs',desc:'Lunge with back foot flat, arms raised overhead, gaze forward.'},
  {name:'Warrior II',cat:'yoga',dur:30,cal:3,diff:'beginner',muscle:'legs',desc:'Wide stance lunge, arms extended parallel to floor, gaze over front hand.'},
  {name:'Tree Pose',cat:'yoga',dur:30,cal:2,diff:'beginner',muscle:'core',desc:'Balance on one leg, other foot on inner thigh, hands at heart.'},
  {name:'Sun Salutation',cat:'yoga',dur:60,cal:4,diff:'intermediate',muscle:'full body',desc:'Flowing sequence of 12 poses. Breath synchronized movement.'},
  {name:'Pigeon Pose',cat:'yoga',dur:45,cal:2,diff:'intermediate',muscle:'hips',desc:'Deep hip opener. Front shin parallel to mat, fold forward.'},
  {name:'Crow Pose',cat:'yoga',dur:30,cal:5,diff:'advanced',muscle:'arms',desc:'Arm balance with knees resting on upper arms. Core strength required.'},
  {name:'Headstand',cat:'yoga',dur:30,cal:4,diff:'advanced',muscle:'core',desc:'Inversion with forearms and crown of head on mat. Build slowly.'},
  {name:'Cat-Cow Stretch',cat:'yoga',dur:30,cal:2,diff:'beginner',muscle:'back',desc:'On hands and knees, alternate arching and rounding the spine with breath.'},
  {name:'Mountain Pose',cat:'yoga',dur:20,cal:1,diff:'beginner',muscle:'full body',desc:'Stand tall, feet together, arms at sides. Foundation of all standing poses.'},
  {name:'Cobra Pose',cat:'yoga',dur:30,cal:2,diff:'beginner',muscle:'back',desc:'Lie face down, press hands to lift chest off mat. Opens chest and spine.'},
  {name:'Seated Forward Fold',cat:'yoga',dur:30,cal:2,diff:'beginner',muscle:'hamstrings',desc:'Legs extended, fold torso toward legs. Lengthens entire posterior chain.'},
  {name:'Butterfly Pose',cat:'yoga',dur:30,cal:2,diff:'beginner',muscle:'hips',desc:'Soles of feet together, let knees fall out. Opens inner thighs and hips.'},
  {name:'Happy Baby',cat:'yoga',dur:30,cal:2,diff:'beginner',muscle:'hips',desc:'On back, grab outer feet and pull knees toward armpits. Deep hip opener.'},
  {name:'Legs Up the Wall',cat:'yoga',dur:45,cal:1,diff:'beginner',muscle:'legs',desc:'Restorative inversion. Lie on back with legs resting vertically up a wall.'},
  {name:'Supine Twist',cat:'yoga',dur:30,cal:2,diff:'beginner',muscle:'back',desc:'Lying down, cross one knee over and twist. Releases the lower back.'},
  {name:'Corpse Pose',cat:'yoga',dur:60,cal:1,diff:'beginner',muscle:'full body',desc:'Lie flat on back, completely relaxed. Final resting pose of any session.'},
  {name:'Chair Pose',cat:'yoga',dur:30,cal:3,diff:'beginner',muscle:'legs',desc:'Sit back as if into an invisible chair with arms raised. Builds leg endurance.'},
  {name:'Standing Forward Fold',cat:'yoga',dur:30,cal:2,diff:'beginner',muscle:'hamstrings',desc:'Hinge at hips and let upper body hang heavy toward the floor.'},
  {name:'Warrior III',cat:'yoga',dur:30,cal:4,diff:'intermediate',muscle:'core',desc:'Balance on one leg, body horizontal, arms forward like an airplane.'},
  {name:'Triangle Pose',cat:'yoga',dur:30,cal:3,diff:'beginner',muscle:'legs',desc:'Wide stance, reach one hand down and the other to the sky. Side body stretch.'},
  {name:'Half Moon Pose',cat:'yoga',dur:30,cal:3,diff:'intermediate',muscle:'core',desc:'Balance on one leg and one hand, top leg parallel to floor.'},
  {name:'Bridge Pose',cat:'yoga',dur:35,cal:3,diff:'beginner',muscle:'glutes',desc:'Lie on back, feet flat, lift hips toward ceiling. Opens chest and hips.'},
  {name:'Camel Pose',cat:'yoga',dur:30,cal:3,diff:'intermediate',muscle:'back',desc:'Kneeling backbend reaching hands to heels. Deep chest and hip flexor opener.'},
  {name:'Boat Pose',cat:'yoga',dur:30,cal:4,diff:'intermediate',muscle:'core',desc:'Balance on sit bones, legs and torso form a V. Strong core and hip flexors.'},
  {name:'Lizard Pose',cat:'yoga',dur:40,cal:3,diff:'intermediate',muscle:'hips',desc:'Low lunge with both hands inside front foot. Deep hip flexor and groin stretch.'},
  {name:'Seated Spinal Twist',cat:'yoga',dur:30,cal:2,diff:'beginner',muscle:'back',desc:'Sit tall, cross one leg, place opposite elbow outside the knee and twist.'},
  {name:'Eagle Pose',cat:'yoga',dur:30,cal:3,diff:'intermediate',muscle:'legs',desc:'Wrap one leg over the other and arms opposite. Balance and focus challenge.'},
  {name:'Extended Side Angle',cat:'yoga',dur:30,cal:3,diff:'intermediate',muscle:'legs',desc:'Side lunge with one arm on the floor, other reaching overhead.'},
  {name:'Upward Dog',cat:'yoga',dur:20,cal:3,diff:'intermediate',muscle:'back',desc:'Arms straight, chest lifted high, thighs off floor. Stronger than Cobra.'},
  {name:'Plank Pose',cat:'yoga',dur:30,cal:4,diff:'beginner',muscle:'core',desc:'High plank with straight arms. Foundation pose for arm balances.'},
  {name:'Low Lunge',cat:'yoga',dur:30,cal:3,diff:'beginner',muscle:'hips',desc:'Front foot forward, back knee down. Opens hip flexors deeply.'},
  {name:'Wheel Pose',cat:'yoga',dur:20,cal:5,diff:'advanced',muscle:'back',desc:'Full backbend with hands and feet on the floor. Full spinal extension.'},
  {name:'Handstand',cat:'yoga',dur:20,cal:5,diff:'advanced',muscle:'shoulders',desc:'Balancing on hands with body fully inverted. Builds shoulder and core strength.'},
  {name:'Side Crow',cat:'yoga',dur:25,cal:5,diff:'advanced',muscle:'arms',desc:'Crow pose with a lateral twist. Advanced arm balance with spinal rotation.'},
  {name:'Peacock Pose',cat:'yoga',dur:20,cal:5,diff:'advanced',muscle:'core',desc:'Balance entire body horizontally on bent elbows. Extreme core and wrist strength.'},
  {name:'Lotus Pose',cat:'yoga',dur:60,cal:2,diff:'intermediate',muscle:'hips',desc:'Cross-legged with each foot resting on opposite thigh. Meditation posture.'},
  {name:'Firefly Pose',cat:'yoga',dur:20,cal:5,diff:'advanced',muscle:'arms',desc:'Arm balance with legs extended to the sides resting on upper arms.'},
  {name:'Scorpion Pose',cat:'yoga',dur:15,cal:5,diff:'advanced',muscle:'back',desc:'Forearm stand with back arched and feet toward the head. Elite flexibility.'},
  {name:'Garland Pose',cat:'yoga',dur:30,cal:2,diff:'beginner',muscle:'hips',desc:'Deep squat with elbows pressing knees out. Opens hips and groin.'},
  {name:'Dolphin Pose',cat:'yoga',dur:30,cal:3,diff:'intermediate',muscle:'shoulders',desc:'Downward dog on forearms. Prepares shoulders and core for inversions.'},
  {name:'Reclining Bound Angle',cat:'yoga',dur:45,cal:1,diff:'beginner',muscle:'hips',desc:'Lie back with soles of feet together. Restorative hip opener.'},
  {name:'Fish Pose',cat:'yoga',dur:30,cal:2,diff:'beginner',muscle:'chest',desc:'Lie on back, arch chest up with head resting on the floor. Heart opener.'},
  {name:'Gate Pose',cat:'yoga',dur:30,cal:2,diff:'beginner',muscle:'legs',desc:'Kneeling with one leg extended to side, reach over for a side body stretch.'},
  {name:'Revolved Triangle',cat:'yoga',dur:30,cal:3,diff:'intermediate',muscle:'back',desc:'Triangle with a twist. Opens thoracic spine and challenges balance.'},
  {name:'Standing Split',cat:'yoga',dur:30,cal:3,diff:'advanced',muscle:'hamstrings',desc:'Balance on one leg while lifting the other as high as possible.'},
  {name:'King Pigeon',cat:'yoga',dur:30,cal:3,diff:'advanced',muscle:'hips',desc:'Full pigeon with back foot caught overhead. Extreme hip and back flexibility.'},
  // HIIT 48
  {name:'Jump Squats',cat:'hiit',dur:30,cal:12,diff:'beginner',muscle:'legs',desc:'Squat down then explode upward into a jump. Land soft.'},
  {name:'Speed Skaters',cat:'hiit',dur:30,cal:11,diff:'beginner',muscle:'legs',desc:'Leap side to side mimicking a speed skater stride.'},
  {name:'Plyo Push Ups',cat:'hiit',dur:30,cal:13,diff:'intermediate',muscle:'chest',desc:'Explosive push up where hands leave the ground at the top.'},
  {name:'Kettlebell Swings',cat:'hiit',dur:40,cal:14,diff:'intermediate',muscle:'full body',desc:'Hinge and drive hips to swing kettlebell to shoulder height.'},
  {name:'Battle Ropes',cat:'hiit',dur:30,cal:15,diff:'intermediate',muscle:'arms',desc:'Alternate arms creating waves in the ropes. Max intensity.'},
  {name:'Thrusters',cat:'hiit',dur:40,cal:16,diff:'intermediate',muscle:'full body',desc:'Front squat straight into overhead press in one fluid motion.'},
  {name:'Tuck Jumps',cat:'hiit',dur:30,cal:14,diff:'advanced',muscle:'legs',desc:'Jump and drive both knees toward chest at peak height.'},
  {name:'Devil Press',cat:'hiit',dur:45,cal:17,diff:'advanced',muscle:'full body',desc:'Burpee with dumbbells then snatch both overhead at the top.'},
  {name:'Squat Hold Pulses',cat:'hiit',dur:30,cal:10,diff:'beginner',muscle:'legs',desc:'Hold the bottom of a squat and pulse 2 inches up and down.'},
  {name:'Alternating Punches',cat:'hiit',dur:30,cal:9,diff:'beginner',muscle:'arms',desc:'Rapid alternating punches forward at shoulder height. Keep core tight.'},
  {name:'In-and-Out Squats',cat:'hiit',dur:30,cal:11,diff:'beginner',muscle:'legs',desc:'Jump feet wide into sumo squat then back together. Continuous rhythm.'},
  {name:'Push Up to Plank Jack',cat:'hiit',dur:35,cal:13,diff:'intermediate',muscle:'full body',desc:'Push up then immediately jump feet out and in before the next rep.'},
  {name:'Lateral Burpees',cat:'hiit',dur:40,cal:14,diff:'intermediate',muscle:'full body',desc:'Burpee then jump laterally to the side instead of straight up.'},
  {name:'Dumbbell Snatches',cat:'hiit',dur:35,cal:14,diff:'intermediate',muscle:'full body',desc:'Single arm explosive pull from floor to overhead in one fast motion.'},
  {name:'Box Step Ups',cat:'hiit',dur:35,cal:10,diff:'beginner',muscle:'legs',desc:'Step up and down on a box or bench alternating lead leg.'},
  {name:'Plank Shoulder Taps',cat:'hiit',dur:30,cal:8,diff:'beginner',muscle:'core',desc:'High plank alternating tapping each shoulder with opposite hand.'},
  {name:'Slam Ball',cat:'hiit',dur:35,cal:14,diff:'intermediate',muscle:'full body',desc:'Lift medicine ball overhead then slam it to ground with maximum force.'},
  {name:'Rope Climbs',cat:'hiit',dur:40,cal:14,diff:'advanced',muscle:'back',desc:'Climb a rope using arms and legs. Supreme upper body and grip strength.'},
  {name:'Power Cleans',cat:'hiit',dur:40,cal:13,diff:'advanced',muscle:'full body',desc:'Explosive barbell movement from floor to front rack in one powerful pull.'},
  {name:'Ring Dips',cat:'hiit',dur:30,cal:10,diff:'advanced',muscle:'chest',desc:'Dips on gymnastic rings. Unstable surface demands full chest and tricep control.'},
  {name:'Goblet Squat',cat:'hiit',dur:35,cal:11,diff:'beginner',muscle:'legs',desc:'Hold a kettlebell at chest, squat deep. Teaches perfect squat mechanics.'},
  {name:'Alternating Lunge Jumps',cat:'hiit',dur:35,cal:13,diff:'intermediate',muscle:'legs',desc:'Jump switch between lunge positions as fast as possible.'},
  {name:'Windshield Wipers',cat:'hiit',dur:30,cal:9,diff:'advanced',muscle:'core',desc:'Hang from bar, raise legs to horizontal then rotate side to side.'},
  {name:'Explosive Push Ups',cat:'hiit',dur:30,cal:12,diff:'intermediate',muscle:'chest',desc:'Push with enough force that hands leave the mat at top of every rep.'},
  {name:'Hollow Body Hold',cat:'hiit',dur:30,cal:6,diff:'intermediate',muscle:'core',desc:'On back, lower back pressed down, arms and legs held just off the floor.'},
  {name:'Sumo Squat Jumps',cat:'hiit',dur:30,cal:13,diff:'intermediate',muscle:'legs',desc:'Wide sumo stance squat with explosive jump. Targets inner thighs.'},
  {name:'Plank to Push Up',cat:'hiit',dur:35,cal:10,diff:'intermediate',muscle:'core',desc:'Alternate between forearm plank and high plank. One arm at a time.'},
  {name:'Clean and Press',cat:'hiit',dur:45,cal:14,diff:'advanced',muscle:'full body',desc:'Dumbbell clean from floor straight into overhead press. No pause.'},
  {name:'V-Ups',cat:'hiit',dur:30,cal:9,diff:'intermediate',muscle:'core',desc:'Simultaneously lift legs and torso to form a V. Full ab contraction.'},
  {name:'Sandbag Carry',cat:'hiit',dur:45,cal:12,diff:'intermediate',muscle:'full body',desc:'Carry a heavy sandbag across your shoulder for distance or time.'},
  {name:'Dragon Flags',cat:'hiit',dur:25,cal:8,diff:'advanced',muscle:'core',desc:'On a bench, keep body rigid and lower legs and torso together.'},
  {name:'Kipping Pull Ups',cat:'hiit',dur:30,cal:11,diff:'advanced',muscle:'back',desc:'Swing hips to generate momentum for high-rep pull ups. CrossFit staple.'},
  {name:'Box Jump Overs',cat:'hiit',dur:35,cal:14,diff:'advanced',muscle:'legs',desc:'Jump over a box laterally, land, immediately jump back. Continuous.'},
  {name:'Burpee Box Jump',cat:'hiit',dur:45,cal:17,diff:'advanced',muscle:'full body',desc:'Full burpee landing in a squat then exploding up onto a box.'},
  {name:'Sandbag Squat',cat:'hiit',dur:40,cal:11,diff:'intermediate',muscle:'legs',desc:'Front squat holding a sandbag at chest. Awkward load builds stability.'},
  {name:'Sprawl to Stand',cat:'hiit',dur:35,cal:12,diff:'intermediate',muscle:'full body',desc:'From standing, drop to a sprawl position, then spring back to standing.'},
  {name:'Plate Ground to Overhead',cat:'hiit',dur:40,cal:13,diff:'intermediate',muscle:'full body',desc:'Pick up a weight plate from the floor and press it overhead. Repeat.'},
  {name:'Single Arm KB Clean',cat:'hiit',dur:35,cal:12,diff:'intermediate',muscle:'full body',desc:'Pull kettlebell from swing to front rack in one explosive hip drive.'},
  {name:'Air Squats for Time',cat:'hiit',dur:60,cal:11,diff:'beginner',muscle:'legs',desc:'Max bodyweight squats in 60 seconds. Pace yourself and push through.'},
  {name:'Dumbbell Burpees',cat:'hiit',dur:40,cal:15,diff:'intermediate',muscle:'full body',desc:'Standard burpee holding dumbbells. Adds load to every phase.'},
  {name:'Plank Jacks',cat:'hiit',dur:30,cal:10,diff:'beginner',muscle:'core',desc:'In high plank, jump feet out wide then back together. Core stays stable.'},
  {name:'Bear Complex',cat:'hiit',dur:50,cal:15,diff:'advanced',muscle:'full body',desc:'Power clean, front squat, push press, back squat, push press. One cycle.'},
  {name:'Frog Hops',cat:'hiit',dur:30,cal:12,diff:'intermediate',muscle:'legs',desc:'Squat low and hop forward explosively like a frog. Land and repeat.'},
  {name:'Russian Twists',cat:'hiit',dur:30,cal:8,diff:'beginner',muscle:'core',desc:'Seated with feet up, rotate torso side to side. Add weight to progress.'},
  {name:'Overhead Walking Lunges',cat:'hiit',dur:40,cal:11,diff:'intermediate',muscle:'legs',desc:'Walk forward in lunges holding a weight plate pressed overhead.'},
  {name:'Ground-to-Overhead Barbell',cat:'hiit',dur:40,cal:15,diff:'advanced',muscle:'full body',desc:'Any means necessary to get a barbell from ground to locked overhead.'},
  {name:'Wall Balls',cat:'hiit',dur:40,cal:13,diff:'intermediate',muscle:'full body',desc:'Squat then throw a medicine ball to a 10ft target. Catch and repeat.'},
  {name:'AMRAP Burpees',cat:'hiit',dur:60,cal:17,diff:'advanced',muscle:'full body',desc:'As Many Reps As Possible in 60 seconds. No stopping, maximum output.'},
];

const IMGS = {
  cardio:  ['https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=600&q=75','https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&q=75','https://images.unsplash.com/photo-1434596922112-19c563067271?w=600&q=75','https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=600&q=75','https://images.unsplash.com/photo-1544216717-3bbf52512659?w=600&q=75','https://images.unsplash.com/photo-1461897104016-0b3b00cc81ee?w=600&q=75'],
  strength:['https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&q=75','https://images.unsplash.com/photo-1598971639058-fab3c3109a00?w=600&q=75','https://images.unsplash.com/photo-1574680096145-d05b474e2155?w=600&q=75','https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=600&q=75','https://images.unsplash.com/photo-1616803689943-5601631c7fec?w=600&q=75','https://images.unsplash.com/photo-1581009137042-c552e485697a?w=600&q=75'],
  yoga:    ['https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600&q=75','https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=600&q=75','https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=600&q=75','https://images.unsplash.com/photo-1575052814086-f385e2e2ad1b?w=600&q=75','https://images.unsplash.com/photo-1508672019048-805c876b67e2?w=600&q=75','https://images.unsplash.com/photo-1588286840104-8957b019727f?w=600&q=75'],
  hiit:    ['https://images.unsplash.com/photo-1593079831268-3381b0db4a77?w=600&q=75','https://images.unsplash.com/photo-1606889464198-fcb18894cf0a?w=600&q=75','https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?w=600&q=75','https://images.unsplash.com/photo-1574680178050-55c6a6a96e0a?w=600&q=75','https://images.unsplash.com/photo-1552196563-55cd4e45efb3?w=600&q=75','https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=600&q=75'],
};
const getImg = (ex, i) => IMGS[ex.cat][i % IMGS[ex.cat].length];
const CC = {cardio:'#F97316',strength:'#7C3AED',yoga:'#06B6D4',hiit:'#EF4444'};
const R = 68; const CIRC = 2*Math.PI*R;
const PER_PAGE = 24;

/* ═══════════════  TIMER MODAL  ═══════════════ */
function TimerModal({ex, img, onClose}){
  const total = ex.dur;
  const [time, setTime] = useState(total);
  const [run,  setRun]  = useState(false);
  const [done, setDone] = useState(false);
  const ref = useRef(null);
  const color = CC[ex.cat];

  useEffect(()=>{
    if(run){
      ref.current = setInterval(()=>{
        setTime(t=>{
          if(t<=1){clearInterval(ref.current);setRun(false);setDone(true);return 0;}
          return t-1;
        });
      },1000);
    } else clearInterval(ref.current);
    return ()=>clearInterval(ref.current);
  },[run]);

  useEffect(()=>{
    const fn = e=>{ if(e.key==='Escape') onClose(); };
    window.addEventListener('keydown',fn);
    return ()=>window.removeEventListener('keydown',fn);
  },[onClose]);

  const reset = ()=>{setRun(false);setTime(total);setDone(false);};
  const pct = time/total;
  const offset = CIRC*(1-pct);
  const diffCap = ex.diff.charAt(0).toUpperCase()+ex.diff.slice(1);

  return(
    <div className="xp-backdrop" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="xp-modal">
        <div className="xp-mhead">
          <img src={img} alt={ex.name}/>
          <div className="xp-mhead-scrim"/>
          <button className="xp-mclose" onClick={onClose}><X size={14}/></button>
          <div className="xp-mbadges">
            <span className="xp-mbadge" style={{background:`${color}22`,color,border:`1px solid ${color}44`}}>{ex.cat.toUpperCase()}</span>
            <span className="xp-mbadge" style={{background:'rgba(255,255,255,.08)',color:'rgba(255,255,255,.55)',border:'1px solid rgba(255,255,255,.1)'}}>{ex.muscle.toUpperCase()}</span>
          </div>
        </div>
        <div className="xp-mbody">
          <div className="xp-mname">{ex.name}</div>
          <div className="xp-mdesc">{ex.desc}</div>
          <div className="xp-mchips">
            <div className="xp-mchip"><Clock size={11}/>{ex.dur}s</div>
            <div className="xp-mchip"><Flame size={11}/>{ex.cal} cal/min</div>
            <div className="xp-mchip">
              <span style={{width:6,height:6,borderRadius:'50%',display:'inline-block',
                background:ex.diff==='beginner'?'#86efac':ex.diff==='intermediate'?'#fde047':'#fca5a5'}}/>
              {diffCap}
            </div>
          </div>
          <div className="xp-ring-wrap">
            {done?(
              <div className="xp-done">
                <div className="xp-done-circle" style={{background:`${color}18`,border:`2px solid ${color}`}}>
                  <Check size={34} style={{color}} strokeWidth={3}/>
                </div>
                <div className="xp-done-title">COMPLETE!</div>
                <div className="xp-done-sub">~{ex.cal} cal burned this minute</div>
              </div>
            ):(
              <div className="xp-ring-svg-wrap">
                <svg className="xp-ring-svg" width="160" height="160" viewBox="0 0 160 160">
                  <circle className="xp-ring-bg" cx="80" cy="80" r={R} strokeWidth="9"/>
                  <circle className="xp-ring-arc" cx="80" cy="80" r={R}
                    strokeWidth="9" stroke={color}
                    strokeDasharray={CIRC} strokeDashoffset={offset}
                    style={{filter:`drop-shadow(0 0 7px ${color}88)`}}/>
                </svg>
                <div className="xp-ring-center">
                  <div className="xp-ring-num" key={time}>{time}</div>
                  <div className="xp-ring-lbl">SECONDS</div>
                </div>
              </div>
            )}
            <div className="xp-ctrl">
              <button className="xp-ctrl-btn xp-ctrl-sec" onClick={reset}><RotateCcw size={16}/></button>
              {done?(
                <button className="xp-ctrl-btn xp-ctrl-main"
                  style={{background:color,boxShadow:`0 6px 22px ${color}55`}}
                  onClick={reset}><RotateCcw size={22}/></button>
              ):(
                <button className="xp-ctrl-btn xp-ctrl-main"
                  style={{background:color,boxShadow:`0 6px 22px ${color}55`}}
                  onClick={()=>setRun(v=>!v)}>
                  {run?<Pause size={22}/>:<Play size={22}/>}
                </button>
              )}
              <button className="xp-ctrl-btn xp-ctrl-sec" onClick={onClose}><X size={16}/></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════  CARD  ═══════════════ */
function Card({ex, idx, onStart}){
  const img = getImg(ex,idx);
  return(
    <div className={`xp-card cc-${ex.cat}`}
      style={{animationDelay:`${Math.min(idx%PER_PAGE*0.025,0.5)}s`}}
      onClick={()=>onStart(ex,img)}>
      <div className="xp-card-img">
  <img src={img} alt={ex.name} loading="lazy"/>
  <div className="xp-card-scrim"/>
  <span className="xp-card-badge">{ex.cat.toUpperCase()}</span>
  <div className="xp-card-cal"><Flame size={9} style={{color:CC[ex.cat]}}/>{ex.cal}</div>
  <button className="xp-card-play" onClick={e=>{e.stopPropagation();onStart(ex,img);}}>
    <Play size={13} fill="white"/>
  </button>
  {/* SaveButton — stops propagation so it doesn't open the timer */}
  <div style={{position:'absolute',top:6,left:6,background:'rgba(0,0,0,.45)',borderRadius:'50%',backdropFilter:'blur(6px)',zIndex:2}}
       onClick={e=>e.stopPropagation()}>
    <SaveButton
      item={{
        item_id:   ex.name.toLowerCase().replace(/\s+/g,'-'),
        item_type: 'exercise',
        item_name: ex.name,
        item_meta: { category: ex.cat, duration: ex.dur, color: CC[ex.cat] },
      }}
      size={13}
    />
  </div>
</div>
      <div className="xp-card-body">
        <div className="xp-card-meta">
          <span className={`xp-card-diff df-${ex.diff}`}>
            {ex.diff.charAt(0).toUpperCase()+ex.diff.slice(1)}
          </span>
          <span className="xp-card-muscle">{ex.muscle}</span>
        </div>
        <div className="xp-card-name">{ex.name}</div>
        <div className="xp-card-desc">{ex.desc}</div>
        <div className="xp-card-foot">
          <span className="xp-card-stat"><Clock size={10}/>{ex.dur}s</span>
          <span className="xp-card-stat"><Flame size={10}/>{ex.cal}/min</span>
          <button className="xp-card-go" onClick={e=>{e.stopPropagation();onStart(ex,img);}}>
            <Play size={9} fill="currentColor"/>Start
          </button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════  PAGE COMPONENT  ═══════════════ */
const CATS=[{k:'all',l:'All'},{k:'cardio',l:'Cardio'},{k:'strength',l:'Strength'},{k:'yoga',l:'Yoga'},{k:'hiit',l:'HIIT'}];
const DIFFS=[{k:'all',l:'All levels'},{k:'beginner',l:'Beginner'},{k:'intermediate',l:'Intermediate'},{k:'advanced',l:'Advanced'}];
const CAT_ICONS={cardio:<Flame size={12}/>,strength:<Dumbbell size={12}/>,yoga:<Heart size={12}/>,hiit:<Zap size={12}/>};

export default function Explore(){
  const [cat,  setCat]  = useState('all');
  const [diff, setDiff] = useState('all');
  const [q,    setQ]    = useState('');
  const [page, setPage] = useState(1);
  const [modal,setModal]= useState(null);
  const inputRef = useRef(null);
  const gridRef  = useRef(null);

  useEffect(()=>{
    const fn=e=>{if((e.metaKey||e.ctrlKey)&&e.key==='k'){e.preventDefault();inputRef.current?.focus();}};
    window.addEventListener('keydown',fn);
    return()=>window.removeEventListener('keydown',fn);
  },[]);

  const filtered = useMemo(()=>EX.filter(ex=>{
    const cOk = cat==='all'||ex.cat===cat;
    const dOk = diff==='all'||ex.diff===diff;
    const qlo = q.toLowerCase();
    const sOk = !q||ex.name.toLowerCase().includes(qlo)||ex.muscle.toLowerCase().includes(qlo)||ex.desc.toLowerCase().includes(qlo);
    return cOk&&dOk&&sOk;
  }),[cat,diff,q]);

  // reset page when filter changes
  useEffect(()=>setPage(1),[cat,diff,q]);

  const totalPages = Math.ceil(filtered.length/PER_PAGE);
  const paged = filtered.slice((page-1)*PER_PAGE, page*PER_PAGE);

  const counts = useMemo(()=>{
    const c={cardio:0,strength:0,yoga:0,hiit:0};
    EX.forEach(e=>c[e.cat]++);
    return c;
  },[]);

  const changePage = useCallback(p=>{
    setPage(p);
    setTimeout(()=>gridRef.current?.scrollIntoView({behavior:'smooth',block:'start'}),50);
  },[]);

  const handleStart = useCallback((ex,img)=>setModal({ex,img}),[]);
  const handleClose = useCallback(()=>setModal(null),[]);

  // build page buttons
  const pageButtons = useMemo(()=>{
    if(totalPages<=7) return Array.from({length:totalPages},(_,i)=>i+1);
    const pages=[];
    if(page<=4){
      pages.push(1,2,3,4,5,'…',totalPages);
    } else if(page>=totalPages-3){
      pages.push(1,'…',totalPages-4,totalPages-3,totalPages-2,totalPages-1,totalPages);
    } else {
      pages.push(1,'…',page-1,page,page+1,'…',totalPages);
    }
    return pages;
  },[page,totalPages]);

  return(
    <>
      <style>{css}</style>
      <div className="xp">
        {/* NAV */}
        <nav className="xp-nav">
          <Link to="/" className="xp-logo">
            <div className="xp-logo-mark">L</div>
            <span className="xp-logo-text">Luma<span>Fit</span></span>
          </Link>
          <div className="xp-nav-links">
            <Link to="/dashboard" className="xp-nav-link">Dashboard</Link>
            <Link to="/explore"   className="xp-nav-link act">Explore</Link>
            <Link to="/workouts"  className="xp-nav-link">Workouts</Link>
            <Link to="/progress"  className="xp-nav-link">Progress</Link>
          </div>
          <div className="xp-nav-sp"/>
          <button className="xp-nav-btn">Start Workout</button>
        </nav>

        {/* COMPACT TOP: title left, stat pills right */}
        <div className="xp-top">
          <div className="xp-title-block">
            <div className="xp-eyebrow"><div className="xp-dot"/>EXERCISE LIBRARY</div>
            <h1 className="xp-title">FIND YOUR<br/><em>PERFECT MOVE</em></h1>
            <p className="xp-sub">{EX.length} exercises across four disciplines — click any card to start the timer.</p>
          </div>
          <div className="xp-stat-pills">
            <div className="xp-stat-row">
              {['cardio','strength','yoga','hiit'].map(k=>(
                <button key={k}
                  className={`xp-stat-pill sp-${k}`}
                  onClick={()=>{setCat(k);setDiff('all');setQ('');}}
                >
                  {CAT_ICONS[k]}
                  <span className="xp-stat-num">{counts[k]}</span>
                  <span className="xp-stat-lbl">{k.charAt(0).toUpperCase()+k.slice(1)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* FILTER BAR */}
        <div className="xp-bar">
          <div className="xp-search-wrap">
            <span className="xp-search-ico"><Search size={14}/></span>
            <input ref={inputRef} className="xp-search"
              placeholder="Search exercises, muscles… (⌘K)"
              value={q} onChange={e=>{setQ(e.target.value);}}
            />
            {q&&<button className="xp-search-clr" onClick={()=>setQ('')}><X size={10}/></button>}
          </div>
          <div className="xp-tabs">
            {CATS.map(c=>(
              <button key={c.k}
                className={`xp-tab t-${c.k}${cat===c.k?' ta':''}`}
                onClick={()=>setCat(c.k)}
              >
                {c.k!=='all'&&CAT_ICONS[c.k]}
                {c.l}
                <span className="xp-tab-n">{c.k==='all'?EX.length:counts[c.k]}</span>
              </button>
            ))}
          </div>
          <div className="xp-diffs">
            <span className="xp-dlbl">LEVEL</span>
            {DIFFS.map(d=>(
              <button key={d.k}
                className={`xp-dpill d-${d.k}${diff===d.k?' da':''}`}
                onClick={()=>setDiff(d.k)}
              >{d.l}</button>
            ))}
          </div>
        </div>

        {/* RESULTS BAR */}
        <div className="xp-results" ref={gridRef}>
          Showing <strong style={{margin:'0 4px'}}>{filtered.length}</strong>
          exercise{filtered.length!==1?'s':''}
          {page>1&&<> · Page <strong style={{marginLeft:3}}>{page}</strong> of <strong style={{marginLeft:3}}>{totalPages}</strong></>}
          <div className="xp-results-line"/>
          <span className="xp-results-hint">Click any card to start timer</span>
        </div>

        {/* GRID */}
        <div className="xp-grid">
          {paged.length===0
            ?<div className="xp-empty">
               <div className="xp-empty-ic">🔍</div>
               <p>No exercises match your filters</p>
             </div>
            :paged.map((ex,i)=>(
               <Card key={ex.name+i} ex={ex} idx={i} onStart={handleStart}/>
             ))
          }
        </div>

        {/* PAGINATION */}
        {totalPages>1&&(
          <div className="xp-page">
            <span className="xp-page-info">{(page-1)*PER_PAGE+1}–{Math.min(page*PER_PAGE,filtered.length)} of {filtered.length}</span>
            <button className="xp-page-btn" disabled={page===1} onClick={()=>changePage(page-1)}>
              <ChevronLeft size={15}/>
            </button>
            {pageButtons.map((p,i)=>
              p==='…'
                ?<span key={`d${i}`} className="xp-page-dots">…</span>
                :<button key={p} className={`xp-page-btn${page===p?' active':''}`} onClick={()=>changePage(p)}>{p}</button>
            )}
            <button className="xp-page-btn" disabled={page===totalPages} onClick={()=>changePage(page+1)}>
              <ChevronRight size={15}/>
            </button>
          </div>
        )}

        {/* MODAL */}
        {modal&&<TimerModal ex={modal.ex} img={modal.img} onClose={handleClose}/>}
      </div>
    </>
  );
}