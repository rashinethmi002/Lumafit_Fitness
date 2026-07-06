import { useEffect, useState } from 'react';

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  @keyframes sp-fade-in    { from { opacity: 0 } to { opacity: 1 } }
  @keyframes sp-scale-in   { from { opacity: 0; transform: scale(0.82) } to { opacity: 1; transform: scale(1) } }
  @keyframes sp-slide-up   { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: translateY(0) } }
  @keyframes sp-exit       { from { opacity: 1; transform: translateY(0) } to { opacity: 0; transform: translateY(-18px) } }
  @keyframes sp-orb-drift  { 0%,100% { transform: translate(0,0) } 50% { transform: translate(12px,-16px) } }

  /* Circular spinner — arc rotates */
  @keyframes sp-spin       { to { transform: rotate(360deg) } }
  /* Pulse glow on logo card */
  @keyframes sp-glow-pulse { 0%,100% { box-shadow: 0 0 0 1px rgba(124,58,237,0.2), 0 8px 32px rgba(0,0,0,0.45), 0 0 28px rgba(124,58,237,0.15); }
                              50%     { box-shadow: 0 0 0 1px rgba(124,58,237,0.45), 0 8px 40px rgba(0,0,0,0.5),  0 0 48px rgba(124,58,237,0.32); } }

  .sp-root {
    position: fixed; inset: 0; z-index: 9999;
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    background: #0c0c18;
    font-family: 'Manrope', sans-serif;
    overflow: hidden;
  }
  .sp-root.sp-exiting {
    animation: sp-exit 0.55s cubic-bezier(0.4,0,0.2,1) forwards;
    pointer-events: none;
  }

  .sp-bg-orb {
    position: absolute; border-radius: 50%;
    filter: blur(80px); pointer-events: none;
    animation: sp-orb-drift 7s ease-in-out infinite;
  }
  .sp-grid {
    position: absolute; inset: 0;
    background-image:
      linear-gradient(rgba(124,58,237,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(124,58,237,0.04) 1px, transparent 1px);
    background-size: 48px 48px;
    pointer-events: none; opacity: 0;
    animation: sp-fade-in 0.8s 0.3s ease forwards;
  }

  /* ── Outer spinner ring wraps the logo card ── */
  .sp-spinner-wrap {
    position: relative;
    width: 170px;
    height: 170px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* SVG sits absolutely, spins */
  .sp-spinner-svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    animation: sp-spin 1.8s linear infinite;
  }

  /* Static faint track circle (no animation) */
  .sp-spinner-track {
    position: absolute; inset: 0;
    width: 100%; height: 100%;
  }

  /* Logo card — circle */
  .sp-logo-card {
    position: relative;
    width: 140px;
    height: 140px;
    border-radius: 50%;
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    animation: sp-glow-pulse 2.4s ease-in-out infinite;
    z-index: 1;
    overflow: hidden;
  }
  .sp-logo-card img {
    width: 120px;
    height: 120px;
    object-fit: cover;
    object-position: center;
    display: block;
    border-radius: 50%;
  }

  /* Logo + brand wrapper */
  .sp-logo-wrap {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 28px;
    opacity: 0;
    animation: sp-scale-in 0.6s 0.2s cubic-bezier(0.34,1.56,0.64,1) forwards;
  }

  .sp-brand {
    display: flex; flex-direction: column;
    align-items: center; gap: 6px;
  }
  .sp-brand-name {
    font-size: 30px; font-weight: 800; color: #fff;
    letter-spacing: -0.02em;
    opacity: 0;
    animation: sp-slide-up 0.5s 0.55s ease forwards;
  }
  .sp-brand-name span { color: #a78bfa; }
  .sp-brand-tag {
    font-size: 10px; font-weight: 700;
    letter-spacing: 0.2em; color: rgba(167,139,250,0.45);
    text-transform: uppercase;
    opacity: 0;
    animation: sp-slide-up 0.5s 0.65s ease forwards;
  }

  /* Status text below everything */
  .sp-status-wrap {
    position: absolute;
    bottom: 60px; left: 50%;
    transform: translateX(-50%);
    display: flex; flex-direction: column;
    align-items: center; gap: 10px;
    opacity: 0;
    animation: sp-fade-in 0.5s 0.9s ease forwards;
    white-space: nowrap;
  }
  .sp-status {
    font-size: 11px; font-weight: 600;
    color: rgba(255,255,255,0.22);
    letter-spacing: 0.1em;
  }
`;

const PHASES = ['Initialising…', 'Loading workouts…', 'Ready'];

/* Circular arc spinner via SVG stroke-dashoffset */
function Spinner() {
  const r  = 80;          // radius — fits inside 180px viewBox with stroke
  const cx = 85;
  const cy = 85;
  const circumference = 2 * Math.PI * r; // ~540
  const arcLength     = circumference * 0.28; // 28 % arc

  return (
    <>
      {/* faint full track */}
      <svg className="sp-spinner-track" viewBox="0 0 170 170">
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="rgba(124,58,237,0.12)"
          strokeWidth="2.5"
        />
      </svg>

      {/* spinning arc */}
      <svg className="sp-spinner-svg" viewBox="0 0 170 170">
        <defs>
          <linearGradient id="sp-arc-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%"   stopColor="#4F46E5" stopOpacity="0" />
            <stop offset="50%"  stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#a78bfa" />
          </linearGradient>
        </defs>
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="url(#sp-arc-grad)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={`${arcLength} ${circumference - arcLength}`}
          strokeDashoffset={0}
          transform={`rotate(-90 ${cx} ${cy})`}
        />
      </svg>
    </>
  );
}

export default function SplashScreen({ onComplete }) {
  const [exiting, setExiting] = useState(false);
  const [phase,   setPhase]   = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 1200);
    const t2 = setTimeout(() => setPhase(2), 2200);
    const t3 = setTimeout(() => setExiting(true), 2900);
    const t4 = setTimeout(() => onComplete?.(), 3450);
    return () => [t1, t2, t3, t4].forEach(clearTimeout);
  }, [onComplete]);

  return (
    <>
      <style>{css}</style>
      <div className={`sp-root${exiting ? ' sp-exiting' : ''}`}>

        {/* Atmosphere */}
        <div className="sp-grid" />
        <div className="sp-bg-orb" style={{
          width:380, height:380, top:'10%', left:'15%',
          background:'radial-gradient(circle,rgba(124,58,237,0.18),transparent 70%)',
        }} />
        <div className="sp-bg-orb" style={{
          width:260, height:260, bottom:'12%', right:'14%',
          background:'radial-gradient(circle,rgba(79,70,229,0.14),transparent 70%)',
          animationDelay:'3.5s', animationDirection:'reverse',
        }} />

        {/* Logo + spinner */}
        <div className="sp-logo-wrap">
          <div className="sp-spinner-wrap">
            <Spinner />
            <div className="sp-logo-card">
              <img
                src="/images/13405e60-f67d-4790-b7b9-2863d8e9ec79.png"
                alt="LumaFit logo"
              />
            </div>
          </div>

          <div className="sp-brand">
            <div className="sp-brand-name">Luma<span>Fit</span></div>
            <div className="sp-brand-tag">Your Fitness Companion</div>
          </div>
        </div>

        {/* Status */}
        <div className="sp-status-wrap">
          <div className="sp-status">{PHASES[phase]}</div>
        </div>

      </div>
    </>
  );
}