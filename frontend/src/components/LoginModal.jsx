import { useState } from 'react';
import { X } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { signIn, signUp, getSession, signInWithGoogle } from '../lib/auth';

export default function LoginModal({ isOpen, onClose, onSessionChange }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  if (!isOpen) return null;

  const reset = () => {
    setEmail(''); setPassword('');
    setMessage({ text: '', type: '' });
    setIsLoading(false);
  };

  const handleClose = () => { reset(); onClose(); };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) handleClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!agreedToTerms) {
      setMessage({ text: 'Please agree to the Terms and Conditions to proceed.', type: 'error' });
      return;
    }
    setIsLoading(true);
    setMessage({ text: '', type: '' });

    try {
      if (mode === 'signup') {
        await signUp(email, password);
        setMessage({ text: 'Account created! Check your email to confirm, then sign in.', type: 'success' });
        setMode('login');
      } else {
        await signIn(email, password);
        const session = getSession();
        onSessionChange?.(session);
        handleClose();
      }
    } catch (err) {
      setMessage({ text: err.message, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={handleOverlayClick}>
      <div className="modal-container">
        {/* Header */}
        <div className="modal-header">
          <h3>Sign in to ClauseWise</h3>
          <button onClick={handleClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
            <X size={20} />
          </button>
        </div>

        <div style={{ padding: '2rem 2.5rem' }}>
          {/* Tab toggle */}
          <div style={{ display: 'flex', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
            {['login', 'signup'].map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setMessage({ text: '', type: '' }); }}
                style={{
                  flex: 1, padding: '0.6rem', border: 'none', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600,
                  backgroundColor: mode === m ? 'var(--primary-color)' : 'transparent',
                  color: mode === m ? '#fff' : 'var(--text-secondary)',
                  transition: 'all 0.2s',
                }}
              >
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          {/* Terms Acceptance Box */}
          <div style={{ 
            backgroundColor: 'rgba(16, 185, 129, 0.05)', 
            border: '1px solid rgba(16, 185, 129, 0.2)', 
            borderRadius: '10px', 
            padding: '0.8rem 1rem', 
            marginBottom: '1.25rem',
            display: 'flex',
            gap: '0.75rem',
            alignItems: 'flex-start'
          }}>
            <input 
              type="checkbox" 
              id="terms-modal" 
              style={{ marginTop: '0.2rem', width: '16px', height: '16px', accentColor: 'var(--primary-color)' }} 
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
            />
            <label htmlFor="terms-modal" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4, cursor: 'pointer' }}>
              I agree to the <a href="/terms" target="_blank" style={{ color: 'var(--primary-color)', fontWeight: 600, textDecoration: 'none' }}>Terms</a> and <a href="/privacy" target="_blank" style={{ color: 'var(--primary-color)', fontWeight: 600, textDecoration: 'none' }}>Privacy Policy</a>.
            </label>
          </div>

          <button
            className="btn-outline"
            style={{ border: '1px solid var(--border-color)', width: '100%', justifyContent: 'center', gap: '0.75rem', color: 'var(--text-primary)', fontWeight: 500, height: '3rem', marginBottom: '1.25rem' }}
            onClick={() => {
              if (!agreedToTerms) {
                setMessage({ text: 'Please agree to the terms to continue.', type: 'error' });
                return;
              }
              signInWithGoogle();
            }}
            type="button"
          >
            <FcGoogle size={20} /> Continue with Google
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
            <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }} />
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>or email</span>
            <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }} />
          </div>

          {/* Message */}
          {message.text && (
            <div style={{
              padding: '0.65rem 0.9rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.85rem',
              backgroundColor: message.type === 'error' ? '#FEF2F2' : '#F0FDF4',
              color: message.type === 'error' ? 'var(--danger-color)' : 'var(--success-color)',
              border: `1px solid ${message.type === 'error' ? 'var(--danger-color)' : 'var(--success-color)'}`,
            }}>
              {message.text}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="label-text" style={{ fontSize: '0.85rem' }}>Email Address</label>
              <input type="email" className="input-field" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ height: '3rem', marginTop: '0.4rem' }} />
            </div>
            <div>
              <label className="label-text" style={{ fontSize: '0.85rem' }}>Password</label>
              <input type="password" className="input-field" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ height: '3rem', marginTop: '0.4rem' }} />
            </div>
            <button type="submit" className="btn-primary" style={{ width: '100%', height: '3.25rem', fontSize: '1rem', marginTop: '0.25rem' }} disabled={isLoading}>
              {isLoading ? '...' : (mode === 'login' ? 'Sign In' : 'Create Account')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
