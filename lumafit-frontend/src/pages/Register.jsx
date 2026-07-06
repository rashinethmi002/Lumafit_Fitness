import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerAPI } from '../api/authAPI';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Lock, UserPlus, Eye, EyeOff, ArrowRight, Check } from 'lucide-react';

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  @keyframes rg-fadeUp  { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }
  @keyframes rg-slideIn { from{opacity:0;transform:translateX(-28px)} to{opacity:1;transform:translateX(0)} }
  @keyframes rg-floatY  { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-9px)} }
  @keyframes rg-shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
  @keyframes rg-spin    { to{transform:rotate(360deg)} }
  @keyframes rg-glow    { 0%,100%{opacity:.6} 50%{opacity:1} }

  .rg-root {
    display: flex;
    min-height: 100vh;
    background: #0c0c18;
    font-family: 'Manrope', sans-serif;
  }

  /* ── LEFT PANEL ── */
  .rg-left {
    width: 42%;
    min-height: 100vh;
    background: linear-gradient(160deg, #0e0e22 0%, #100c2a 55%, #0c0a1e 100%);
    border-right: 1px solid rgba(124,58,237,0.12);
    padding: 44px 48px;
    display: flex;
    flex-direction: column;
    position: relative;
    overflow: hidden;
    animation: rg-slideIn .65s ease both;
  }

  .rg-pattern {
    position: absolute; inset: 0;
    background-image: radial-gradient(circle, rgba(255,255,255,0.035) 1px, transparent 1px);
    background-size: 28px 28px;
    pointer-events: none;
  }

  .rg-orb {
    position: absolute; border-radius: 50%;
    filter: blur(72px); pointer-events: none;
  }

  .rg-ring {
    position: absolute; border-radius: 50%;
    border: 1px solid rgba(124,58,237,0.18);
    pointer-events: none;
  }

  .rg-logo {
    display: flex; align-items: center; gap: 10px;
    position: relative; z-index: 2;
  }
  .rg-logo-mark {
    width: 36px; height: 36px; border-radius: 9px;
    background: linear-gradient(135deg, #7C3AED, #4F46E5);
    display: flex; align-items: center; justify-content: center;
    font-weight: 800; font-size: 17px; color: #fff;
    box-shadow: 0 4px 16px rgba(124,58,237,0.45);
  }
  .rg-logo-text {
    font-size: 19px; font-weight: 800; color: #fff;
  }
  .rg-logo-accent { color: #a78bfa; }

  .rg-left-body {
    position: relative; z-index: 2;
    margin-top: auto; margin-bottom: auto;
    padding-top: 56px;
  }

  .rg-eyebrow {
    font-size: 10px; letter-spacing: .18em;
    color: rgba(167,139,250,0.55);
    font-weight: 700; margin-bottom: 14px;
    display: block;
  }

  .rg-headline {
    font-size: 46px; font-weight: 800;
    line-height: 1.15; color: #fff; margin-bottom: 16px;
  }

  .rg-gradient {
    background: linear-gradient(135deg, #a78bfa, #7C3AED);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .rg-sub {
    font-size: 14px; color: rgba(255,255,255,0.38);
    line-height: 1.75; font-weight: 400;
  }

  .rg-steps {
    display: flex; flex-direction: column; gap: 16px; margin-top: 36px;
  }

  .rg-step {
    display: flex; align-items: center; gap: 14px;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 12px; padding: 14px 16px;
    animation: rg-floatY 5s ease-in-out infinite;
  }
  .rg-step-num {
    min-width: 34px; height: 34px; border-radius: 8px;
    background: rgba(124,58,237,0.18);
    border: 1px solid rgba(124,58,237,0.32);
    display: flex; align-items: center; justify-content: center;
    font-size: 11px; font-weight: 800; color: #a78bfa;
    flex-shrink: 0;
  }
  .rg-step-title {
    font-weight: 700; font-size: 13px; color: #fff;
    display: block;
  }
  .rg-step-sub {
    font-size: 11px; color: rgba(255,255,255,0.36);
    display: block; margin-top: 1px;
  }

  .rg-left-footer {
    font-size: 11px; color: rgba(255,255,255,0.18);
    position: relative; z-index: 2; margin-top: auto;
  }

  /* ── RIGHT PANEL ── */
  .rg-right {
    flex: 1;
    display: flex; align-items: center; justify-content: center;
    padding: 48px 40px;
    background: #0f0f1c;
    overflow-y: auto;
    animation: rg-fadeUp .5s .15s ease both;
  }

  .rg-form-wrap {
    width: 100%; max-width: 420px;
  }

  .rg-form-eyebrow {
    font-size: 10px; letter-spacing: .18em;
    color: rgba(167,139,250,0.55);
    font-weight: 700; margin-bottom: 10px;
    display: block;
    animation: rg-fadeUp .45s ease both;
  }

  .rg-form-title {
    font-size: 27px; font-weight: 800; color: #fff; margin-bottom: 8px;
    animation: rg-fadeUp .45s .05s ease both;
  }

  .rg-form-sub {
    font-size: 14px; color: rgba(255,255,255,0.34);
    font-weight: 400; margin-bottom: 0;
    animation: rg-fadeUp .45s .08s ease both;
  }
  .rg-form-sub a { color: #a78bfa; text-decoration: none; font-weight: 700; }

  /* Google btn */
  .rg-google {
    width: 100%; padding: 13px; border-radius: 10px;
    border: 1.5px solid rgba(255,255,255,0.09);
    background: rgba(255,255,255,0.03);
    color: rgba(255,255,255,0.72);
    font-size: 14px; font-family: 'Manrope', sans-serif; font-weight: 600;
    cursor: pointer; display: flex; align-items: center;
    justify-content: center; gap: 10px;
    transition: background .2s, border-color .2s, transform .2s;
    margin-top: 26px;
    animation: rg-fadeUp .45s .12s ease both;
  }
  .rg-google:hover {
    background: rgba(255,255,255,0.07);
    border-color: rgba(255,255,255,0.18);
    transform: translateY(-1px);
  }

  /* Divider */
  .rg-divider {
    display: flex; align-items: center; gap: 14px;
    margin: 20px 0;
    animation: rg-fadeUp .45s .16s ease both;
  }
  .rg-divider-line { flex: 1; height: 1px; background: rgba(255,255,255,0.07); }
  .rg-divider-text {
    font-size: 12px; color: rgba(255,255,255,0.22);
    white-space: nowrap;
  }

  /* Error */
  .rg-error {
    background: rgba(239,68,68,0.09);
    border: 1px solid rgba(239,68,68,0.22);
    border-radius: 9px; padding: 11px 14px;
    font-size: 13px; color: #fca5a5;
    margin-bottom: 18px;
    animation: rg-fadeUp .3s ease;
    display: flex; align-items: center; gap: 8px;
  }

  /* Two-col grid */
  .rg-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
    margin-bottom: 18px;
  }

  /* Field */
  .rg-field { position: relative; margin-bottom: 18px; animation: rg-fadeUp .45s .2s ease both; }
  .rg-field-label {
    display: block; font-size: 11px; font-weight: 700;
    letter-spacing: .12em; color: rgba(167,139,250,0.65);
    margin-bottom: 8px;
  }
  .rg-field-inner { position: relative; display: flex; align-items: center; }
  .rg-field-icon {
    position: absolute; left: 14px;
    color: rgba(255,255,255,0.22); pointer-events: none;
    z-index: 2; transition: color .2s; display: flex;
  }
  .rg-field:focus-within .rg-field-icon { color: #a78bfa; }

  .rg-field input {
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
  .rg-field input:-webkit-autofill,
  .rg-field input:-webkit-autofill:hover,
  .rg-field input:-webkit-autofill:focus {
    -webkit-box-shadow: 0 0 0 1000px #141428 inset !important;
    -webkit-text-fill-color: #fff !important;
    border-color: rgba(255,255,255,0.08) !important;
    caret-color: #fff;
  }
  .rg-field input::placeholder { color: rgba(255,255,255,0.2); font-weight: 400; }
  .rg-field input:focus {
    border-color: #7C3AED;
    background: rgba(124,58,237,0.07);
    box-shadow: 0 0 0 3px rgba(124,58,237,0.14);
  }

  .rg-toggle {
    position: absolute; right: 13px; background: none; border: none;
    cursor: pointer; color: rgba(255,255,255,0.22); padding: 0;
    display: flex; align-items: center; transition: color .2s; z-index: 2;
  }
  .rg-toggle:hover { color: rgba(255,255,255,0.55); }

  /* Strength */
  .rg-strength-wrap { margin-top: -10px; margin-bottom: 16px; }
  .rg-strength-bars { display: flex; gap: 5px; margin-bottom: 6px; }
  .rg-bar {
    flex: 1; height: 3px; border-radius: 99px;
    background: rgba(255,255,255,0.08);
    transition: background .35s;
  }
  .rg-strength-label { font-size: 11px; font-weight: 600; }

  /* Checkbox */
  .rg-check-wrap {
    display: flex; align-items: center; gap: 10px;
    margin-bottom: 20px; cursor: pointer;
    animation: rg-fadeUp .45s .24s ease both;
  }
  .rg-checkbox {
    width: 18px; height: 18px; border-radius: 5px;
    border: 1.5px solid rgba(255,255,255,0.15);
    background: rgba(255,255,255,0.04);
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0; transition: all .2s;
  }
  .rg-checkbox.checked { background: #7C3AED; border-color: #7C3AED; }
  .rg-check-text { font-size: 12px; color: rgba(255,255,255,0.38); }
  .rg-check-text a { color: #a78bfa; text-decoration: none; }

  /* Submit */
  .rg-submit {
    width: 100%; padding: 14px; border: none; border-radius: 10px;
    background: linear-gradient(135deg, #7C3AED 0%, #4F46E5 100%);
    color: #fff; font-size: 15px; font-weight: 700;
    font-family: 'Manrope', sans-serif; cursor: pointer;
    position: relative; overflow: hidden;
    transition: transform .2s, box-shadow .2s;
    box-shadow: 0 4px 20px rgba(124,58,237,0.45);
    display: flex; align-items: center; justify-content: center; gap: 8px;
    animation: rg-fadeUp .45s .26s ease both;
  }
  .rg-submit:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 28px rgba(124,58,237,0.6);
  }
  .rg-submit:disabled { opacity: .6; cursor: not-allowed; }
  .rg-submit .rg-shimmer {
    position: absolute; inset: 0;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent);
    background-size: 200% 100%;
    animation: rg-shimmer 1.8s infinite;
  }

  /* Guest link */
  .rg-guest {
    display: flex; align-items: center; justify-content: center; gap: 6px;
    margin-top: 18px; padding: 11px; border-radius: 9px;
    border: 1px dashed rgba(255,255,255,0.08);
    color: rgba(255,255,255,0.28); font-size: 13px;
    text-decoration: none; font-weight: 500;
    transition: border-color .2s, color .2s;
    animation: rg-fadeUp .45s .3s ease both;
  }
  .rg-guest:hover {
    border-color: rgba(255,255,255,0.16);
    color: rgba(255,255,255,0.52);
  }

  /* ── RESPONSIVE ── */

  /* Tablet */
  @media (max-width: 900px) {
    .rg-left { width: 38%; padding: 36px 32px; }
    .rg-headline { font-size: 36px; }
    .rg-right { padding: 40px 28px; }
  }

  /* Narrow tablet — collapse grid to 1-col */
  @media (max-width: 720px) {
    .rg-grid { grid-template-columns: 1fr; }
  }

  /* Mobile — stack vertically */
  @media (max-width: 640px) {
    .rg-root { flex-direction: column; }

    .rg-left {
      width: 100%;
      min-height: auto;
      padding: 28px 24px 32px;
      animation: rg-fadeUp .5s ease both;
    }

    .rg-left-body { padding-top: 28px; margin: 0; }
    .rg-headline   { font-size: 30px; }
    .rg-steps      { display: none; }
    .rg-left-footer { display: none; }
    .rg-ring        { display: none; }

    .rg-right {
      flex: none;
      padding: 32px 20px 40px;
      align-items: flex-start;
    }

    .rg-form-wrap { max-width: 100%; }
    .rg-form-title { font-size: 22px; }
    .rg-grid { grid-template-columns: 1fr; }
  }
`;

function strength(pw) {
  let s = 0;
  if (pw.length >= 6) s++;
  if (pw.length >= 10) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9!@#$%^&*]/.test(pw)) s++;
  return s;
}
const STR_COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e'];
const STR_LABELS = ['Too short', 'Weak', 'Fair', 'Strong', 'Very strong'];

const STEPS = [
  { n: '01', t: 'Create your account',  d: 'Free forever. No card needed.' },
  { n: '02', t: 'Set your goals',        d: 'We tailor your program for you.' },
  { n: '03', t: 'Start training today',  d: 'Day one begins the moment you sign up.' },
];

export default function Register() {
  const navigate  = useNavigate();
  const { login } = useAuth();

  const [form,    setForm]    = useState({ name: '', email: '', password: '', confirm: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw,  setShowPw]  = useState(false);
  const [showCf,  setShowCf]  = useState(false);
  const [agreed,  setAgreed]  = useState(false);

  const pw  = form.password;
  const str = strength(pw);

  const onChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async e => {
    e.preventDefault();
    setError('');
    if (pw !== form.confirm) return setError('Passwords do not match.');
    if (!agreed)             return setError('Please agree to the Terms to continue.');
    setLoading(true);
    try {
      const data = await registerAPI(form.name, form.email, pw);
      login(data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{css}</style>
      <div className="rg-root">

        {/* ── LEFT PANEL ── */}
        <div className="rg-left">
          <div className="rg-pattern" />
          <div className="rg-orb" style={{width:320,height:320,top:-80,left:-60,background:'radial-gradient(circle,rgba(124,58,237,0.28),transparent 70%)'}} />
          <div className="rg-orb" style={{width:200,height:200,bottom:60,right:-10,background:'radial-gradient(circle,rgba(79,70,229,0.22),transparent 70%)'}} />
          <div className="rg-ring" style={{width:200,height:200,top:'30%',left:'20%',animation:'rg-spin 22s linear infinite'}} />
          <div className="rg-ring" style={{width:300,height:300,top:'22%',left:'8%',animation:'rg-spin 34s linear infinite reverse',borderStyle:'dashed'}} />

          <div className="rg-logo">
            <div className="rg-logo-mark">L</div>
            <span className="rg-logo-text">Luma<span className="rg-logo-accent">Fit</span></span>
          </div>

          <div className="rg-left-body">
            <span className="rg-eyebrow">JOIN THE MOVEMENT</span>
            <h1 className="rg-headline">
              Your journey<br />
              <span className="rg-gradient">starts here.</span>
            </h1>
            <p className="rg-sub">
              One free account. Every workout.<br />Unlimited potential.
            </p>

            <div className="rg-steps">
              {STEPS.map((s, i) => (
                <div key={i} className="rg-step" style={{animationDelay:`${i * 0.5}s`}}>
                  <div className="rg-step-num">{s.n}</div>
                  <div>
                    <span className="rg-step-title">{s.t}</span>
                    <span className="rg-step-sub">{s.d}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="rg-left-footer">© 2026 LumaFit · Move with purpose.</p>
        </div>

        {/* ── RIGHT PANEL ── */}
        <div className="rg-right">
          <div className="rg-form-wrap">

            <span className="rg-form-eyebrow">GET STARTED — IT'S FREE</span>
            <h2 className="rg-form-title">Create your account</h2>
            <p className="rg-form-sub">
              Already have one? <Link to="/login">Log in →</Link>
            </p>

            {/* Google */}
            <button className="rg-google" onClick={() => alert('Google sign-up — coming soon!')}>
              <svg width="17" height="17" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.35-8.16 2.35-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              </svg>
              Sign up with Google
            </button>

            {/* Divider */}
            <div className="rg-divider">
              <div className="rg-divider-line" />
              <span className="rg-divider-text">or sign up with email</span>
              <div className="rg-divider-line" />
            </div>

            {/* Error */}
            {error && (
              <div className="rg-error">
                <Lock size={14} /> {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={onSubmit}>

              {/* Name + Email — 2-col on desktop, 1-col on mobile */}
              <div className="rg-grid">
                <div className="rg-field" style={{marginBottom:0}}>
                  <label className="rg-field-label">FULL NAME</label>
                  <div className="rg-field-inner">
                    <span className="rg-field-icon"><User size={15} /></span>
                    <input
                      type="text" name="name" placeholder="Alex Johnson"
                      value={form.name} onChange={onChange}
                      required autoComplete="name"
                    />
                  </div>
                </div>
                <div className="rg-field" style={{marginBottom:0}}>
                  <label className="rg-field-label">EMAIL</label>
                  <div className="rg-field-inner">
                    <span className="rg-field-icon"><Mail size={15} /></span>
                    <input
                      type="email" name="email" placeholder="you@email.com"
                      value={form.email} onChange={onChange}
                      required autoComplete="email"
                    />
                  </div>
                </div>
              </div>

              {/* Password */}
              <div className="rg-field" style={{animationDelay:'.21s'}}>
                <label className="rg-field-label">PASSWORD</label>
                <div className="rg-field-inner">
                  <span className="rg-field-icon"><Lock size={15} /></span>
                  <input
                    type={showPw ? 'text' : 'password'}
                    name="password" placeholder="Min. 6 characters"
                    value={pw} onChange={onChange}
                    required autoComplete="new-password"
                  />
                  <button type="button" className="rg-toggle" onClick={() => setShowPw(v => !v)}>
                    {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* Strength meter */}
              {pw.length > 0 && (
                <div className="rg-strength-wrap">
                  <div className="rg-strength-bars">
                    {[0,1,2,3].map(i => (
                      <div key={i} className="rg-bar"
                        style={{background: i < str ? STR_COLORS[str - 1] : undefined}} />
                    ))}
                  </div>
                  <span className="rg-strength-label"
                    style={{color: STR_COLORS[str - 1] || 'rgba(255,255,255,0.25)'}}>
                    {STR_LABELS[str]}
                  </span>
                </div>
              )}

              {/* Confirm */}
              <div className="rg-field" style={{animationDelay:'.23s'}}>
                <label className="rg-field-label">CONFIRM PASSWORD</label>
                <div className="rg-field-inner">
                  <span className="rg-field-icon"><Lock size={15} /></span>
                  <input
                    type={showCf ? 'text' : 'password'}
                    name="confirm" placeholder="Repeat password"
                    value={form.confirm} onChange={onChange}
                    required autoComplete="new-password"
                  />
                  <button type="button" className="rg-toggle" onClick={() => setShowCf(v => !v)}>
                    {showCf ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* Terms */}
              <div className="rg-check-wrap" onClick={() => setAgreed(v => !v)}>
                <div className={`rg-checkbox ${agreed ? 'checked' : ''}`}>
                  {agreed && <Check size={11} color="#fff" strokeWidth={3} />}
                </div>
                <p className="rg-check-text">
                  I agree to the <a href="#" onClick={e => e.stopPropagation()}>Terms of Service</a> and{' '}
                  <a href="#" onClick={e => e.stopPropagation()}>Privacy Policy</a>
                </p>
              </div>

              <button className="rg-submit" type="submit" disabled={loading}>
                {loading && <span className="rg-shimmer" />}
                {loading ? 'Creating account…' : <><UserPlus size={16} /> Create Free Account</>}
              </button>
            </form>

            <Link to="/dashboard" className="rg-guest">
              <ArrowRight size={13} /> Continue as Guest
            </Link>

          </div>
        </div>

      </div>
    </>
  );
}