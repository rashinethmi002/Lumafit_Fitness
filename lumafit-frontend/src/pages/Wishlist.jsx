// pages/Wishlist.jsx

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, Dumbbell, Zap, Leaf, Heart, Compass, Trash2, Trash, ChevronRight, SearchX } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useTheme } from '../context/ThemeContext';
import SaveButton from '../components/SaveButton';
import Sidebar from '../components/Sidebar';

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  @keyframes wl-fadeUp { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }

  /* ── SHELL: same pattern as WorkoutPage ── */
  .wl-shell {
    display: flex;
    min-height: 100vh;
    background: #08080f;
  }
  .wl-content-col {
    flex: 1;
    min-width: 0;
    overflow-y: auto;
  }
  @media (max-width: 768px) {
    .wl-content-col { padding-top: 56px; }
  }

  .wl-root {
    min-height: 100vh;
    background: #08080f;
    font-family: 'Manrope', sans-serif;
    color: #fff;
    padding: 48px 40px 80px;
  }

  .wl-header {
    max-width: 940px; margin: 0 auto 40px;
    display: flex; align-items: flex-end; justify-content: space-between;
    gap: 16px; flex-wrap: wrap;
    animation: wl-fadeUp .45s ease both;
  }
  .wl-eyebrow {
    font-size: 10px; letter-spacing: .18em; font-weight: 700;
    color: rgba(167,139,250,0.55); display: block; margin-bottom: 8px;
  }
  .wl-title {
    font-size: 32px; font-weight: 800; display: flex; align-items: center; gap: 12px;
  }
  .wl-title-icon {
    width: 40px; height: 40px; border-radius: 10px;
    background: linear-gradient(135deg, #7C3AED, #4F46E5);
    display: flex; align-items: center; justify-content: center;
    box-shadow: 0 4px 16px rgba(124,58,237,0.4); flex-shrink: 0;
  }
  .wl-count {
    font-size: 13px; font-weight: 600;
    color: rgba(255,255,255,0.32); margin-top: 6px;
  }
  .wl-clear-btn {
    display: flex; align-items: center; gap: 7px;
    background: rgba(239,68,68,0.08); border: 1px solid rgba(239,68,68,0.2);
    color: rgba(239,68,68,0.75); font-family: 'Manrope', sans-serif;
    font-size: 12px; font-weight: 700; padding: 9px 16px; border-radius: 9px;
    cursor: pointer; transition: background .2s, border-color .2s, color .2s;
  }
  .wl-clear-btn:hover { background: rgba(239,68,68,0.15); border-color: rgba(239,68,68,0.4); color: #fca5a5; }

  .wl-tabs {
    max-width: 940px; margin: 0 auto 32px;
    display: flex; gap: 8px; flex-wrap: wrap;
    animation: wl-fadeUp .45s .06s ease both;
  }
  .wl-tab {
    display: flex; align-items: center; gap: 6px;
    padding: 8px 16px; border-radius: 22px;
    border: 1px solid rgba(255,255,255,0.08);
    background: rgba(255,255,255,0.03); color: rgba(255,255,255,0.42);
    font-family: 'Manrope', sans-serif; font-size: 12px; font-weight: 700;
    cursor: pointer; transition: all .18s; letter-spacing: .04em;
  }
  .wl-tab:hover { border-color: rgba(255,255,255,0.16); color: rgba(255,255,255,0.7); }
  .wl-tab.active { background: rgba(124,58,237,0.18); border-color: rgba(124,58,237,0.45); color: #c4b5fd; }
  .wl-tab-count { background: rgba(255,255,255,0.08); border-radius: 10px; padding: 1px 6px; font-size: 10px; }
  .wl-tab.active .wl-tab-count { background: rgba(124,58,237,0.3); }

  .wl-section { max-width: 940px; margin: 0 auto 40px; animation: wl-fadeUp .45s .1s ease both; }
  .wl-section-title {
    font-size: 11px; letter-spacing: .14em; font-weight: 700;
    color: rgba(255,255,255,0.25); margin-bottom: 16px; text-transform: uppercase;
  }

  .wl-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }

  .wl-card {
    background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07);
    border-radius: 14px; overflow: hidden;
    transition: border-color .2s, transform .2s, background .2s;
    cursor: pointer; position: relative;
  }
  .wl-card:hover { border-color: rgba(124,58,237,0.3); transform: translateY(-2px); background: rgba(124,58,237,0.04); }
  .wl-card-accent { height: 4px; width: 100%; }
  .wl-card-body { padding: 16px; }
  .wl-card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
  .wl-card-icon { width: 36px; height: 36px; border-radius: 9px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .wl-card-name { font-size: 14px; font-weight: 700; color: #fff; line-height: 1.35; flex: 1; }
  .wl-card-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 8px; }
  .wl-card-pill { font-size: 10px; font-weight: 700; letter-spacing: .08em; padding: 3px 9px; border-radius: 10px; }
  .wl-card-date { font-size: 11px; color: rgba(255,255,255,0.25); margin-left: auto; }

  /* ── navigate hint ── */
  .wl-card-nav {
    display: inline-flex; align-items: center; gap: 4px;
    font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.25);
    margin-top: 10px; transition: color .18s;
  }
  .wl-card:hover .wl-card-nav { color: rgba(167,139,250,0.7); }

  .wl-empty {
    max-width: 940px; margin: 60px auto 0;
    display: flex; flex-direction: column; align-items: center;
    justify-content: center; text-align: center; gap: 16px;
    animation: wl-fadeUp .45s ease both;
  }
  .wl-empty-icon {
    width: 64px; height: 64px; border-radius: 18px;
    background: rgba(124,58,237,0.1); border: 1px solid rgba(124,58,237,0.2);
    display: flex; align-items: center; justify-content: center;
    color: rgba(167,139,250,0.5);
  }
  .wl-empty h2 { font-size: 20px; font-weight: 800; color: rgba(255,255,255,0.65); }
  .wl-empty p  { font-size: 14px; color: rgba(255,255,255,0.3); max-width: 300px; line-height: 1.6; }
  .wl-explore-btn {
    display: flex; align-items: center; gap: 7px;
    background: linear-gradient(135deg, #7C3AED, #4F46E5);
    color: #fff; border: none; border-radius: 10px; padding: 11px 22px;
    font-family: 'Manrope', sans-serif; font-size: 14px; font-weight: 700;
    cursor: pointer; box-shadow: 0 4px 16px rgba(124,58,237,0.4);
    transition: transform .2s, box-shadow .2s;
  }
  .wl-explore-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(124,58,237,0.55); }

  .wl-overlay {
    position: fixed; inset: 0; background: rgba(0,0,0,0.7);
    display: flex; align-items: center; justify-content: center;
    z-index: 1000; backdrop-filter: blur(4px);
  }
  .wl-modal {
    background: #111128; border: 1px solid rgba(255,255,255,0.1);
    border-radius: 16px; padding: 28px; max-width: 340px; width: 90%;
    animation: wl-fadeUp .25s ease;
  }
  .wl-modal h3  { font-size: 17px; font-weight: 800; margin-bottom: 8px; }
  .wl-modal p   { font-size: 13px; color: rgba(255,255,255,0.45); margin-bottom: 22px; }
  .wl-modal-btns { display: flex; gap: 10px; }
  .wl-modal-cancel {
    flex: 1; padding: 10px; border-radius: 9px;
    background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1);
    color: rgba(255,255,255,0.6); font-family: 'Manrope', sans-serif;
    font-size: 13px; font-weight: 700; cursor: pointer; transition: background .18s;
  }
  .wl-modal-cancel:hover { background: rgba(255,255,255,0.1); }
  .wl-modal-confirm {
    flex: 1; padding: 10px; border-radius: 9px;
    background: rgba(239,68,68,0.15); border: 1px solid rgba(239,68,68,0.3);
    color: #fca5a5; font-family: 'Manrope', sans-serif;
    font-size: 13px; font-weight: 700; cursor: pointer; transition: all .18s;
  }
  .wl-modal-confirm:hover { background: rgba(239,68,68,0.25); border-color: rgba(239,68,68,0.5); }

  @media (max-width: 640px) {
    .wl-root { padding: 32px 16px 60px; }
    .wl-title { font-size: 24px; }
    .wl-grid { grid-template-columns: 1fr; }
  }
`;

const CATEGORY_CONFIG = {
  strength: { color: '#ef4444', Icon: Dumbbell },
  hiit:     { color: '#f97316', Icon: Zap      },
  yoga:     { color: '#22c55e', Icon: Leaf      },
  cardio:   { color: '#3b82f6', Icon: Heart     },
};
const DEFAULT_COLOR = '#7C3AED';

function getCategoryConfig(item) {
  const key = (item.item_meta?.category || item.item_id || '').toLowerCase();
  return CATEGORY_CONFIG[key] ?? { color: DEFAULT_COLOR, Icon: Compass };
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// Maps an exercise item to its workout category page
function getExerciseRoute(item) {
  const cat = (item.item_meta?.category || '').toLowerCase();
  if (['strength','hiit','yoga','cardio'].includes(cat)) return `/${cat}`;
  return '/explore';
}

export default function Wishlist() {
  const navigate = useNavigate();
  useTheme(); // same as WorkoutPage

  const { items, loading, clearAll } = useWishlist();
  const [filter,      setFilter]      = useState('all');
  const [showConfirm, setShowConfirm] = useState(false);

  const exercises  = items.filter(i => i.item_type === 'exercise');
  const categories = items.filter(i => i.item_type === 'category');
  const routines   = items.filter(i => i.item_type === 'routine');

  const filtered = filter === 'all'      ? items
                 : filter === 'exercise' ? exercises
                 : filter === 'category' ? categories
                 :                         routines;

  const TABS = [
    { key: 'all',      label: 'All',      count: items.length      },
    { key: 'exercise', label: 'Exercises', count: exercises.length  },
    { key: 'category', label: 'Workouts',  count: categories.length },
    { key: 'routine',  label: 'Routines',  count: routines.length   },
  ];

  // ── Navigate to the right page on card click ──────────────────────────────
  const handleCardClick = (item) => {
    if (item.item_type === 'category') {
      // e.g. item_id = 'strength' → /strength
      navigate(`/${item.item_id.toLowerCase()}`);
    } else if (item.item_type === 'exercise') {
      // go to the category page that contains this exercise
      navigate(getExerciseRoute(item));
    }
  };

  const handleClearAll = async () => {
    setShowConfirm(false);
    await clearAll();
  };

  return (
    <>
      <style>{css}</style>

      {/* ── SHELL: same sidebar pattern as WorkoutPage ── */}
      <div className="wl-shell">
        <Sidebar />

        <div className="wl-content-col">
          <div className="wl-root">

            {/* ── HEADER ── */}
            <div className="wl-header">
              <div>
                <span className="wl-eyebrow">YOUR COLLECTION</span>
                <h1 className="wl-title">
                  <div className="wl-title-icon">
                    <Bookmark size={20} color="#fff" fill="#fff" />
                  </div>
                  Wishlist
                </h1>
                <p className="wl-count">
                  {loading ? 'Loading…' : `${items.length} saved item${items.length !== 1 ? 's' : ''}`}
                </p>
              </div>
              {items.length > 0 && (
                <button className="wl-clear-btn" onClick={() => setShowConfirm(true)}>
                  <Trash size={13} /> Clear all
                </button>
              )}
            </div>

            {/* ── FILTER TABS ── */}
            <div className="wl-tabs">
              {TABS.map(tab => (
                <button
                  key={tab.key}
                  className={`wl-tab ${filter === tab.key ? 'active' : ''}`}
                  onClick={() => setFilter(tab.key)}
                >
                  {tab.label}
                  <span className="wl-tab-count">{tab.count}</span>
                </button>
              ))}
            </div>

            {/* ── EMPTY STATE ── */}
            {!loading && filtered.length === 0 && (
              <div className="wl-empty">
                <div className="wl-empty-icon"><SearchX size={28} /></div>
                <h2>{items.length === 0 ? 'Nothing saved yet' : 'No items in this category'}</h2>
                <p>
                  {items.length === 0
                    ? 'Hit the bookmark icon on any exercise or workout to save it here.'
                    : 'Try switching to a different filter above.'}
                </p>
                {items.length === 0 && (
                  <button className="wl-explore-btn" onClick={() => navigate('/explore')}>
                    <Compass size={15} /> Browse Exercises <ChevronRight size={14} />
                  </button>
                )}
              </div>
            )}

            {/* ── CARDS ── */}
            {!loading && filtered.length > 0 && (
              <div className="wl-section">
                <p className="wl-section-title">
                  {filter === 'all'      ? 'All saved items'   :
                   filter === 'exercise' ? 'Saved exercises'   :
                   filter === 'category' ? 'Saved workouts'    : 'Saved routines'}
                </p>

                <div className="wl-grid">
                  {filtered.map(item => {
                    const { color, Icon } = getCategoryConfig(item);
                    const accentColor     = item.item_meta?.color ?? color;
                    const navLabel        = item.item_type === 'category'
                      ? `Go to ${item.item_name}`
                      : `Go to ${(item.item_meta?.category || 'workout')} page`;

                    return (
                      <div
                        key={item._id}
                        className="wl-card"
                        onClick={() => handleCardClick(item)}
                      >
                        <div className="wl-card-accent" style={{ background: accentColor }} />

                        <div className="wl-card-body">
                          <div className="wl-card-top">
                            <div className="wl-card-icon" style={{ background: `${accentColor}22` }}>
                              <Icon size={16} color={accentColor} />
                            </div>
                            {/* SaveButton — unsaves the item */}
                            <div onClick={e => e.stopPropagation()}>
                              <SaveButton
                                item={{
                                  item_id:   item.item_id,
                                  item_type: item.item_type,
                                  item_name: item.item_name,
                                  item_meta: item.item_meta,
                                }}
                                size={16}
                              />
                            </div>
                          </div>

                          <div className="wl-card-name">{item.item_name}</div>

                          <div className="wl-card-meta">
                            <span className="wl-card-pill" style={{ background:`${accentColor}18`, color: accentColor }}>
                              {item.item_type.toUpperCase()}
                            </span>
                            {item.item_meta?.duration && (
                              <span className="wl-card-pill" style={{ background:'rgba(255,255,255,0.06)', color:'rgba(255,255,255,0.4)' }}>
                                {item.item_meta.duration}s
                              </span>
                            )}
                            <span className="wl-card-date">{formatDate(item.createdAt)}</span>
                          </div>

                          {/* Navigate hint */}
                          <div className="wl-card-nav">
                            {navLabel} <ChevronRight size={11} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ── CLEAR ALL CONFIRM ── */}
            {showConfirm && (
              <div className="wl-overlay" onClick={() => setShowConfirm(false)}>
                <div className="wl-modal" onClick={e => e.stopPropagation()}>
                  <h3>Clear your wishlist?</h3>
                  <p>This will remove all {items.length} saved item{items.length !== 1 ? 's' : ''}. This can't be undone.</p>
                  <div className="wl-modal-btns">
                    <button className="wl-modal-cancel" onClick={() => setShowConfirm(false)}>Cancel</button>
                    <button className="wl-modal-confirm" onClick={handleClearAll}>
                      <Trash2 size={13} style={{ marginRight:5 }} /> Clear all
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>{/* wl-root */}
        </div>{/* wl-content-col */}
      </div>{/* wl-shell */}
    </>
  );
}