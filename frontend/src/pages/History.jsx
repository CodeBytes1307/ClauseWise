import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, ShieldCheck, AlertTriangle, TrendingUp } from 'lucide-react';

export default function History({ session }) {
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!session) return;
    fetchHistory();
  }, [session]);

  const fetchHistory = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/history', {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (!res.ok) throw new Error('Failed to load history');
      const data = await res.json();
      setRecords(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!session) {
    return (
      <div className="container" style={{ maxWidth: '600px', marginTop: '4rem', textAlign: 'center' }}>
        <ShieldCheck size={48} color="var(--primary-color)" style={{ marginBottom: '1rem' }} />
        <h2 className="heading-md">Sign in to see your history</h2>
        <p className="text-body" style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', marginBottom: '1.5rem' }}>
          Your past policy analyses are saved to your account.
        </p>
        <button className="btn-primary" onClick={() => navigate('/login')}>Sign In</button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container" style={{ maxWidth: '800px', marginTop: '4rem', textAlign: 'center' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary-color)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 1rem auto' }} />
        <style>{`@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}`}</style>
        <p className="text-body" style={{ color: 'var(--text-secondary)' }}>Loading your analysis history...</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '900px', marginTop: '2rem', marginBottom: '4rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="heading-lg" style={{ marginBottom: '0.25rem' }}>Your Analysis History</h1>
          <p className="text-body" style={{ color: 'var(--text-secondary)' }}>
            {records.length} {records.length === 1 ? 'policy' : 'policies'} analyzed
          </p>
        </div>
        <button className="btn-primary" onClick={() => navigate('/analyze')}>
          + Analyze New Policy
        </button>
      </div>

      {error && (
        <div style={{ padding: '0.75rem 1rem', backgroundColor: '#FEF2F2', border: '1px solid var(--danger-color)', borderRadius: '8px', color: 'var(--danger-color)', marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {records.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <TrendingUp size={40} color="var(--text-secondary)" style={{ marginBottom: '1rem' }} />
          <h3 className="heading-md" style={{ marginBottom: '0.5rem' }}>No analyses yet</h3>
          <p className="text-body" style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Upload your policy PDF to get your first risk analysis.
          </p>
          <button className="btn-primary" onClick={() => navigate('/analyze')}>Analyze My Policy</button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {records.map((rec) => {
            const scoreColor = rec.score >= 65 ? 'var(--danger-color)' : rec.score >= 40 ? 'var(--warning-color)' : 'var(--success-color)';
            const date = new Date(rec.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
            return (
              <div
                key={rec.id}
                className="card"
                style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1.25rem 1.5rem' }}
              >
                {/* Score circle */}
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', border: `3px solid ${scoreColor}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <span style={{ fontSize: '1.1rem', fontWeight: 700, color: scoreColor }}>{rec.score}</span>
                </div>

                {/* Details */}
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontWeight: 600, fontSize: '1rem', marginBottom: '0.2rem' }}>
                    {rec.carrier || rec.policy_name || 'Unknown Policy'}
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {rec.policy_name && rec.carrier ? rec.policy_name : ''}
                  </p>
                </div>

                {/* Risk level */}
                <div style={{ textAlign: 'center', flexShrink: 0 }}>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>Risk Level</p>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: scoreColor }}>
                    {rec.risk_level?.split(' — ')[0] || '—'}
                  </span>
                </div>

                {/* OOP */}
                <div style={{ textAlign: 'center', flexShrink: 0 }}>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>5-yr OOP</p>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{rec.oop_5yr || '—'}</span>
                </div>

                {/* Date */}
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                    <Clock size={13} /> {date}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
