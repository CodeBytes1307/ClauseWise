import { X, User, LogOut, Mail, Fingerprint, Shield, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ProfileSidebar({ isOpen, onClose, session, onSignOut }) {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleSignOut = async () => {
    await onSignOut();
    onClose();
    navigate('/');
  };

  return (
    <div 
      className="modal-backdrop" 
      onClick={handleOverlayClick}
      style={{ 
        display: 'flex', 
        justifyContent: 'flex-end', 
        alignItems: 'stretch',
        animation: 'fadeIn 0.2s ease-out',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
      }}
    >
      <div 
        style={{ 
          width: '100%', 
          maxWidth: '400px', 
          backgroundColor: 'var(--bg-secondary)',
          height: '100%',
          boxShadow: '-10px 0 30px rgba(0,0,0,0.1)',
          display: 'flex',
          flexDirection: 'column',
          animation: 'slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
          position: 'relative',
          borderLeft: '1px solid var(--border-color)'
        }}
      >
        <style>{`
          @keyframes slideInRight {
            from { transform: translateX(100%); }
            to { transform: translateX(0); }
          }
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          .profile-item {
            display: flex;
            align-items: center;
            gap: 1rem;
            padding: 1rem;
            border-radius: 12px;
            background-color: var(--bg-primary);
            border: 1px solid var(--border-color);
            transition: all 0.2s;
          }
          .profile-item:hover {
            border-color: var(--primary-color);
            transform: translateY(-2px);
            box-shadow: var(--shadow-md);
          }
        `}</style>

        {/* Header */}
        <div style={{ 
          padding: '1.5rem', 
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: 'var(--bg-card)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ 
              width: '40px', 
              height: '40px', 
              borderRadius: '50%', 
              backgroundColor: 'var(--primary-color)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: 'white'
            }}>
              <User size={24} />
            </div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>My Profile</h2>
          </div>
          <button 
            onClick={onClose} 
            style={{ 
              background: 'none', 
              border: 'none', 
              cursor: 'pointer', 
              color: 'var(--text-secondary)',
              padding: '0.5rem',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background-color 0.2s'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-primary)'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: '2rem 1.5rem', flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
            <div style={{ 
              fontSize: '1rem', 
              fontWeight: 600, 
              color: 'var(--text-primary)',
              wordBreak: 'break-all'
            }}>
              {session?.email}
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              Welcome back to ClauseWise
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="profile-item">
              <Mail size={20} color="var(--primary-color)" />
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email Address</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 500 }}>{session?.email}</div>
              </div>
            </div>

            <div className="profile-item">
              <Fingerprint size={20} color="var(--primary-color)" />
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>User ID</div>
                <div style={{ fontSize: '0.85rem', fontWeight: 500, fontFamily: 'monospace' }}>{session?.user_id}</div>
              </div>
            </div>

            <div className="profile-item" style={{ cursor: 'pointer' }} onClick={() => { navigate('/history'); onClose(); }}>
              <Clock size={20} color="var(--primary-color)" />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Activity</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 500 }}>View My History</div>
              </div>
            </div>

            <div className="profile-item">
              <Shield size={20} color="var(--primary-color)" />
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Account Status</div>
                <div style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--success-color)' }}>Verified Member</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ 
          padding: '1.5rem', 
          borderTop: '1px solid var(--border-color)',
          backgroundColor: 'var(--bg-card)'
        }}>
          <button 
            onClick={handleSignOut}
            className="btn-outline"
            style={{ 
              width: '100%', 
              justifyContent: 'center', 
              color: 'var(--danger-color)', 
              borderColor: 'var(--danger-color)',
              gap: '0.75rem'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--danger-color)';
              e.currentTarget.style.color = 'white';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = 'var(--danger-color)';
            }}
          >
            <LogOut size={18} /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
