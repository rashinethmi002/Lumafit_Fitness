import { useEffect, useRef } from "react";
import { ChevronRight, Zap, Heart, Shield, TrendingUp, Users, Star, Award, Target } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import "./About.css";




/* ─── Data ─── */
const STATS = [
  { value: "50K+",  label: "Active Members" },
  { value: "680+",  label: "Workout Programs" },
  { value: "98%",   label: "Satisfaction Rate" },
  { value: "21M+",  label: "Sessions Logged" },
];

const VALUES = [
  {
    icon: Zap,
    title: "Built for results",
    desc: "Every feature exists for one reason — to help you move better, recover smarter, and hit goals faster.",
  },
  {
    icon: Heart,
    title: "Fitness is personal",
    desc: "No cookie-cutter plans. LumaFit adapts to your schedule, your body, and your pace.",
  },
  {
    icon: Shield,
    title: "Science-backed",
    desc: "Every program is grounded in exercise physiology and reviewed by certified trainers.",
  },
  {
    icon: TrendingUp,
    title: "Progress over perfection",
    desc: "We celebrate small wins because consistency — not intensity — is what transforms bodies.",
  },
];


const TEAM = [
  { initials: "RK", name: "Ravi Kumar",    role: "Founder & CEO",         color: "#3b82f6" },
  { initials: "SL", name: "Sara Lim",      role: "Head of Product",       color: "#06b6d4" },
  { initials: "JO", name: "James Okafor",  role: "Lead Engineer",         color: "#8b5cf6" },
  { initials: "PM", name: "Priya Menon",   role: "Head of Fitness",       color: "#10b981" },
  { initials: "AK", name: "Anya Kapoor",   role: "Design Lead",           color: "#f97316" },
  { initials: "TR", name: "Tom Rivera",    role: "Community Manager",     color: "#f43f5e" },
];

const MILESTONES = [
  { year: "2021", text: "LumaFit founded in a small apartment with 3 people and a big idea." },
  { year: "2022", text: "Launched beta. 1,000 members joined in the first month." },
  { year: "2023", text: "Crossed 10,000 active users. Introduced AI-powered workout plans." },
  { year: "2024", text: "Partnership with 50+ certified trainers across 12 countries." },
  { year: "2025", text: "50,000 members. 21 million sessions logged. Just getting started." },
];

/* ─── Intersection Observer Hook ─── */
function useReveal() {
  const ref = useRef(null);
  useEffect(() => {

    

    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { el.classList.add("ab-revealed"); obs.disconnect(); } },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return ref;
}

/* ─── Reveal Wrapper ─── */
function Reveal({ children, delay = 0, className = "" }) {
  const ref = useReveal();
  return (
    <div ref={ref} className={`ab-reveal ${className}`} style={{ "--delay": `${delay}ms` }}>
      {children}
    </div>
  );
}

/* ─── Main About Page ─── */
export default function AboutPage() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const element = document.querySelector(location.hash);

      if (element) {
        setTimeout(() => {
          element.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }, 100);
      }
    }
  }, [location]);
  return (
    <div className="ab-root">

      {/* ── Decorative background orbs ── */}
      <div className="ab-orb ab-orb--1" />
      <div className="ab-orb ab-orb--2" />
      <div className="ab-orb ab-orb--3" />

      {/* ════ HERO ════ */}
      <section className="ab-hero">
        <Reveal>
          <div className="ab-hero-eyebrow">
            <Star size={13} /> Our Story
          </div>
        </Reveal>
        <Reveal delay={100}>
          <h1 className="ab-hero-heading">
            We believe fitness<br />
            should feel <span className="ab-accent">human.</span>
          </h1>
        </Reveal>
        <Reveal delay={200}>
          <p className="ab-hero-sub">
            LumaFit was built by athletes, engineers, and dreamers who were tired of
            one-size-fits-all fitness apps. So we built something better — a platform
            that actually listens, adapts, and grows with you.
          </p>
        </Reveal>
        <Reveal delay={300}>
          <button className="ab-btn ab-btn--primary" onClick={() => navigate("/register")}>
            Join LumaFit <ChevronRight size={17} />
          </button>
        </Reveal>

        {/* Stats ribbon */}
        <Reveal delay={400} className="ab-stats-wrap">
          <div className="ab-stats">
            {STATS.map((s, i) => (
              <div className="ab-stat" key={i}>
                <span className="ab-stat-value">{s.value}</span>
                <span className="ab-stat-label">{s.label}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ════ MISSION ════ */}
      <section className="ab-section">
        <div className="ab-mission-grid">
          <Reveal className="ab-mission-left">
            <span className="ab-eyebrow">Our Mission</span>
            <h2 className="ab-section-heading">
              Make every rep <span className="ab-accent">count.</span>
            </h2>
            <p className="ab-body-text">
              Too many people start their fitness journey only to quit within weeks — not
              because they lack willpower, but because generic apps never made them feel seen.
            </p>
            <p className="ab-body-text">
              LumaFit changes that. We combine smart tracking, personalized programming, and
              a community that actually shows up — so you stay motivated long after the
              honeymoon phase ends.
            </p>
            <div className="ab-mission-badges">
              <span className="ab-badge"><Award size={13} /> Certified Programs</span>
              <span className="ab-badge"><Users size={13} /> Expert Trainers</span>
              <span className="ab-badge"><Target size={13} /> Goal-Driven</span>
            </div>
          </Reveal>

          <Reveal delay={150} className="ab-mission-right">
            <div className="ab-mission-card">
              <div className="ab-mission-card-icon"><Heart size={28} color="#3b82f6" /></div>
              <p className="ab-mission-card-quote">
                "The best workout app I've ever used. It actually feels like it was made for me."
              </p>
              <div className="ab-mission-card-author">
                <div className="ab-mini-avatar" style={{ background: "#3b82f6" }}>PM</div>
                <div>
                  <p className="ab-mini-name">Priya Menon</p>
                  <p className="ab-mini-role">Marathon Runner · Member since 2022</p>
                </div>
              </div>
              <div className="ab-mission-card-stat">
                <span className="ab-big-num">21</span>
                <span className="ab-big-label">day streak and counting</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ════ VALUES ════ */}
      <section className="ab-section ab-section--alt">
        <Reveal>
          <span className="ab-eyebrow">What we stand for</span>
          <h2 className="ab-section-heading">Our values</h2>
        </Reveal>
        <div className="ab-values-grid">
          {VALUES.map(({ icon: Icon, title, desc }, i) => (
            <Reveal key={i} delay={i * 80}>
              <div className="ab-value-card">
                <div className="ab-value-icon"><Icon size={22} /></div>
                <h3 className="ab-value-title">{title}</h3>
                <p className="ab-value-desc">{desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ════ TIMELINE ════ */}
      <section className="ab-section">
        <Reveal>
          <span className="ab-eyebrow">How we got here</span>
          <h2 className="ab-section-heading">Our journey</h2>
        </Reveal>
        <div className="ab-timeline">
          {MILESTONES.map((m, i) => (
            <Reveal key={i} delay={i * 100}>
              <div className="ab-timeline-item">
                <div className="ab-timeline-year">{m.year}</div>
                <div className="ab-timeline-dot" />
                <div className="ab-timeline-text">{m.text}</div>
              </div>
            </Reveal>
          ))}
          <div className="ab-timeline-line" />
        </div>
      </section>

      {/* ════ TEAM ════ */}
      <section className="ab-section ab-section--alt" id="team">
        <Reveal>
          <span className="ab-eyebrow">The people behind it</span>
          <h2 className="ab-section-heading">Meet the team</h2>
        </Reveal>
        <div className="ab-team-grid">
          {TEAM.map((t, i) => (
            <Reveal key={i} delay={i * 70}>
              <div className="ab-team-card">
                <div className="ab-team-avatar" style={{ background: t.color + "22", color: t.color }}>
                  {t.initials}
                </div>
                <p className="ab-team-name">{t.name}</p>
                <p className="ab-team-role">{t.role}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ════ CTA ════ */}
      <section className="ab-section ab-cta-section">
        <Reveal>
          <div className="ab-cta-box">
            <div className="ab-cta-glow" />
            <h2 className="ab-cta-heading">Ready to start your journey?</h2>
            <p className="ab-cta-sub">Join 50,000 members already training smarter.</p>
            <div className="ab-cta-actions">
              <button className="ab-btn ab-btn--primary" onClick={() => navigate("/register")}>
                Get Started Free <ChevronRight size={17} />
              </button>
              <button className="ab-btn ab-btn--ghost" onClick={() => navigate("/")}>
                Back to Home
              </button>
            </div>
          </div>
        </Reveal>
      </section>
          {/* ── Footer ── */}
            <footer className="lf-footer">
              <div className="lf-footer-top">
                <div className="lf-footer-brand">
                  <div className="lf-logo" style={{ marginBottom: 16 }}>
                    <span className="lf-logo-mark">L</span>
                    <span className="lf-logo-text">Luma<em>Fit</em></span>
                  </div>
                  <p className="lf-footer-brand-desc">Built for movers, dreamers, and everyone in between. LumaFit makes fitness personal.</p>
                </div>
                <div className="lf-footer-links">
                  {[
                    { title: "Platform", links: ["Programs", "Trainers", "Analytics", "Community"] },
                    { title: "Company",  links: ["About", "Blog", "Careers", "Press"] },
                    { title: "Support",  links: ["Help Center", "Contact", "Privacy", "Terms"] },
                  ].map(col => (
                    <div className="lf-footer-col" key={col.title}>
                      <h4>{col.title}</h4>
                      {col.links.map(l => <a href="#" key={l}>{l}</a>)}
                    </div>
                  ))}
                </div>
              </div>
              <div className="lf-footer-bottom">
                <p>© 2025 LumaFit. All rights reserved.</p>
                <p>Move with purpose. Train with science.</p>
              </div>
            </footer>
    </div>
  );
}
