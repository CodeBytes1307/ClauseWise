import { ShieldCheck, Users, GraduationCap, Heart } from 'lucide-react';

export default function AboutUs() {
  return (
    <div className="container" style={{ padding: '6rem 1.5rem', maxWidth: '900px' }}>
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <div style={{ 
          display: 'inline-flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          width: '80px', 
          height: '80px', 
          borderRadius: '20px', 
          backgroundColor: 'rgba(16, 185, 129, 0.1)', 
          marginBottom: '2rem' 
        }}>
          <ShieldCheck size={44} color="var(--primary-color)" />
        </div>
        <h1 className="heading-xl" style={{ marginBottom: '1.5rem' }}>About Us</h1>
        <p className="text-body" style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: 500 }}>
          Meet the developers behind ClauseWise.
        </p>
      </div>

      <div style={{ 
        backgroundColor: 'var(--bg-card)', 
        border: '1px solid var(--border-color)', 
        borderRadius: '24px', 
        padding: '3rem', 
        boxShadow: 'var(--shadow-lg)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Team Photo */}
        <div style={{ width: '100%', marginBottom: '3rem', borderRadius: '16px', overflow: 'hidden' }}>
          <img
            src="/team-photo.png"
            alt="Team Ctrl + Alt + F4 — the four developers behind ClauseWise"
            style={{ width: '100%', maxHeight: '520px', objectFit: 'cover', objectPosition: 'center top', display: 'block' }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <div style={{ color: 'var(--primary-color)', marginTop: '0.25rem' }}>
              <GraduationCap size={24} />
            </div>
            <p style={{ fontSize: '1.15rem', lineHeight: 1.7, color: 'var(--text-primary)' }}>
              We are a team <strong style={{ color: 'var(--primary-color)' }}>Ctrl + Alt + F4</strong> comprising of four second-year engineering students from <strong style={{ color: 'var(--primary-color)' }}>Cummins College of Engineering, Pune</strong>.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <div style={{ color: 'var(--primary-color)', marginTop: '0.25rem' }}>
              <Heart size={24} />
            </div>
            <p style={{ fontSize: '1.15rem', lineHeight: 1.7, color: 'var(--text-primary)' }}>
              We built Insurance Policy Decoder because we kept hearing the same story — someone pays premiums for years, files a claim when it matters most, and the insurance company says no. Not because the claim was invalid. Because nobody ever explained what the policy actually covered.
            </p>
          </div>

          <div style={{ 
            marginTop: '1rem', 
            padding: '1.5rem', 
            backgroundColor: 'rgba(16, 185, 129, 0.05)', 
            borderRadius: '12px', 
            borderLeft: '4px solid var(--primary-color)' 
          }}>
            <p style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--primary-color)' }}>
              We are not here to sell you insurance. We are not tied to any insurer. We are entirely on your side.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
