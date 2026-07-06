/**
 * WorkoutPageTemplate.jsx
 * 
 * Copy this file and rename it for each workout page:
 *   src/pages/Strength.jsx
 *   src/pages/Yoga.jsx
 *   src/pages/Cardio.jsx
 *   src/pages/Hiit.jsx
 *   src/pages/Explore.jsx
 *
 * Just change: PAGE_TITLE, PAGE_COLOR, and your content inside <main>
 */

import Sidebar from '../components/Sidebar';
import { useTheme } from '../context/ThemeContext';

// ── Customise these per page ──
const PAGE_TITLE = 'Strength Training';
const PAGE_COLOR = '#a78bfa'; // accent color for this page

export default function Strength() {
  const { dark } = useTheme();

  const bg    = dark ? '#09071a'                  : '#F0EEFF';
  const card  = dark ? 'rgba(255,255,255,0.032)'  : '#FFFFFF';
  const bord  = dark ? 'rgba(255,255,255,0.07)'   : 'rgba(124,58,237,0.09)';
  const text  = dark ? '#ffffff'                  : '#160d30';
  const textS = dark ? 'rgba(255,255,255,0.5)'    : '#6b6095';

  const F = { fontFamily: "'Plus Jakarta Sans', sans-serif" };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: bg, transition: 'background 0.3s' }}>

      {/* Sidebar auto-collapses to icon-only on this route */}
      <Sidebar />

      {/* ── Page content ── */}
      <main style={{
        flex: 1, minWidth: 0, overflowY: 'auto',
        padding: '32px 36px',
        // Push below mobile topbar
        paddingTop: undefined,
      }}>

        {/* Add top padding on mobile to clear the fixed topbar */}
        <style>{`
          @media (max-width: 768px) {
            .workout-main-inner { padding-top: 80px; }
          }
        `}</style>

        <div className="workout-main-inner">
          {/* Page header */}
          <div style={{ marginBottom: 28 }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              background: `${PAGE_COLOR}18`, border: `1px solid ${PAGE_COLOR}33`,
              borderRadius: 99, padding: '4px 12px', marginBottom: 12,
            }}>
              <span style={{ width: 7, height: 7, borderRadius: '50%', background: PAGE_COLOR, boxShadow: `0 0 6px ${PAGE_COLOR}88` }} />
              <span style={{ fontSize: 11, fontWeight: 700, color: PAGE_COLOR, ...F, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Workout
              </span>
            </div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: text, ...F, marginBottom: 6 }}>{PAGE_TITLE}</h1>
            <p style={{ fontSize: 13, color: textS, ...F }}>Choose a workout to get started</p>
          </div>

          {/* ── Your workout content goes here ── */}
          <div style={{
            background: card, border: `1px solid ${bord}`,
            borderRadius: 18, padding: 28, textAlign: 'center',
          }}>
            <p style={{ fontSize: 14, color: textS, ...F }}>
              Your {PAGE_TITLE} workouts will appear here.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}