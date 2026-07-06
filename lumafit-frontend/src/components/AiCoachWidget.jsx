import { useState, useRef, useEffect } from 'react';

// Local AI coach image — place your image in public/images/ folder
const BOT_IMG = '/images/Chatbot Chat Message.jpg'; // Replace with your actual filename

const SUGGESTIONS = [
  'How long to see results?',
  'Best time to work out?',
  'How many rest days?',
];

export default function AiCoachWidget() {
  const [open, setOpen]         = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hey! Ask me anything about your workouts, diet, or training plan 💪' }
  ]);
  const [input, setInput]       = useState('');
  const [loading, setLoading]   = useState(false);
  const bottomRef               = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function send(text) {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput('');

    const next = [...messages, { role: 'user', content: msg }];
    setMessages(next);
    setLoading(true);

    try {
      // ✅ calls YOUR backend — not Anthropic directly
      const res  = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 300,
          system: 'You are a friendly, concise fitness coach. Give practical advice about workouts, nutrition, and training. Keep replies to 2–3 sentences max.',
                messages: next.filter(m => m.role !== 'assistant').map(m => ({
        role: m.role,
        content: m.content
        })) 
        }),
      });
      const data  = await res.json();
      //const reply = data.content?.[0]?.text ?? 'Sorry, something went wrong.';
      const reply =
  data?.content?.[0]?.text ||
  data?.error?.message ||
  'No response from AI';
      setMessages(m => [...m, { role: 'assistant', content: reply }]);
    } catch (err) {
      setMessages(m => [...m, { role: 'assistant', content: 'Could not reach the server. Please try again.' }]);
    }

    setLoading(false);
  }

  const s = {
    shell:   { position: 'fixed', bottom: 28, right: 28, zIndex: 1000, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 14 },
    panel:   { width: 320, borderRadius: 18, background: '#fff', border: '1px solid rgba(124,58,237,0.1)', boxShadow: '0 16px 52px rgba(0,0,0,0.14)', display: 'flex', flexDirection: 'column', overflow: 'hidden', maxHeight: 500 },
    head:    { padding: '12px 14px', background: 'linear-gradient(135deg,#7C3AED,#4F46E5)', display: 'flex', alignItems: 'center', gap: 10 },
    avWrap:  { width: 44, height: 44, borderRadius: '50%', background: 'rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 },
    msgs:    { flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 8, background: '#f8f6ff' },
    botMsg:  { alignSelf: 'flex-start', maxWidth: '84%', fontSize: 12, lineHeight: 1.65, padding: '8px 11px', borderRadius: '3px 10px 10px 10px', background: '#fff', border: '1px solid rgba(124,58,237,0.1)', color: '#160d30' },
    userMsg: { alignSelf: 'flex-end', maxWidth: '84%', fontSize: 12, lineHeight: 1.65, padding: '8px 11px', borderRadius: '10px 10px 3px 10px', background: 'linear-gradient(135deg,#7C3AED,#4F46E5)', color: '#fff' },
    suggRow: { padding: '7px 10px', display: 'flex', flexWrap: 'wrap', gap: 5, borderTop: '1px solid rgba(124,58,237,0.08)', background: '#fff' },
    inputRow:{ display: 'flex', gap: 6, padding: '8px 10px', borderTop: '1px solid rgba(124,58,237,0.08)' },
    fab:     { width: 60, height: 60, borderRadius: '50%', background: 'linear-gradient(135deg,#7C3AED,#4F46E5)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 24px rgba(124,58,237,0.4)', transition: 'transform .2s', position: 'relative' },
  };

  return (
    <div style={s.shell}>
      {open && (
        <div style={s.panel}>

          {/* Header */}
          <div style={s.head}>
            <div style={s.avWrap}>
              <img src={BOT_IMG} alt="AI Coach" width={34} height={34} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                onError={e => { e.target.style.display = 'none'; }} />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#fff', margin: 0 }}>AI Coach</p>
              <p style={{ fontSize: 10, color: 'rgba(255,255,255,0.72)', margin: 0 }}>
                <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: '#4ade80', marginRight: 4, verticalAlign: 'middle' }} />
                Online · fitness & nutrition
              </p>
            </div>
            <button onClick={() => setOpen(false)} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: 8, width: 28, height: 28, color: '#fff', fontSize: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
          </div>

          {/* Messages */}
          <div style={s.msgs}>
            {messages.map((m, i) => (
              <div key={i} style={m.role === 'user' ? s.userMsg : s.botMsg}>{m.content}</div>
            ))}
            {loading && (
              <div style={{ ...s.botMsg, padding: '10px 14px' }}>
                <div style={{ display: 'flex', gap: 4 }}>
                  {[0, 200, 400].map(d => (
                    <span key={d} style={{ width: 6, height: 6, borderRadius: '50%', background: '#9B5CF6', display: 'inline-block', animation: `pulse 1.2s ${d}ms infinite` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggested prompts */}
          <div style={s.suggRow}>
            {SUGGESTIONS.map(q => (
              <button key={q} onClick={() => send(q)}
                style={{ fontSize: 10, padding: '4px 9px', borderRadius: 99, border: '1px solid rgba(124,58,237,0.18)', background: '#f0eeff', color: '#5b21b6', cursor: 'pointer', fontFamily: 'inherit' }}>
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <div style={s.inputRow}>
            <input
              value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
              placeholder="Ask anything..." maxLength={400}
              style={{ flex: 1, border: '1px solid rgba(124,58,237,0.15)', borderRadius: 9, padding: '7px 10px', fontSize: 12, background: '#f8f6ff', fontFamily: 'inherit', outline: 'none', color: '#160d30' }}
            />
            <button onClick={() => send()} disabled={loading}
              style={{ width: 32, height: 32, borderRadius: 9, background: 'linear-gradient(135deg,#7C3AED,#4F46E5)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: loading ? 0.6 : 1 }}>
              <span style={{ color: '#fff', fontSize: 14 }}>→</span>
            </button>
          </div>

          <p style={{ fontSize: 9, color: '#a09ac0', textAlign: 'center', padding: '4px 10px 8px', margin: 0 }}>
            Advice is for reference only. Consult a doctor for health concerns.
          </p>
        </div>
      )}

      {/* FAB */}
      <button onClick={() => setOpen(o => !o)} style={s.fab}
        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.08)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        aria-label="Open AI Coach">
        <img src={BOT_IMG} alt="" width={38} height={38} style={{ width: '72%', height: '72%', objectFit: 'cover', display: 'block', borderRadius: '50%' }}
          onError={e => { e.target.replaceWith(Object.assign(document.createTextNode('🤖'))); }} />
        <span style={{ position: 'absolute', top: -3, right: -3, width: 18, height: 18, borderRadius: '50%', background: '#7C3AED', border: '2px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 8, color: '#fff', fontWeight: 700 }}>AI</span>
      </button>

      <style>{`@keyframes pulse{0%,80%,100%{opacity:.3;transform:scale(1)}40%{opacity:1;transform:scale(1.2)}}`}</style>
    </div>
  );
}