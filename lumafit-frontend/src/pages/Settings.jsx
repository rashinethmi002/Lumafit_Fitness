import { useState, useEffect } from "react";
import {
  Sun, Moon, Bell, Lock, User, Dumbbell, Shield,
  Check, Smartphone, Mail, Volume2, VolumeX,
  Ruler, Weight, Trash2, Download, LogOut,
  Camera, Edit3, Save, X, Globe
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./Settings.css";

/* ─── Toggle Switch ─── */
function Toggle({ checked, onChange }) {
  return (
    <button
      className={`sf-toggle ${checked ? "sf-toggle--on" : ""}`}
      onClick={() => onChange(!checked)}
      role="switch"
      aria-checked={checked}
    >
      <span className="sf-toggle-thumb" />
    </button>
  );
}

/* ─── Select Dropdown ─── */
function Select({ value, onChange, options }) {
  return (
    <select className="sf-select" value={value} onChange={e => onChange(e.target.value)}>
      {options.map(o => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

/* ─── Section Wrapper ─── */
function Section({ title, subtitle, icon: Icon, children }) {
  return (
    <div className="sf-section">
      <div className="sf-section-header">
        <div className="sf-section-icon"><Icon size={18} /></div>
        <div>
          <h2 className="sf-section-title">{title}</h2>
          {subtitle && <p className="sf-section-sub">{subtitle}</p>}
        </div>
      </div>
      <div className="sf-section-body">{children}</div>
    </div>
  );
}

/* ─── Row ─── */
function Row({ label, desc, children, danger }) {
  return (
    <div className={`sf-row ${danger ? "sf-row--danger" : ""}`}>
      <div className="sf-row-text">
        <p className="sf-row-label">{label}</p>
        {desc && <p className="sf-row-desc">{desc}</p>}
      </div>
      <div className="sf-row-control">{children}</div>
    </div>
  );
}

/* ─── Accent Colors ─── */
const ACCENT_COLORS = [
  { name: "Blue",   value: "#3b82f6" },
  { name: "Cyan",   value: "#06b6d4" },
  { name: "Green",  value: "#10b981" },
  { name: "Orange", value: "#f97316" },
  { name: "Rose",   value: "#f43f5e" },
  { name: "Violet", value: "#8b5cf6" },
];

/* ─── Main Settings Page ─── */
export default function SettingsPage({ darkMode, onDarkModeToggle, onLogout }) {
  const navigate = useNavigate();

  // Appearance
  const [accentColor,   setAccentColor]   = useState("#3b82f6");
  const [animations,    setAnimations]    = useState(true);

  // Notifications
  const [pushNotifs,    setPushNotifs]    = useState(true);
  const [emailNotifs,   setEmailNotifs]   = useState(true);
  const [workoutRemind, setWorkoutRemind] = useState(true);
  const [soundEffects,  setSoundEffects]  = useState(true);
  const [remindTime,    setRemindTime]    = useState("08:00");

  // Fitness
  const [units,         setUnits]         = useState("metric");
  const [restTimer,     setRestTimer]     = useState("60");
  const [fitnessGoal,   setFitnessGoal]   = useState("weight_loss");

  // Privacy
  const [publicProfile, setPublicProfile] = useState(false);
  const [analytics,     setAnalytics]     = useState(true);

  // Profile
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileName,    setProfileName]    = useState("Alex Johnson");
  const [profileEmail,   setProfileEmail]   = useState("alex@example.com");
  const [profileBio,     setProfileBio]     = useState("Fitness enthusiast. 21-day streak and counting.");

  const [saved, setSaved] = useState(false);

  // Apply accent color globally
  useEffect(() => {
    document.documentElement.style.setProperty("--accent", accentColor);
  }, [accentColor]);

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  }

  function handleLogout() {
    if (onLogout) onLogout();
    navigate("/");
  }

  return (
    <div className="sf-root">
      <div className="sf-page-header">
        <div>
          <h1 className="sf-page-title">Settings</h1>
          <p className="sf-page-sub">Manage your account and preferences</p>
        </div>
        <button className={`sf-save-btn ${saved ? "sf-save-btn--saved" : ""}`} onClick={handleSave}>
          {saved ? <><Check size={15} /> Saved!</> : <><Save size={15} /> Save Changes</>}
        </button>
      </div>

      <div className="sf-content">

        {/* ── Profile ── */}
        <Section title="Profile" subtitle="Your public identity on LumaFit" icon={User}>
          <div className="sf-profile-card">
            <div className="sf-avatar-wrap">
              <div className="sf-avatar">AJ</div>
              <button className="sf-avatar-edit" title="Change photo"><Camera size={12} /></button>
            </div>
            {editingProfile ? (
              <div className="sf-profile-form">
                <div className="sf-input-group">
                  <label>Display Name</label>
                  <input value={profileName} onChange={e => setProfileName(e.target.value)} />
                </div>
                <div className="sf-input-group">
                  <label>Email</label>
                  <input type="email" value={profileEmail} onChange={e => setProfileEmail(e.target.value)} />
                </div>
                <div className="sf-input-group">
                  <label>Bio</label>
                  <textarea rows={2} value={profileBio} onChange={e => setProfileBio(e.target.value)} />
                </div>
                <div className="sf-profile-actions">
                  <button className="sf-btn sf-btn--primary" onClick={() => setEditingProfile(false)}>
                    <Check size={13} /> Save Profile
                  </button>
                  <button className="sf-btn sf-btn--ghost" onClick={() => setEditingProfile(false)}>
                    <X size={13} /> Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="sf-profile-info">
                <p className="sf-profile-name">{profileName}</p>
                <p className="sf-profile-email">{profileEmail}</p>
                <p className="sf-profile-bio">{profileBio}</p>
                <button className="sf-btn sf-btn--outline sf-btn--sm" onClick={() => setEditingProfile(true)}>
                  <Edit3 size={12} /> Edit Profile
                </button>
              </div>
            )}
          </div>
        </Section>

        {/* ── Appearance ── */}
        <Section title="Appearance" subtitle="Customize how LumaFit looks" icon={Sun}>
          <Row label="Dark Mode" desc="Switch between light and dark interface">
            <div className="sf-theme-switch">
              <Sun size={15} className={!darkMode ? "sf-theme-icon--active" : "sf-theme-icon"} />
              <Toggle checked={!!darkMode} onChange={onDarkModeToggle} />
              <Moon size={15} className={darkMode ? "sf-theme-icon--active" : "sf-theme-icon"} />
            </div>
          </Row>

          <Row label="Accent Color" desc="Choose your interface highlight color">
            <div className="sf-color-picker">
              {ACCENT_COLORS.map(c => (
                <button
                  key={c.value}
                  className={`sf-color-swatch ${accentColor === c.value ? "sf-color-swatch--active" : ""}`}
                  style={{ background: c.value }}
                  onClick={() => setAccentColor(c.value)}
                  title={c.name}
                >
                  {accentColor === c.value && <Check size={11} color="#fff" />}
                </button>
              ))}
            </div>
          </Row>

          <Row label="Animations" desc="Enable smooth transitions and motion effects">
            <Toggle checked={animations} onChange={setAnimations} />
          </Row>
        </Section>

        {/* ── Notifications ── */}
        <Section title="Notifications" subtitle="Control when LumaFit reaches you" icon={Bell}>
          <Row label="Push Notifications" desc="Receive alerts on your device">
            <Toggle checked={pushNotifs} onChange={setPushNotifs} />
          </Row>
          <Row label="Email Notifications" desc="Get updates delivered to your inbox">
            <Toggle checked={emailNotifs} onChange={setEmailNotifs} />
          </Row>
          <Row label="Workout Reminders" desc="Daily nudge to stay on track">
            <div className="sf-row-inner">
              <Toggle checked={workoutRemind} onChange={setWorkoutRemind} />
              {workoutRemind && (
                <input
                  type="time"
                  className="sf-time-input"
                  value={remindTime}
                  onChange={e => setRemindTime(e.target.value)}
                />
              )}
            </div>
          </Row>
          <Row label="Sound Effects" desc="Audio feedback during workouts">
            <div className="sf-row-inner">
              {soundEffects
                ? <Volume2 size={15} className="sf-inline-icon" />
                : <VolumeX  size={15} className="sf-inline-icon sf-inline-icon--muted" />}
              <Toggle checked={soundEffects} onChange={setSoundEffects} />
            </div>
          </Row>
        </Section>

        {/* ── Fitness Preferences ── */}
        <Section title="Fitness Preferences" subtitle="Tailor workouts to your goals" icon={Dumbbell}>
          <Row label="Measurement Units" desc="Choose your preferred system">
            <div className="sf-unit-toggle">
              <button
                className={`sf-unit-btn ${units === "metric" ? "sf-unit-btn--active" : ""}`}
                onClick={() => setUnits("metric")}
              >
                <Ruler size={12} /> Metric
              </button>
              <button
                className={`sf-unit-btn ${units === "imperial" ? "sf-unit-btn--active" : ""}`}
                onClick={() => setUnits("imperial")}
              >
                <Weight size={12} /> Imperial
              </button>
            </div>
          </Row>

          <Row label="Fitness Goal" desc="What are you training towards?">
            <Select
              value={fitnessGoal}
              onChange={setFitnessGoal}
              options={[
                { value: "weight_loss",  label: "Weight Loss" },
                { value: "muscle_gain",  label: "Muscle Gain" },
                { value: "endurance",    label: "Endurance" },
                { value: "flexibility",  label: "Flexibility" },
                { value: "general",      label: "General Fitness" },
              ]}
            />
          </Row>

          <Row label="Rest Timer" desc="Default break between sets">
            <div className="sf-rest-timer">
              {["30","45","60","90","120"].map(t => (
                <button
                  key={t}
                  className={`sf-timer-btn ${restTimer === t ? "sf-timer-btn--active" : ""}`}
                  onClick={() => setRestTimer(t)}
                >
                  {t}s
                </button>
              ))}
            </div>
          </Row>
        </Section>

        {/* ── Privacy ── */}
        <Section title="Privacy & Security" subtitle="Control your data and access" icon={Shield}>
          <Row label="Public Profile" desc="Allow others to find and view your profile">
            <Toggle checked={publicProfile} onChange={setPublicProfile} />
          </Row>
          <Row label="Usage Analytics" desc="Help improve LumaFit with anonymous data">
            <Toggle checked={analytics} onChange={setAnalytics} />
          </Row>
          <Row label="Change Password" desc="Update your account password">
            <button className="sf-btn sf-btn--outline sf-btn--sm">
              <Lock size={12} /> Change Password
            </button>
          </Row>
        </Section>

        {/* ── Account ── */}
        <Section title="Account" subtitle="Manage your account data" icon={Globe}>
          <Row label="Export My Data" desc="Download all your fitness data as CSV">
            <button className="sf-btn sf-btn--outline sf-btn--sm">
              <Download size={12} /> Export Data
            </button>
          </Row>
          <Row label="Sign Out" desc="Log out of your LumaFit account">
            <button className="sf-btn sf-btn--ghost sf-btn--sm" onClick={handleLogout}>
              <LogOut size={12} /> Sign Out
            </button>
          </Row>
          <Row label="Delete Account" desc="Permanently remove your account and all data" danger>
            <button className="sf-btn sf-btn--danger sf-btn--sm">
              <Trash2 size={12} /> Delete Account
            </button>
          </Row>
        </Section>

      </div>
    </div>
  );
}
