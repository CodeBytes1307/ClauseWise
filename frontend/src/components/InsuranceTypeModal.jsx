import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Heart, Car, Home, Plane, Building2, X } from 'lucide-react';

export default function InsuranceTypeModal({ isOpen, onClose }) {
  const navigate = useNavigate();

  if (!isOpen) return null;

  const insuranceTypes = [
    { 
      id: 'health', 
      title: 'Health / Medi-claim', 
      description: 'Analyze medical policy clauses, co-pays, and waiting periods.',
      icon: <Activity size={24} />, 
      active: true 
    },
    { 
      id: 'life', 
      title: 'Life Insurance', 
      description: 'Term life and endowment policy death benefit analysis.',
      icon: <Heart size={24} />, 
      active: false 
    },
    { 
      id: 'motor', 
      title: 'Motor (Car/Bike)', 
      description: 'OD coverage, IDV calculation, and zero-dep clauses.',
      icon: <Car size={24} />, 
      active: false 
    },
    { 
      id: 'home', 
      title: 'Home Insurance', 
      description: 'Structure and contents coverage for natural disasters.',
      icon: <Home size={24} />, 
      active: false 
    },
    { 
      id: 'travel', 
      title: 'Travel Insurance', 
      description: 'Flight delays, medical emergencies, and baggage loss.',
      icon: <Plane size={24} />, 
      active: false 
    },
    { 
      id: 'business', 
      title: 'Business Insurance', 
      description: 'Commercial fire, liability, and marine cargo policies.',
      icon: <Building2 size={24} />, 
      active: false 
    },
  ];

  const handleSelect = (type) => {
    if (type.active) {
      onClose();
      navigate('/analyze');
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(0,0,0,0.6)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2000,
      padding: '1.5rem'
    }} onClick={onClose}>
      <div style={{
        backgroundColor: 'var(--bg-card)',
        width: '100%',
        maxWidth: '800px',
        borderRadius: '16px',
        border: '1px solid var(--border-color)',
        padding: '2.5rem',
        position: 'relative',
        boxShadow: 'var(--shadow-xl)',
        animation: 'modalSlideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
      }} onClick={e => e.stopPropagation()}>
        
        <button onClick={onClose} style={{
          position: 'absolute',
          top: '1.25rem',
          right: '1.25rem',
          background: 'none',
          border: 'none',
          color: 'var(--text-secondary)',
          cursor: 'pointer',
          padding: '0.5rem',
          borderRadius: '50%',
          display: 'flex',
          transition: 'all 0.2s'
        }} className="close-btn-hover">
          <X size={20} />
        </button>

        <style>{`
          @keyframes modalSlideIn {
            from { opacity: 0; transform: translateY(20px) scale(0.98); }
            to { opacity: 1; transform: translateY(0) scale(1); }
          }
          .close-btn-hover:hover {
            background-color: var(--bg-secondary);
            color: var(--text-primary);
          }
          .type-card {
            background-color: var(--bg-primary);
            border: 1px solid var(--border-color);
            border-radius: 12px;
            padding: 1.5rem;
            cursor: pointer;
            transition: all 0.2s ease;
            display: flex;
            flex-direction: column;
            gap: 1rem;
            position: relative;
            overflow: hidden;
          }
          .type-card.active:hover {
            border-color: var(--primary-color);
            transform: translateY(-4px);
            box-shadow: 0 12px 20px -10px rgba(16, 185, 129, 0.2);
          }
          .type-card.disabled {
            cursor: not-allowed;
            opacity: 0.7;
            background-color: var(--bg-secondary);
          }
          .badge-soon {
            position: absolute;
            top: 0.75rem;
            right: 0.75rem;
            background-color: var(--bg-primary);
            border: 1px solid var(--border-color);
            color: var(--text-secondary);
            font-size: 0.65rem;
            font-weight: 600;
            padding: 0.25rem 0.6rem;
            border-radius: 20px;
            text-transform: uppercase;
            letter-spacing: 0.05rem;
          }
        `}</style>

        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h2 className="heading-lg" style={{ marginBottom: '0.75rem' }}>Select Policy Type</h2>
          <p className="text-body" style={{ color: 'var(--text-secondary)' }}>
            Choose the category of insurance you'd like to analyze today.
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.5rem'
        }}>
          {insuranceTypes.map(type => (
            <div 
              key={type.id} 
              className={`type-card ${type.active ? 'active' : 'disabled'}`}
              onClick={() => handleSelect(type)}
            >
              {!type.active && <span className="badge-soon">Coming Soon</span>}
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                backgroundColor: type.active ? 'rgba(16, 185, 129, 0.1)' : 'var(--bg-card)',
                color: type.active ? 'var(--primary-color)' : 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {type.icon}
              </div>
              <div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '0.4rem' }}>{type.title}</h3>
                <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>{type.description}</p>
              </div>
              {type.active && (
                <div style={{ 
                  marginTop: 'auto', 
                  fontSize: '0.8rem', 
                  color: 'var(--primary-color)', 
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}>
                  Start Analysis →
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
