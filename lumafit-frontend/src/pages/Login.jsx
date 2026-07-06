import { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { loginAPI } from '../api/authAPI';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, LogIn, Eye, EyeOff, ArrowRight } from 'lucide-react';

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  @keyframes lf-fadeUp  { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }
  @keyframes lf-slideIn { from{opacity:0;transform:translateX(-28px)} to{opacity:1;transform:translateX(0)} }
  @keyframes lf-floatY  { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-9px)} }
  @keyframes lf-shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
  @keyframes lf-spin    { to{transform:rotate(360deg)} }
  @keyframes lf-glow    { 0%,100%{opacity:.6} 50%{opacity:1} }

  .lf-root {
    display: flex;
    min-height: 100vh;
    background: #0c0c18;
    font-family: 'Manrope', sans-serif;
  }

  /* ── LEFT PANEL ── */
  .lf-left {
    width: 42%;
    min-height: 100vh;
    background: linear-gradient(160deg, #0e0e22 0%, #100c2a 55%, #0c0a1e 100%);
    border-right: 1px solid rgba(124,58,237,0.12);
    padding: 44px 48px;
    display: flex;
    flex-direction: column;
    position: relative;
    overflow: hidden;
    animation: lf-slideIn .65s ease both;
  }

  .lf-pattern {
    position: absolute; inset: 0;
    background-image: radial-gradient(circle, rgba(255,255,255,0.035) 1px, transparent 1px);
    background-size: 28px 28px;
    pointer-events: none;
  }

  .lf-orb {
    position: absolute; border-radius: 50%;
    filter: blur(72px); pointer-events: none;
  }

  .lf-ring {
    position: absolute; border-radius: 50%;
    border: 1px solid rgba(124,58,237,0.18);
    pointer-events: none;
  }

  .lf-logo {
    display: flex; align-items: center; gap: 10px;
    position: relative; z-index: 2;
  }
  .lf-logo-mark {
    width: 36px; height: 36px; border-radius: 9px;
    background: linear-gradient(135deg, #7C3AED, #4F46E5);
    display: flex; align-items: center; justify-content: center;
    font-weight: 800; font-size: 17px; color: #fff;
    box-shadow: 0 4px 16px rgba(124,58,237,0.45);
  }
  .lf-logo-text {
    font-size: 19px; font-weight: 800; color: #fff;
  }
  .lf-logo-accent { color: #a78bfa; }

  .lf-left-body {
    position: relative; z-index: 2;
    margin-top: auto; margin-bottom: auto;
    padding-top: 56px;
  }

  .lf-eyebrow {
    font-size: 10px; letter-spacing: .18em;
    color: rgba(167,139,250,0.55);
    font-weight: 700; margin-bottom: 14px;
    display: block;
  }

  .lf-headline {
    font-size: 46px; font-weight: 800;
    line-height: 1.15; color: #fff; margin-bottom: 16px;
  }

  .lf-gradient {
    background: linear-gradient(135deg, #a78bfa, #7C3AED);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .lf-sub {
    font-size: 14px; color: rgba(255,255,255,0.38);
    line-height: 1.75; font-weight: 400;
  }

  .lf-pills {
    display: flex; flex-direction: column; gap: 12px; margin-top: 36px;
  }

  .lf-pill {
    display: flex; align-items: center; gap: 12px;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 12px; padding: 12px 16px;
    animation: lf-floatY 5s ease-in-out infinite;
  }
  .lf-pill-dot {
    width: 32px; height: 32px; border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .lf-pill-dot-inner {
    width: 9px; height: 9px; border-radius: 50%;
    animation: lf-glow 2s ease-in-out infinite;
  }
  .lf-pill-title {
    font-weight: 700; font-size: 13px; color: #fff;
    display: block;
  }
  .lf-pill-sub {
    font-size: 11px; color: rgba(255,255,255,0.36);
    display: block; margin-top: 1px;
  }

  .lf-left-footer {
    font-size: 11px; color: rgba(255,255,255,0.18);
    position: relative; z-index: 2; margin-top: auto;
  }

  /* ── RIGHT PANEL ── */
  .lf-right {
    flex: 1;
    display: flex; align-items: center; justify-content: center;
    padding: 48px 40px;
    background: #0f0f1c;
    animation: lf-fadeUp .5s .15s ease both;
  }

  .lf-form-wrap {
    width: 100%; max-width: 400px;
  }

  .lf-form-eyebrow {
    font-size: 10px; letter-spacing: .18em;
    color: rgba(167,139,250,0.55);
    font-weight: 700; margin-bottom: 10px;
    display: block;
    animation: lf-fadeUp .45s ease both;
  }

  .lf-form-title {
    font-size: 27px; font-weight: 800; color: #fff; margin-bottom: 8px;
    animation: lf-fadeUp .45s .05s ease both;
  }

  .lf-form-sub {
    font-size: 14px; color: rgba(255,255,255,0.34);
    font-weight: 400; margin-bottom: 0;
    animation: lf-fadeUp .45s .08s ease both;
  }

  .lf-form-sub a {
    color: #a78bfa; text-decoration: none; font-weight: 700;
  }

  /* Google btn */
  .lf-google {
    width: 100%; padding: 13px; border-radius: 10px;
    border: 1.5px solid rgba(255,255,255,0.09);
    background: rgba(255,255,255,0.03);
    color: rgba(255,255,255,0.72);
    font-size: 14px; font-family: 'Manrope', sans-serif; font-weight: 600;
    cursor: pointer; display: flex; align-items: center;
    justify-content: center; gap: 10px;
    transition: background .2s, border-color .2s, transform .2s;
    margin-top: 26px;
    animation: lf-fadeUp .45s .12s ease both;
  }
  .lf-google:hover {
    background: rgba(255,255,255,0.07);
    border-color: rgba(255,255,255,0.18);
    transform: translateY(-1px);
  }

  /* Divider */
  .lf-divider {
    display: flex; align-items: center; gap: 14px;
    margin: 20px 0;
    animation: lf-fadeUp .45s .16s ease both;
  }
  .lf-divider-line { flex: 1; height: 1px; background: rgba(255,255,255,0.07); }
  .lf-divider-text {
    font-size: 12px; color: rgba(255,255,255,0.22);
    white-space: nowrap;
  }

  /* Error box */
  .lf-error {
    background: rgba(239,68,68,0.09);
    border: 1px solid rgba(239,68,68,0.22);
    border-radius: 9px; padding: 11px 14px;
    font-size: 13px; color: #fca5a5;
    margin-bottom: 18px;
    animation: lf-fadeUp .3s ease;
    display: flex; align-items: center; gap: 8px;
  }

  /* Field */
  .lf-field { position: relative; margin-bottom: 18px; animation: lf-fadeUp .45s .2s ease both; }
  .lf-field-label {
    display: block; font-size: 11px; font-weight: 700;
    letter-spacing: .12em; color: rgba(167,139,250,0.65);
    margin-bottom: 8px;
  }
  .lf-field-inner { position: relative; display: flex; align-items: center; }
  .lf-field-icon {
    position: absolute; left: 14px;
    color: rgba(255,255,255,0.22); pointer-events: none;
    z-index: 2; transition: color .2s; display: flex;
  }
  .lf-field:focus-within .lf-field-icon { color: #a78bfa; }

  .lf-field input {
    width: 100%;
    padding: 13px 44px 13px 42px;
    background: rgba(255,255,255,0.05);
    border: 1.5px solid rgba(255,255,255,0.08);
    border-radius: 10px; color: #fff;
    font-size: 14px; font-family: 'Manrope', sans-serif; font-weight: 500;
    outline: none;
    transition: border-color .2s, background .2s, box-shadow .2s;
    -webkit-text-fill-color: #fff;
  }
  .lf-field input:-webkit-autofill,
  .lf-field input:-webkit-autofill:hover,
  .lf-field input:-webkit-autofill:focus {
    -webkit-box-shadow: 0 0 0 1000px #141428 inset !important;
    -webkit-text-fill-color: #fff !important;
    border-color: rgba(255,255,255,0.08) !important;
    caret-color: #fff;
  }
  .lf-field input::placeholder { color: rgba(255,255,255,0.2); font-weight: 400; }
  .lf-field input:focus {
    border-color: #7C3AED;
    background: rgba(124,58,237,0.07);
    box-shadow: 0 0 0 3px rgba(124,58,237,0.14);
  }

  .lf-toggle {
    position: absolute; right: 13px; background: none; border: none;
    cursor: pointer; color: rgba(255,255,255,0.22); padding: 0;
    display: flex; align-items: center; transition: color .2s; z-index: 2;
  }
  .lf-toggle:hover { color: rgba(255,255,255,0.55); }

  .lf-forgot {
    text-align: right; margin-top: -10px; margin-bottom: 22px;
    animation: lf-fadeUp .45s .24s ease both;
  }
  .lf-forgot span {
    font-size: 12px; color: #a78bfa;
    cursor: pointer; font-weight: 600;
  }

  /* Submit */
  .lf-submit {
    width: 100%; padding: 14px; border: none; border-radius: 10px;
    background: linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%);
    color: #fff; font-size: 15px; font-weight: 700;
    font-family: 'Manrope', sans-serif; cursor: pointer;
    position: relative; overflow: hidden;
    transition: transform .2s, box-shadow .2s;
    box-shadow: 0 4px 20px rgba(124,58,237,0.45);
    display: flex; align-items: center; justify-content: center; gap: 8px;
    animation: lf-fadeUp .45s .26s ease both;
  }
  .lf-submit:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 28px rgba(124,58,237,0.6);
  }
  .lf-submit:disabled { opacity: .6; cursor: not-allowed; }
  .lf-submit .lf-shimmer {
    position: absolute; inset: 0;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent);
    background-size: 200% 100%;
    animation: lf-shimmer 1.8s infinite;
  }

  /* Guest link */
  .lf-guest {
    display: flex; align-items: center; justify-content: center; gap: 6px;
    margin-top: 18px; padding: 11px; border-radius: 9px;
    border: 1px dashed rgba(255,255,255,0.08);
    color: rgba(255,255,255,0.28); font-size: 13px;
    text-decoration: none; font-weight: 500;
    transition: border-color .2s, color .2s;
    animation: lf-fadeUp .45s .3s ease both;
  }
  .lf-guest:hover {
    border-color: rgba(255,255,255,0.16);
    color: rgba(255,255,255,0.52);
  }

  /* ─── RESPONSIVE ─── */

  /* Tablet */
  @media (max-width: 900px) {
    .lf-left { width: 38%; padding: 36px 32px; }
    .lf-headline { font-size: 36px; }
    .lf-right { padding: 40px 28px; }
  }

  /* Mobile — stack vertically */
  @media (max-width: 640px) {
    .lf-root { flex-direction: column; }

    .lf-left {
      width: 100%;
      min-height: auto;
      padding: 28px 24px 32px;
      animation: lf-fadeUp .5s ease both;
    }

    .lf-left-body { padding-top: 28px; margin: 0; }
    .lf-headline   { font-size: 30px; }
    .lf-pills      { display: none; }
    .lf-left-footer { display: none; }
    .lf-ring        { display: none; }

    .lf-right {
      flex: none;
      padding: 32px 20px 40px;
      align-items: flex-start;
    }

    .lf-form-wrap { max-width: 100%; }
    .lf-form-title { font-size: 22px; }
    .lf-headline   { font-size: 28px; }
  }
`;

export default function Login() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { login } = useAuth();
  const from      = location.state?.from?.pathname || '/dashboard';

  const [form,    setForm]    = useState({ email: '', password: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw,  setShowPw]  = useState(false);

  const onChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await loginAPI(form.email, form.password);
      login(data);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const PILLS = [
    { color: '#7C3AED', label: '680+ Workouts',  sub: 'Strength, Cardio, Yoga & more' },
    { color: '#4F46E5', label: '50K+ Athletes',  sub: 'Training with LumaFit today'   },
    { color: '#6366F1', label: 'Real Progress',  sub: 'Tracked, charted, celebrated'  },
  ];

  return (
    <>
      <style>{css}</style>
      <div className="lf-root">

        {/* ── LEFT PANEL ── */}
        <div className="lf-left">
          <div className="lf-pattern" />
          <div className="lf-orb" style={{width:320,height:320,top:-80,left:-60,background:'radial-gradient(circle,rgba(124,58,237,0.28),transparent 70%)'}} />
          <div className="lf-orb" style={{width:200,height:200,bottom:60,right:-10,background:'radial-gradient(circle,rgba(79,70,229,0.22),transparent 70%)'}} />
          <div className="lf-ring" style={{width:200,height:200,top:'30%',left:'20%',animation:'lf-spin 22s linear infinite'}} />
          <div className="lf-ring" style={{width:300,height:300,top:'22%',left:'8%',animation:'lf-spin 34s linear infinite reverse',borderStyle:'dashed'}} />

          <div className="lf-logo">
            <div className="lf-logo-mark">L</div>
            <span className="lf-logo-text">Luma<span className="lf-logo-accent">Fit</span></span>
          </div>

          <div className="lf-left-body">
            <span className="lf-eyebrow">YOUR FITNESS COMPANION</span>
            <h1 className="lf-headline">
              Train smarter.<br />
              <span className="lf-gradient">Live stronger.</span>
            </h1>
            <p className="lf-sub">
              Track every rep. Visualize every gain.<br />
              Build the habit that changes everything.
            </p>

            <div className="lf-pills">
              {PILLS.map((p, i) => (
                <div key={i} className="lf-pill" style={{animationDelay:`${i * 0.5}s`}}>
                  <div className="lf-pill-dot" style={{background:`${p.color}22`}}>
                    <div className="lf-pill-dot-inner"
                      style={{background:p.color, boxShadow:`0 0 8px ${p.color}`, animationDelay:`${i*0.3}s`}} />
                  </div>
                  <div>
                    <span className="lf-pill-title">{p.label}</span>
                    <span className="lf-pill-sub">{p.sub}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="lf-left-footer">© 2026 LumaFit · Move with purpose.</p>
        </div>

        {/* ── RIGHT PANEL ── */}
        <div className="lf-right">
          <div className="lf-form-wrap">

            <span className="lf-form-eyebrow">WELCOME BACK</span>
            <h2 className="lf-form-title">Log in to your account</h2>
            <p className="lf-form-sub">
              No account? <Link to="/register">Create one free →</Link>
            </p>

            {/* Google */}
            <button className="lf-google" onClick={() => alert('Google login — coming soon!')}>
              <svg width="17" height="17" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.35-8.16 2.35-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              </svg>
              Continue with Google
            </button>

            {/* Divider */}
            <div className="lf-divider">
              <div className="lf-divider-line" />
              <span className="lf-divider-text">or sign in with email</span>
              <div className="lf-divider-line" />
            </div>

            {/* Error */}
            {error && (
              <div className="lf-error">
                <Lock size={14} /> {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={onSubmit}>
              <div className="lf-field">
                <label className="lf-field-label">EMAIL ADDRESS</label>
                <div className="lf-field-inner">
                  <span className="lf-field-icon"><Mail size={15} /></span>
                  <input
                    type="email" name="email"
                    placeholder="you@example.com"
                    value={form.email} onChange={onChange}
                    required autoComplete="email"
                  />
                </div>
              </div>

              <div className="lf-field" style={{animationDelay:'.23s'}}>
                <label className="lf-field-label">PASSWORD</label>
                <div className="lf-field-inner">
                  <span className="lf-field-icon"><Lock size={15} /></span>
                  <input
                    type={showPw ? 'text' : 'password'}
                    name="password" placeholder="Your password"
                    value={form.password} onChange={onChange}
                    required autoComplete="current-password"
                  />
                  <button type="button" className="lf-toggle" onClick={() => setShowPw(v => !v)}>
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div className="lf-forgot">
                <span>Forgot password?</span>
              </div>

              <button className="lf-submit" type="submit" disabled={loading}>
                {loading && <span className="lf-shimmer" />}
                {loading ? 'Signing in…' : <><LogIn size={16} /> Login Now</>}
              </button>
            </form>

            <Link to="/dashboard" className="lf-guest">
              <ArrowRight size={13} /> Continue as Guest
            </Link>

          </div>
        </div>

      </div>
    </>
  );
}