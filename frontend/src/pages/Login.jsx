import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { signIn, signUp, getSession, signInWithGoogle } from '../lib/auth';

export default function Login({ onSessionChange }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!agreedToTerms) {
      setMessage({ text: 'You must agree to the Terms and Conditions to proceed.', type: 'error' });
      return;
    }
    setIsLoading(true);
    setMessage({ text: '', type: '' });

    try {
      if (mode === 'signup') {
        await signUp(email, password);
        setMessage({
          text: 'Account created! If email confirmation is required, check your inbox — then sign in.',
          type: 'success',
        });
        setMode('login');
      } else {
        await signIn(email, password);
        const session = getSession();
        onSessionChange?.(session);
        navigate('/');
      }
    } catch (err) {
      setMessage({ text: err.message, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 8rem)', padding: '2rem 0' }}>
      <div className="card" style={{ width: '100%', maxWidth: '440px', padding: '2.5rem', boxShadow: 'var(--shadow-lg)' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '64px', height: '64px', borderRadius: '16px', backgroundColor: 'rgba(16, 185, 129, 0.1)', marginBottom: '1.5rem' }}>
            <ShieldCheck size={36} color="var(--primary-color)" />
          </div>
          <h1 className="heading-md" style={{ fontSize: '1.75rem', fontWeight: 700 }}>Welcome to ClauseWise</h1>
          <p className="text-body" style={{ marginTop: '0.5rem', fontSize: '1rem' }}>Your AI Insurance Intelligence Partner</p>
        </div>

        {/* Terms Acceptance Box */}
        <div style={{ 
          backgroundColor: 'rgba(16, 185, 129, 0.05)', 
          border: '1px solid rgba(16, 185, 129, 0.2)', 
          borderRadius: '10px', 
          padding: '1rem', 
          marginBottom: '1.5rem',
          display: 'flex',
          gap: '0.75rem',
          alignItems: 'flex-start'
        }}>
          <input 
            type="checkbox" 
            id="terms-global" 
            style={{ marginTop: '0.25rem', width: '18px', height: '18px', accentColor: 'var(--primary-color)' }} 
            checked={agreedToTerms}
            onChange={(e) => setAgreedToTerms(e.target.checked)}
          />
          <label htmlFor="terms-global" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, cursor: 'pointer' }}>
            I agree to the <a href="/terms" target="_blank" style={{ color: 'var(--primary-color)', fontWeight: 600, textDecoration: 'none' }}>Terms and Conditions</a> and <a href="/privacy" target="_blank" style={{ color: 'var(--primary-color)', fontWeight: 600, textDecoration: 'none' }}>Privacy Policy</a>.
          </label>
        </div>

        <button
          className="btn-outline"
          style={{ border: '1px solid var(--border-color)', width: '100%', justifyContent: 'center', gap: '0.75rem', color: 'var(--text-primary)', fontWeight: 500, height: '3.5rem', marginBottom: '1.5rem' }}
          onClick={() => {
            if (!agreedToTerms) {
              setMessage({ text: 'Please agree to the Terms and Conditions to continue.', type: 'error' });
              return;
            }
            signInWithGoogle();
          }}
          type="button"
        >
          <FcGoogle size={22} /> Continue with Google
        </button>

        {/* Separator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }} />
          <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>OR EMAIL</span>
          <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }} />
        </div>

        {/* Tab toggle */}
        <div style={{ display: 'flex', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
          {['login', 'signup'].map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setMessage({ text: '', type: '' }); }}
              style={{
                flex: 1, padding: '0.6rem', border: 'none', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600,
                backgroundColor: mode === m ? 'var(--primary-color)' : 'transparent',
                color: mode === m ? '#fff' : 'var(--text-secondary)',
                transition: 'all 0.2s',
              }}
            >
              {m === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          ))}
        </div>

        {/* Message */}
        {message.text && (
          <div style={{
            padding: '0.75rem 1rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.875rem',
            backgroundColor: message.type === 'error' ? '#FEF2F2' : '#F0FDF4',
            color: message.type === 'error' ? 'var(--danger-color)' : 'var(--success-color)',
            border: `1px solid ${message.type === 'error' ? 'var(--danger-color)' : 'var(--success-color)'}`,
          }}>
            {message.text}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label className="label-text" style={{ fontSize: '0.9rem' }}>Email Address</label>
            <input type="email" className="input-field" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ height: '3rem' }} />
          </div>
          <div>
            <label className="label-text" style={{ fontSize: '0.9rem' }}>Password</label>
            <input type="password" className="input-field" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ height: '3rem' }} />
            {mode === 'signup' && <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.3rem' }}>Minimum 6 characters</p>}
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%', height: '3.5rem', fontSize: '1rem' }} disabled={isLoading}>
            {isLoading
              ? (mode === 'login' ? 'Signing in...' : 'Creating account...')
              : (mode === 'login' ? 'Sign In' : 'Create Account')}
          </button>
        </form>

      </div>
      <p style={{ marginTop: '2rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
        Secure 256-bit SSL Encrypted Connection
      </p>
    </div>
  );
}
