import { useState, useEffect, useRef } from 'react';
import {
  Scale, Send, Download, ShieldAlert, CheckCircle,
  AlertTriangle, ChevronRight, Clock, FileText, XCircle,
  Loader2, ListChecks, Gavel
} from 'lucide-react';

const API = '';  // relative — proxied to backend

// ─── Markdown-lite renderer (bold only) ──────────────────────────────────────
function BotText({ text }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <span>
      {parts.map((p, i) =>
        p.startsWith('**') && p.endsWith('**')
          ? <strong key={i}>{p.slice(2, -2)}</strong>
          : <span key={i}>{p}</span>
      )}
    </span>
  );
}

// ─── Strength circle ─────────────────────────────────────────────────────────
function StrengthCircle({ score }) {
  const color =
    score >= 61 ? 'var(--success-color)' :
    score >= 31 ? 'var(--warning-color)' :
    'var(--danger-color)';
  return (
    <div style={{ position: 'relative', width: 96, height: 96, flexShrink: 0 }}>
      <svg viewBox="0 0 36 36" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
        <circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--border-color)" strokeWidth="2.5" />
        <circle
          cx="18" cy="18" r="15.9" fill="none"
          stroke={color} strokeWidth="2.5"
          strokeDasharray={`${score} 100`}
          strokeLinecap="round"
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        fontWeight: 700, fontSize: '1.1rem', color,
      }}>
        {score}
        <span style={{ fontSize: '0.6rem', fontWeight: 500, color: 'var(--text-secondary)' }}>/100</span>
      </div>
    </div>
  );
}

// ─── Case Strength card ───────────────────────────────────────────────────────
function CaseStrengthCard({ strength }) {
  const { score, bucket_label, supporting_points = [], weak_points = [] } = strength;
  const bucketColor =
    score >= 61 ? 'var(--success-color)' :
    score >= 31 ? 'var(--warning-color)' :
    'var(--danger-color)';

  return (
    <div className="card" style={{ marginBottom: '1.5rem', borderTop: `4px solid ${bucketColor}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <StrengthCircle score={score} />
        <div>
          <h2 className="heading-md" style={{ marginBottom: '0.25rem' }}>Case Strength</h2>
          <span style={{
            background: bucketColor + '22', color: bucketColor,
            border: `1px solid ${bucketColor}44`,
            padding: '0.2rem 0.75rem', borderRadius: 20,
            fontSize: '0.875rem', fontWeight: 600,
          }}>
            {bucket_label}
          </span>
        </div>
      </div>

      {supporting_points.length > 0 && (
        <div style={{ marginBottom: '1rem' }}>
          <p className="text-sm" style={{ fontWeight: 600, marginBottom: '0.5rem', color: 'var(--success-color)' }}>
            Points in your favour
          </p>
          {supporting_points.map((pt, i) => (
            <div key={i} style={{ display: 'flex', gap: '0.6rem', marginBottom: '0.4rem', alignItems: 'flex-start' }}>
              <CheckCircle size={16} color="var(--success-color)" style={{ flexShrink: 0, marginTop: 2 }} />
              <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{pt}</span>
            </div>
          ))}
        </div>
      )}

      {weak_points.length > 0 && (
        <div>
          <p className="text-sm" style={{ fontWeight: 600, marginBottom: '0.5rem', color: 'var(--warning-color)' }}>
            Points that weaken your case
          </p>
          {weak_points.map((pt, i) => (
            <div key={i} style={{ display: 'flex', gap: '0.6rem', marginBottom: '0.4rem', alignItems: 'flex-start' }}>
              <AlertTriangle size={16} color="var(--warning-color)" style={{ flexShrink: 0, marginTop: 2 }} />
              <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{pt}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Legal Backing card ───────────────────────────────────────────────────────
function LegalBackingCard({ regulations }) {
  if (!regulations || regulations.length === 0) return null;
  return (
    <div className="card" style={{ marginBottom: '1.5rem', borderTop: '4px solid var(--primary-color)' }}>
      <h2 className="heading-md" style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <ShieldAlert size={20} color="var(--primary-color)" />
        IRDAI Regulations That Protect You
      </h2>
      {regulations.map((reg, i) => (
        <div key={i} style={{
          borderLeft: '3px solid var(--primary-color)',
          paddingLeft: '1rem', marginBottom: '1.25rem',
        }}>
          <p style={{ fontWeight: 600, marginBottom: '0.25rem', fontSize: '0.9rem' }}>
            {reg.regulation_name}
          </p>
          <p className="text-sm" style={{ color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
            {reg.layman_explanation}
          </p>
          <p className="text-sm" style={{ color: 'var(--primary-color)', fontWeight: 500 }}>
            → {reg.how_it_helps}
          </p>
        </div>
      ))}
    </div>
  );
}

// ─── Action Plan card ─────────────────────────────────────────────────────────
function ActionPlanCard({ plan }) {
  if (!plan) return null;
  const {
    best_first_action,
    escalation_path = [],
    deadline_to_act,
    success_probability,
    evidence_checklist = [],
    what_not_to_say = [],
    expected_timeline,
  } = plan;

  return (
    <div className="card" style={{ marginBottom: '1.5rem', borderTop: '4px solid var(--warning-color)' }}>
      <h2 className="heading-md" style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Gavel size={20} color="var(--warning-color)" />
        Your Action Plan
      </h2>

      {best_first_action && (
        <div style={{
          background: 'var(--primary-color)15', border: '1px solid var(--primary-color)33',
          borderRadius: 8, padding: '1rem', marginBottom: '1.5rem',
        }}>
          <p style={{ fontWeight: 700, marginBottom: '0.35rem', fontSize: '0.85rem', color: 'var(--primary-color)' }}>
            DO THIS FIRST
          </p>
          <p className="text-sm">{best_first_action}</p>
        </div>
      )}

      {escalation_path.length > 0 && (
        <div style={{ marginBottom: '1.5rem' }}>
          <p style={{ fontWeight: 600, marginBottom: '0.75rem', fontSize: '0.9rem' }}>
            Escalation Path
          </p>
          {escalation_path.map((step, i) => (
            <div key={i} style={{
              display: 'flex', gap: '1rem', marginBottom: '0.75rem', alignItems: 'flex-start',
            }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: 'var(--primary-color)', color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700, fontSize: '0.8rem', flexShrink: 0, marginTop: 2,
              }}>
                {step.step}
              </div>
              <div>
                <p style={{ fontWeight: 600, marginBottom: '0.15rem', fontSize: '0.9rem' }}>{step.action}</p>
                <p className="text-sm" style={{ color: 'var(--text-secondary)', marginBottom: '0.15rem' }}>{step.description}</p>
                {step.timeline && (
                  <span style={{
                    fontSize: '0.75rem', color: 'var(--primary-color)', fontWeight: 500,
                    display: 'flex', alignItems: 'center', gap: 4,
                  }}>
                    <Clock size={12} /> {step.timeline}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {deadline_to_act && (
          <div style={{ background: 'var(--danger-color)10', border: '1px solid var(--danger-color)30', borderRadius: 8, padding: '0.75rem' }}>
            <p style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--danger-color)', marginBottom: '0.25rem' }}>
              ⚠ DEADLINE
            </p>
            <p className="text-sm">{deadline_to_act}</p>
          </div>
        )}
        {success_probability && (
          <div style={{ background: 'var(--success-color)10', border: '1px solid var(--success-color)30', borderRadius: 8, padding: '0.75rem' }}>
            <p style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--success-color)', marginBottom: '0.25rem' }}>
              SUCCESS PROBABILITY
            </p>
            <p className="text-sm">{success_probability}</p>
          </div>
        )}
        {expected_timeline && (
          <div style={{ background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '0.75rem' }}>
            <p style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
              EXPECTED TIMELINE
            </p>
            <p className="text-sm">{expected_timeline}</p>
          </div>
        )}
      </div>

      {evidence_checklist.length > 0 && (
        <div style={{ marginBottom: '1.25rem' }}>
          <p style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.9rem' }}>
            <ListChecks size={16} color="var(--primary-color)" />
            Evidence Checklist
          </p>
          {evidence_checklist.map((item, i) => (
            <div key={i} style={{ display: 'flex', gap: '0.6rem', marginBottom: '0.35rem', alignItems: 'flex-start' }}>
              <FileText size={14} color="var(--primary-color)" style={{ flexShrink: 0, marginTop: 2 }} />
              <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{item}</span>
            </div>
          ))}
        </div>
      )}

      {what_not_to_say.length > 0 && (
        <div>
          <p style={{ fontWeight: 600, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.9rem' }}>
            <XCircle size={16} color="var(--danger-color)" />
            What NOT to say or do
          </p>
          {what_not_to_say.map((item, i) => (
            <div key={i} style={{ display: 'flex', gap: '0.6rem', marginBottom: '0.35rem', alignItems: 'flex-start' }}>
              <XCircle size={14} color="var(--danger-color)" style={{ flexShrink: 0, marginTop: 2 }} />
              <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{item}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function Dispute({ isAuthenticated }) {
  const [stage, setStage]             = useState('idle');    // idle | intake | analyzing | complete
  const [sessionId, setSessionId]     = useState(null);
  const [messages, setMessages]       = useState([]);
  const [inputValue, setInputValue]   = useState('');
  const [isTyping, setIsTyping]       = useState(false);
  const [analysis, setAnalysis]       = useState(null);
  const [error, setError]             = useState(null);
  const [petitionLoading, setPetitionLoading] = useState(false);

  const chatEndRef  = useRef(null);
  const inputRef    = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Focus input when chat opens
  useEffect(() => {
    if (stage === 'intake') inputRef.current?.focus();
  }, [stage]);

  // ── Start session ──────────────────────────────────────────────────────────
  const startSession = async () => {
    setError(null);
    setStage('intake');
    setIsTyping(true);
    try {
      const res  = await fetch(`${API}/dispute/start`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to start session');
      setSessionId(data.session_id);
      setMessages([{ role: 'bot', content: data.message }]);
    } catch (e) {
      setError(e.message);
      setStage('idle');
    } finally {
      setIsTyping(false);
    }
  };

  // ── Send message ───────────────────────────────────────────────────────────
  const sendMessage = async () => {
    const text = inputValue.trim();
    if (!text || isTyping || stage === 'analyzing') return;

    setMessages(prev => [...prev, { role: 'user', content: text }]);
    setInputValue('');
    setIsTyping(true);

    try {
      const res  = await fetch(`${API}/dispute/chat`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ session_id: sessionId, message: text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Backend error');

      if (data.stage === 'analyzing') {
        setStage('analyzing');
        setMessages(prev => [...prev, { role: 'bot', content: data.reply }]);
      }

      if (data.stage === 'complete') {
        setAnalysis(data.analysis);
        setStage('complete');
        setMessages(prev => [...prev, { role: 'bot', content: data.reply }]);
      }

      if (data.stage === 'intake') {
        setMessages(prev => [...prev, { role: 'bot', content: data.reply }]);
      }
    } catch (e) {
      setMessages(prev => [...prev, {
        role: 'bot',
        content: `Sorry, I ran into a problem: ${e.message}. Please try again.`,
      }]);
    } finally {
      setIsTyping(false);
      if (stage !== 'complete') inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // ── Download petition PDF ──────────────────────────────────────────────────
  const downloadPetition = async () => {
    if (!sessionId) return;
    setPetitionLoading(true);
    try {
      const res = await fetch(`${API}/dispute/petition`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ session_id: sessionId }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || 'PDF generation failed');
      }
      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = 'ombudsman_petition.pdf';
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert(`Could not generate petition: ${e.message}`);
    } finally {
      setPetitionLoading(false);
    }
  };

  const resetAll = () => {
    setStage('idle');
    setSessionId(null);
    setMessages([]);
    setInputValue('');
    setIsTyping(false);
    setAnalysis(null);
    setError(null);
  };

  // ── Progress label ─────────────────────────────────────────────────────────
  const progressLabel =
    stage === 'intake'    ? 'Gathering case details' :
    stage === 'analyzing' ? 'Analyzing your case…'   :
    stage === 'complete'  ? 'Analysis complete'       : '';

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="container" style={{ marginTop: '2rem', paddingBottom: '4rem' }}>

      {/* Page header */}
      <h1 className="heading-lg" style={{ marginBottom: '0.5rem', textAlign: 'center' }}>Fight Claim Rejection</h1>

      {/* ── IDLE: full-page centred hero ────────────────────────────────── */}
      {stage === 'idle' && (
        <div style={{
          position: 'relative',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', textAlign: 'center',
          minHeight: 'calc(100vh - 220px)', padding: '0 1rem',
          overflow: 'hidden',
        }}>

          {/* ── Ambient radial glow ── */}
          <div style={{
            position: 'absolute', inset: 0, zIndex: 0,
            background: 'radial-gradient(ellipse 60% 45% at 50% 45%, rgba(16,185,129,0.10) 0%, transparent 70%)',
            pointerEvents: 'none',
          }} />

          {/* ── Decorative SVG background doodles ── */}
          <svg
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents: 'none', opacity: 0.18 }}
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Large faint concentric arcs top-left */}
            <circle cx="5%" cy="18%" r="80" fill="none" stroke="var(--primary-color)" strokeWidth="1" strokeDasharray="6 8" />
            <circle cx="5%" cy="18%" r="120" fill="none" stroke="var(--primary-color)" strokeWidth="0.7" strokeDasharray="3 12" />
            {/* Scattered dots top-right */}
            {[0,1,2,3,4,5].map(i => (
              <circle key={i} cx={`${82 + (i % 3) * 5}%`} cy={`${8 + Math.floor(i/3) * 6}%`} r="3" fill="var(--primary-color)" />
            ))}
            {/* Bottom-left triangle outline */}
            <polygon points="40,520 90,420 140,520" fill="none" stroke="var(--primary-color)" strokeWidth="1" strokeDasharray="5 7" />
            {/* Large faint circle bottom-right */}
            <circle cx="95%" cy="85%" r="110" fill="none" stroke="var(--primary-color)" strokeWidth="0.8" strokeDasharray="4 10" />
            <circle cx="95%" cy="85%" r="65" fill="none" stroke="var(--primary-color)" strokeWidth="0.6" strokeDasharray="2 8" />
            {/* Horizontal rule accents */}
            <line x1="0%" y1="50%" x2="20%" y2="50%" stroke="var(--primary-color)" strokeWidth="0.7" strokeDasharray="4 6" />
            <line x1="80%" y1="50%" x2="100%" y2="50%" stroke="var(--primary-color)" strokeWidth="0.7" strokeDasharray="4 6" />
            {/* Scale beam doodle top-centre */}
            <line x1="45%" y1="6%" x2="55%" y2="6%" stroke="var(--primary-color)" strokeWidth="1" />
            <line x1="50%" y1="6%" x2="50%" y2="12%" stroke="var(--primary-color)" strokeWidth="1" />
            <circle cx="45%" cy="13%" r="8" fill="none" stroke="var(--primary-color)" strokeWidth="0.9" />
            <circle cx="55%" cy="13%" r="8" fill="none" stroke="var(--primary-color)" strokeWidth="0.9" />
            {/* Shield outline bottom-left */}
            <path d="M80,440 Q80,400 110,390 Q140,400 140,440 Q140,470 110,480 Q80,470 80,440Z"
              fill="none" stroke="var(--primary-color)" strokeWidth="1" strokeDasharray="5 6" />
            {/* Floating mini orbs */}
            <circle cx="15%" cy="70%" r="5" fill="var(--primary-color)" opacity="0.5" />
            <circle cx="85%" cy="30%" r="4" fill="var(--primary-color)" opacity="0.5" />
            <circle cx="25%" cy="40%" r="3" fill="var(--primary-color)" opacity="0.4" />
            <circle cx="75%" cy="65%" r="6" fill="var(--primary-color)" opacity="0.35" />
            {/* Gavel handle doodle right side */}
            <rect x="88%" y="45%" width="5" height="22" rx="2" fill="none" stroke="var(--primary-color)" strokeWidth="1" />
            <rect x="85%" y="42%" width="11" height="7" rx="2" fill="none" stroke="var(--primary-color)" strokeWidth="1" />
          </svg>

          {/* ── Icon ── */}
          <div style={{ position: 'relative', zIndex: 1, marginBottom: '1.5rem' }}>
            <div style={{
              width: 88, height: 88, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(16,185,129,0.18) 0%, rgba(16,185,129,0.06) 70%)',
              border: '2px solid rgba(16,185,129,0.4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 32px rgba(16,185,129,0.25)',
            }}>
              <Scale size={44} color="var(--primary-color)" />
            </div>
          </div>

          {/* ── Tagline ── */}
          <p style={{
            position: 'relative', zIndex: 1,
            fontSize: '1.15rem', fontWeight: 400,
            color: 'var(--text-primary)', marginBottom: '0',
            maxWidth: 480, lineHeight: 1.5,
          }}>
            Your claim was rejected.
          </p>
          <p style={{
            position: 'relative', zIndex: 1,
            fontSize: '1.15rem', fontWeight: 600,
            color: 'var(--text-primary)', marginBottom: '1.75rem',
            maxWidth: 480,
          }}>
            You have options.
          </p>

          {/* ── Gradient divider ── */}
          <div style={{
            position: 'relative', zIndex: 1,
            width: '200px', height: '2px', marginBottom: '1.75rem',
            background: 'linear-gradient(90deg, transparent, var(--primary-color), transparent)',
            borderRadius: '2px',
          }} />

          {/* ── 2×2 checkpoints ── */}
          <div style={{
            position: 'relative', zIndex: 1,
            display: 'grid', gridTemplateColumns: '1fr 1fr',
            gap: '0.7rem 2.5rem', marginBottom: '2.25rem', maxWidth: 500,
            background: 'rgba(16,185,129,0.04)',
            border: '1px solid rgba(16,185,129,0.15)',
            borderRadius: '12px', padding: '1.1rem 1.75rem',
          }}>
            {['Case strength score', 'Live IRDAI regulation search', 'Personalised action roadmap', 'Optional petition PDF'].map(f => (
              <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.95rem', color: 'var(--text-secondary)', textAlign: 'left' }}>
                <CheckCircle size={15} color="var(--primary-color)" style={{ flexShrink: 0 }} />
                <span>{f}</span>
              </div>
            ))}
          </div>

          {error && (
            <p style={{ position: 'relative', zIndex: 1, color: 'var(--danger-color)', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</p>
          )}

          {/* ── CTA ── */}
          <button
            className="btn-primary"
            style={{ position: 'relative', zIndex: 1, padding: '0.9rem 2.75rem', fontSize: '1rem', boxShadow: '0 0 24px rgba(16,185,129,0.3)' }}
            onClick={startSession}
          >
            Start — Tell Us What Happened
          </button>
        </div>
      )}

      {/* ── CHAT WINDOW (intake + analyzing) ────────────────────────── */}
      {(stage === 'intake' || stage === 'analyzing' || stage === 'complete') && (
        <div style={{ maxWidth: 720, margin: '0 auto' }}>

          {/* Progress chip */}
          {progressLabel && (
            <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              {stage === 'analyzing' && <Loader2 size={14} color="var(--primary-color)" style={{ animation: 'spin 1s linear infinite' }} />}
              {stage === 'complete'  && <CheckCircle size={14} color="var(--success-color)" />}
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                {progressLabel}
              </span>
            </div>
          )}

          {/* Chat bubble area */}
          <div style={{
            border: '1px solid var(--border-color)', borderRadius: 12,
            background: 'var(--bg-secondary)',
            maxHeight: 480, overflowY: 'auto',
            padding: '1.25rem',
            display: 'flex', flexDirection: 'column', gap: '0.75rem',
            marginBottom: '0.75rem',
          }}>
            {messages.map((msg, i) => (
              <div key={i} style={{
                display: 'flex',
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
              }}>
                <div style={{
                  maxWidth: '82%',
                  background: msg.role === 'user' ? 'var(--primary-color)' : 'var(--bg-primary)',
                  color: msg.role === 'user' ? '#fff' : 'var(--text-primary)',
                  border: msg.role === 'bot' ? '1px solid var(--border-color)' : 'none',
                  padding: '0.65rem 1rem',
                  borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                  fontSize: '0.9rem',
                  lineHeight: 1.55,
                  whiteSpace: 'pre-wrap',
                }}>
                  {msg.role === 'bot' ? <BotText text={msg.content} /> : msg.content}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {isTyping && (
              <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                <div style={{
                  background: 'var(--bg-primary)', border: '1px solid var(--border-color)',
                  padding: '0.65rem 1rem', borderRadius: '18px 18px 18px 4px',
                  display: 'flex', alignItems: 'center', gap: 6,
                }}>
                  {[0, 1, 2].map(d => (
                    <div key={d} style={{
                      width: 7, height: 7, borderRadius: '50%',
                      background: 'var(--text-secondary)',
                      animation: `bounce 1.2s ${d * 0.2}s infinite`,
                    }} />
                  ))}
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Input row */}
          {stage !== 'complete' && (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <textarea
                ref={inputRef}
                className="input-field"
                rows={2}
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={stage === 'analyzing' ? 'Analysis in progress…' : 'Describe your situation, or add any missing details…'}
                disabled={isTyping || stage === 'analyzing'}
                style={{ flex: 1, resize: 'none', fontSize: '0.9rem', lineHeight: 1.5 }}
              />
              <button
                className="btn-primary"
                onClick={sendMessage}
                disabled={isTyping || !inputValue.trim() || stage === 'analyzing'}
                style={{ padding: '0 1rem', alignSelf: 'stretch', display: 'flex', alignItems: 'center', gap: 6 }}
              >
                {isTyping ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : <Send size={18} />}
              </button>
            </div>
          )}

          {stage === 'complete' && (
            <p className="text-sm" style={{ color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '1rem' }}>
              Analysis complete — your results are below.
            </p>
          )}
        </div>
      )}

      {/* ── ANALYSIS RESULTS ──────────────────────────────────────────── */}
      {stage === 'complete' && analysis && (
        <div style={{ maxWidth: 720, margin: '1.5rem auto 0' }}>

          <CaseStrengthCard strength={analysis.case_strength} />
          <LegalBackingCard regulations={analysis.regulations} />
          <ActionPlanCard   plan={analysis.action_plan} />

          {/* Petition CTA */}
          <div style={{
            background: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
            borderRadius: 12, padding: '1.5rem', textAlign: 'center', marginBottom: '1.5rem',
          }}>
            <Gavel size={32} color="var(--primary-color)" style={{ margin: '0 auto 0.75rem' }} />
            <h3 className="heading-md" style={{ marginBottom: '0.5rem' }}>Ready to file?</h3>
            <p className="text-sm" style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem', maxWidth: 480, margin: '0 auto 1.25rem' }}>
              Generate a formal Ombudsman petition pre-filled with your case facts and legal arguments. Print it, sign it, and send it.
            </p>
            <button
              className="btn-primary"
              style={{ padding: '0.85rem 2rem', fontSize: '1rem', gap: 8, display: 'inline-flex', alignItems: 'center' }}
              onClick={downloadPetition}
              disabled={petitionLoading}
            >
              {petitionLoading
                ? <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Generating…</>
                : <><Download size={18} /> Generate Ombudsman Petition (.pdf)</>
              }
            </button>
          </div>

          <div style={{ textAlign: 'center' }}>
            <button className="btn-outline" onClick={resetAll}>
              Start a New Dispute
            </button>
          </div>
        </div>
      )}

      {/* Animation keyframes */}
      <style>{`
        @keyframes spin   { to { transform: rotate(360deg); } }
        @keyframes bounce { 0%, 80%, 100% { transform: translateY(0); } 40% { transform: translateY(-6px); } }
      `}</style>
    </div>
  );
}
