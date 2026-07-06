import { useState, useEffect } from "react";
import {
  Zap, TrendingUp, Heart, BarChart2,
  Dumbbell, Wind, Activity, Flame,
  ChevronRight, Play, Star, Trophy, Menu, X,
} from "lucide-react";
import "./HomePage.css";
import { useNavigate } from "react-router-dom";

/* ─── Data ─── */
const FEATURES = [
  { icon: Zap,        title: "Personalized Workouts", desc: "AI-tailored plans built around your goals, fitness level, and schedule — no two plans alike." },
  { icon: TrendingUp, title: "Progress Tracking",     desc: "Visualize every rep, mile, and milestone with beautiful real-time dashboards." },
  { icon: Heart,      title: "Workout Wishlist",      desc: "Save and queue your favorite routines so motivation is always one tap away." },
  { icon: BarChart2,  title: "Fitness Analytics",     desc: "Deep-dive data on calories, recovery, strength trends, and peak performance windows." },
];

const CATEGORIES = [
  { label: "Strength Training", Icon: Dumbbell,  sessions: "240 sessions", color: "#0d2137" },
  { label: "Yoga",              Icon: Wind,       sessions: "180 sessions", color: "#0d1f37" },
  { label: "Cardio",            Icon: Activity,   sessions: "310 sessions", color: "#10243b" },
  { label: "HIIT",              Icon: Flame,      sessions: "150 sessions", color: "#0e1c35" },
];

const TESTIMONIALS = [
  { name: "Priya Menon",  role: "Marathon Runner",   avatar: "PM", quote: "LumaFit completely changed how I train. The analytics alone are worth it — I PR'd my marathon by 12 minutes.", rating: 5 },
  { name: "James Okafor", role: "Busy Professional", avatar: "JO", quote: "I have 30 minutes a day and LumaFit makes every second count. The personalized plans are genuinely smart.", rating: 5 },
  { name: "Sara Lim",     role: "Yoga Enthusiast",   avatar: "SL", quote: "The wishlist feature is a game-changer. I curate my perfect week and the app just handles the rest.", rating: 5 },
];

const NAV_LINKS = [
  { label: "Home",     href: "#" },
  { label: "Features", href: "#features" },
  { label: "Programs", href: "#categories" },
  { label: "About",    href: "/about" },
];

/* ─── Logo component — always CSS, no image dependency ─── */
function LumaLogo({ size = "md" }) {
  return (
    <span className={`lf-logo lf-logo--${size}`}>
      <span className="lf-logo-text">Luma<em>Fit</em></span>
    </span>
  );
}

/* ─── Main ─── */
export default function HomePage() {
  const navigate = useNavigate();
  const [scrolled,   setScrolled]   = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  /* Navbar scroll detection */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Scroll-reveal for sections */
  useEffect(() => {
    const els = document.querySelectorAll(".lf-animate");
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("lf-visible"); }),
      { threshold: 0.1 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="lf-site">

      {/* ═══ NAVBAR ═══ */}
      <nav className={`lf-navbar ${scrolled ? "lf-navbar--scrolled" : ""}`} role="navigation">
        <div className="lf-navbar-inner">

          {/* Logo — always CSS, never depends on file path */}
          <a href="/" className="lf-navbar-brand">
            <LumaLogo size="nav" />
          </a>

          {/* Desktop links */}
          <ul className="lf-navbar-links">
            {NAV_LINKS.map(({ label, href }) => (
              <li key={label}>
                <a
                  href={href}
                  className="lf-navbar-link"
                  onClick={(e) => {
                    if (href.startsWith("/") && !href.includes("#")) {
                      e.preventDefault(); navigate(href);
                    }
                  }}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>

          {/* Desktop actions */}
          <div className="lf-navbar-actions">
            <button className="lf-btn lf-btn--nav-ghost" onClick={() => navigate("/login")}>Login</button>
            <button className="lf-btn lf-btn--primary" onClick={() => navigate("/register")}>
              Get Started <ChevronRight size={15} />
            </button>
          </div>

          {/* Hamburger */}
          <button
            className="lf-hamburger"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {/* Mobile drawer */}
        <div className={`lf-mobile-nav ${mobileOpen ? "lf-mobile-nav--open" : ""}`}>
          {NAV_LINKS.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              className="lf-mobile-nav-link"
              onClick={(e) => {
                setMobileOpen(false);
                if (href.startsWith("/") && !href.includes("#")) { e.preventDefault(); navigate(href); }
              }}
            >
              {label}
            </a>
          ))}
          <div className="lf-mobile-nav-actions">
            <button className="lf-btn lf-btn--nav-ghost lf-btn--full" onClick={() => { setMobileOpen(false); navigate("/login"); }}>Login</button>
            <button className="lf-btn lf-btn--primary lf-btn--full"   onClick={() => { setMobileOpen(false); navigate("/register"); }}>Get Started</button>
          </div>
        </div>
      </nav>

      {/* ═══ MAIN ═══ */}
      <main className="lf-main">

        {/* ── Hero ── */}
        <section className="lf-hero">

          {/* Right panel: image — comes first in DOM so CSS overlay works on mobile */}
          <div className="lf-hero-visual" aria-hidden="true">
            <img
              src="https://images.unsplash.com/photo-1649888381057-d5d03c105f82?w=900&auto=format&fit=crop&q=80&ixlib=rb-4.1.0"
              alt="Woman working out with dumbbells"
              className="lf-hero-img"
              loading="eager"
            />
            {/* Gradient: left edge blends into dark content panel (desktop) + full dark overlay (mobile) */}
            <div className="lf-hero-visual-overlay" />
            <div className="lf-hero-visual-vignette" />
          </div>

          {/* Left panel: text content */}
          <div className="lf-hero-content">
            <div className="lf-hero-badge lf-hero-anim lf-hero-anim--1">
              <Trophy size={13} /> #1 Fitness Platform 2026
            </div>
            <h1 className="lf-hero-heading lf-hero-anim lf-hero-anim--2">
              Transform<br />
              Your Body,<br />
              <span className="lf-accent">Transform</span><br />
              Your Life.
            </h1>
            <p className="lf-hero-sub lf-hero-anim lf-hero-anim--3">
              Science-backed programs. Real coaches. Results that stick.
              Start your journey today and never look back.
            </p>
            <div className="lf-hero-actions lf-hero-anim lf-hero-anim--4">
              <button className="lf-btn lf-btn--inverse lf-btn--lg" onClick={() => navigate("/register")}>
                Get Started <ChevronRight size={18} />
              </button>
              <button className="lf-btn lf-btn--text-hero">
                <Play size={15} /> Watch trailer
              </button>
            </div>
            <div className="lf-hero-stats lf-hero-anim lf-hero-anim--5">
              <div className="lf-stat lf-stat--light">
                <strong>50K+</strong><span>Active users</span>
              </div>
              <div className="lf-stat-divider lf-stat-divider--light" />
              <div className="lf-stat lf-stat--light">
                <strong>680+</strong><span>Workouts</span>
              </div>
              <div className="lf-stat-divider lf-stat-divider--light" />
              <div className="lf-stat lf-stat--light">
                <strong>98%</strong><span>Satisfaction</span>
              </div>
            </div>
          </div>

        </section>

        {/* ── Features ── */}
        <section className="lf-section lf-features-section" id="features">
          <div className="lf-section-header lf-animate">
            <span className="lf-section-eyebrow">Why LumaFit</span>
            <h2 className="lf-section-title">Everything you need to <span className="lf-accent">level up</span></h2>
          </div>
          <div className="lf-features-grid">
            {FEATURES.map(({ icon: Icon, title, desc }, i) => (
              <div className="lf-feature-card lf-animate" key={i} style={{ transitionDelay: `${i * 0.1}s` }}>
                <div className="lf-feature-icon"><Icon size={28} /></div>
                <h3 className="lf-feature-title">{title}</h3>
                <p className="lf-feature-desc">{desc}</p>
                <div className="lf-feature-arrow"><ChevronRight size={18} /></div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Categories ── */}
        <section className="lf-section lf-categories-section" id="categories">
          <div className="lf-section-header lf-animate">
            <span className="lf-section-eyebrow">Train Your Way</span>
            <h2 className="lf-section-title">Explore <span className="lf-accent">categories</span></h2>
          </div>
          <div className="lf-categories-grid">
            {CATEGORIES.map(({ label, Icon, sessions, color }, i) => (
              <div className="lf-cat-card lf-animate" key={i} style={{ "--cat-color": color, transitionDelay: `${i * 0.1}s` }}>
                <div className="lf-cat-bg" />
                <div className="lf-cat-icon-wrap"><Icon size={36} color="#fff" /></div>
                <h3 className="lf-cat-title">{label}</h3>
                <p className="lf-cat-sessions">{sessions}</p>
                <button className="lf-cat-cta">Explore <ChevronRight size={14} /></button>
              </div>
            ))}
          </div>
        </section>

        {/* ── Testimonials ── */}
        <section className="lf-section lf-testimonials-section">
          <div className="lf-section-header lf-animate">
            <span className="lf-section-eyebrow">Real Results</span>
            <h2 className="lf-section-title">Stories that <span className="lf-accent">inspire</span></h2>
          </div>
          <div className="lf-testimonials-grid">
            {TESTIMONIALS.map((t, i) => (
              <div className="lf-testimonial-card lf-animate" key={i} style={{ transitionDelay: `${i * 0.12}s` }}>
                <div className="lf-testimonial-stars">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} size={14} fill="#3b82f6" color="#3b82f6" />
                  ))}
                </div>
                <p className="lf-testimonial-quote">"{t.quote}"</p>
                <div className="lf-testimonial-author">
                  <div className="lf-testimonial-avatar">{t.avatar}</div>
                  <div>
                    <p className="lf-testimonial-name">{t.name}</p>
                    <p className="lf-testimonial-role">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── CTA Banner ── */}
        <section className="lf-cta-banner">
          <div className="lf-cta-banner-inner lf-animate">
            <h2 className="lf-cta-heading">Ready to begin?<br />Your first week is free.</h2>
            <button className="lf-btn lf-btn--inverse lf-btn--lg" onClick={() => navigate("/register")}>
              Start Free Trial <ChevronRight size={18} />
            </button>
          </div>
        </section>

        {/* ── Footer ── */}
        <footer className="lf-footer">
          <div className="lf-footer-top">
            <div className="lf-footer-brand">
              <div className="lf-footer-logo-wrap">
                <LumaLogo size="footer" />
              </div>
              <p className="lf-footer-brand-desc">
                Built for movers, dreamers, and everyone in between. LumaFit makes fitness personal.
              </p>
            </div>
            <div className="lf-footer-links">
              {[
                { title: "Platform", links: ["Programs", "Analytics", "Community"] },
                { title: "Company",  links: ["About", "Blog", "Careers", "Press"] },
                { title: "Support",  links: ["Help Center", "Contact", "Privacy", "Terms"] },
              ].map((col) => (
                <div className="lf-footer-col" key={col.title}>
                  <h4>{col.title}</h4>
                  {col.links.map((l) => <a href="#" key={l}>{l}</a>)}
                </div>
              ))}
            </div>
          </div>
          <div className="lf-footer-bottom">
            <p>© 2025 LumaFit. All rights reserved.</p>
            <p>Move with purpose. Train with science.</p>
          </div>
        </footer>
      </main>
    </div>
  );
}