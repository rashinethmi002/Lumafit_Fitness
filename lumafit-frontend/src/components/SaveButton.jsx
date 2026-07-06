// components/SaveButton.jsx
// Drop this onto any card or page header. Pass the item descriptor and it handles the rest.
//
// Usage on a WorkoutPage header:
//   <SaveButton item={{ item_id: 'strength', item_type: 'category', item_name: 'Strength Training',
//                       item_meta: { color: '#ef4444', image: '/hero-strength.jpg' } }} />
//
// Usage on an Explore exercise card:
//   <SaveButton item={{ item_id: exercise.id, item_type: 'exercise', item_name: exercise.name,
//                       item_meta: { category: exercise.category, duration: exercise.duration } }}
//               size={18} />

import { useState } from 'react';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';

const css = `
  @keyframes sb-pop { 0%{transform:scale(1)} 40%{transform:scale(1.32)} 70%{transform:scale(0.92)} 100%{transform:scale(1)} }
  @keyframes sb-ripple { 0%{transform:scale(0);opacity:.6} 100%{transform:scale(2.8);opacity:0} }

  .sb-btn {
    position: relative;
    display: flex; align-items: center; justify-content: center;
    background: none; border: none; cursor: pointer; padding: 0;
    border-radius: 50%; outline: none;
    transition: background .18s;
  }
  .sb-btn:hover { background: rgba(255,255,255,0.07); }
  .sb-btn:focus-visible { box-shadow: 0 0 0 2px rgba(124,58,237,0.55); }

  .sb-icon { transition: color .18s, opacity .18s; display: flex; }
  .sb-icon.saved { color: #a78bfa; }
  .sb-icon.unsaved { color: rgba(255,255,255,0.35); }
  .sb-icon.unsaved:hover { color: rgba(255,255,255,0.7); }

  .sb-btn.popping .sb-icon { animation: sb-pop .35s cubic-bezier(.36,.07,.19,.97) both; }

  .sb-ripple {
    position: absolute; inset: 0;
    border-radius: 50%;
    background: rgba(167,139,250,0.35);
    pointer-events: none;
    animation: sb-ripple .45s ease-out forwards;
  }

  .sb-tooltip {
    position: absolute; bottom: calc(100% + 8px); left: 50%;
    transform: translateX(-50%);
    background: #1a1a2e; border: 1px solid rgba(124,58,237,0.25);
    color: rgba(255,255,255,0.75);
    font-family: 'Manrope', sans-serif; font-size: 11px; font-weight: 600;
    white-space: nowrap; padding: 5px 10px; border-radius: 7px;
    pointer-events: none; z-index: 100;
    animation: sb-fadeIn .15s ease;
  }
  @keyframes sb-fadeIn { from{opacity:0;transform:translateX(-50%) translateY(4px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }
`;

export default function SaveButton({ item, size = 20, className = '', style = {} }) {
  const { isSaved, toggle } = useWishlist();
  const { user }            = useAuth();

  const [popping,     setPopping]     = useState(false);
  const [showRipple,  setShowRipple]  = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipMsg,  setTooltipMsg]  = useState('');

  const saved = isSaved(item.item_id, item.item_type);

  const handleClick = async (e) => {
    e.stopPropagation(); // don't bubble to parent card click
    e.preventDefault();

    if (!user) {
      setTooltipMsg('Log in to save');
      setShowTooltip(true);
      setTimeout(() => setShowTooltip(false), 1800);
      return;
    }

    // Animate
    setPopping(true);
    if (!saved) setShowRipple(true);
    setTimeout(() => setPopping(false),    400);
    setTimeout(() => setShowRipple(false), 500);

    // Show quick tooltip feedback
    setTooltipMsg(saved ? 'Removed' : 'Saved!');
    setShowTooltip(true);
    setTimeout(() => setShowTooltip(false), 1200);

    await toggle(item);
  };

  const btnSize = size + 16; // padding around icon

  return (
    <>
      <style>{css}</style>
      <button
        className={`sb-btn ${popping ? 'popping' : ''} ${className}`}
        style={{ width: btnSize, height: btnSize, ...style }}
        onClick={handleClick}
        aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
        title={saved ? 'Remove from wishlist' : 'Save to wishlist'}
      >
        {showRipple && <span className="sb-ripple" />}

        <span className={`sb-icon ${saved ? 'saved' : 'unsaved'}`}>
          {saved
            ? <BookmarkCheck size={size} fill="currentColor" />
            : <Bookmark size={size} />}
        </span>

        {showTooltip && <span className="sb-tooltip">{tooltipMsg}</span>}
      </button>
    </>
  );
}