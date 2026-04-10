import { Heart, Sparkles, AlertCircle, TrendingUp, Info, ShieldCheck, Quote } from 'lucide-react';

export default function OurStory() {
  return (
    <div className="container" style={{ padding: '6rem 1.5rem', maxWidth: '1000px' }}>
      
      {/* Hero Section */}
      <div style={{ textAlign: 'center', marginBottom: '5rem' }}>
        <h1 className="heading-xl" style={{ marginBottom: '1.5rem' }}>Our Story</h1>
        <p className="text-body" style={{ fontSize: '1.4rem', color: 'var(--text-primary)', fontWeight: 600, maxWidth: '800px', margin: '0 auto' }}>
          We are Ctrl + Alt + F4 — four second-year engineering students from Cummins College of Engineering, Pune.
        </p>
      </div>

      {/* Narrative Section 1 */}
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '3rem', 
        paddingLeft: '3rem', 
        borderLeft: '4px solid rgba(16, 185, 129, 0.2)' 
      }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '1.5rem', color: 'var(--text-primary)' }}>But this product is not really about us.</h2>
          <p style={{ fontSize: '1.15rem', lineHeight: 1.8, color: 'var(--text-secondary)' }}>
            It is about every person who has ever been left stranded by an insurance company at the worst possible moment.
            It started with a question we could not stop asking: why does insurance — a product that exists specifically to protect people in crisis — so often fail them exactly when they need it most? 
          </p>
        </div>

        {/* Informational Asymmetry Block */}
        <div style={{ backgroundColor: 'var(--bg-card)', padding: '2.5rem', borderRadius: '24px', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-md)' }}>
          <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem' }}>
            <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', padding: '1rem', borderRadius: '12px', height: 'fit-content' }}>
              <AlertCircle size={28} color="var(--primary-color)" />
            </div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 700 }}>The answer, it turned out, was not complicated. It was <strong>information asymmetry</strong>.</h3>
          </div>
          <p style={{ fontSize: '1.1rem', lineHeight: 1.8, color: 'var(--text-secondary)' }}>
            Insurance companies spend billions making their products look comprehensive. The fine print tells a different story. And most people never read the fine print. Not because they are careless — but because sixty pages of dense legal language was never designed to be understood.
          </p>
        </div>

        {/* Information Asymmetry Illustration */}
        <div style={{ width: '100%', borderRadius: '16px', overflow: 'hidden', backgroundColor: 'rgba(16, 185, 129, 0.03)', padding: '1rem 0' }}>
          <img
            src="/info-asymmetry.png"
            alt="Illustration showing the information asymmetry between insurers and policyholders"
            style={{ width: '100%', maxHeight: '380px', objectFit: 'contain', objectPosition: 'center', display: 'block' }}
          />
        </div>

        {/* Testimonies Section */}
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '2.5rem', color: 'var(--text-primary)' }}>We spent weeks talking to real people.</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            
            {/* Real Estate Pro */}
            <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '2rem', borderRadius: '16px', border: '1px solid var(--border-color)', position: 'relative' }}>
              <Quote size={24} color="var(--primary-color)" style={{ opacity: 0.2, position: 'absolute', top: '1.5rem', left: '1.5rem' }} />
              <p style={{ lineHeight: 1.7, fontStyle: 'italic', color: 'var(--text-secondary)' }}>
                A 55-year-old real estate professional told us about the December he spent fielding hundreds of agent calls during his car insurance renewal, completely unable to tell which offer was actually better.
              </p>
            </div>

            {/* Cataract Surgery */}
            <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '2rem', borderRadius: '16px', border: '1px solid var(--border-color)', position: 'relative' }}>
              <Quote size={24} color="var(--primary-color)" style={{ opacity: 0.2, position: 'absolute', top: '1.5rem', left: '1.5rem' }} />
              <p style={{ lineHeight: 1.7, fontStyle: 'italic', color: 'var(--text-secondary)' }}>
                A business professional described watching a friend wait at the hospital while an insurer denied a second cataract surgery — because of a clause buried in the policy that nobody had ever explained.
              </p>
            </div>

            {/* College Rector */}
            <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '2rem', borderRadius: '16px', border: '1px solid var(--border-color)', position: 'relative' }}>
              <Quote size={24} color="var(--primary-color)" style={{ opacity: 0.2, position: 'absolute', top: '1.5rem', left: '1.5rem' }} />
              <p style={{ lineHeight: 1.7, fontStyle: 'italic', color: 'var(--text-secondary)' }}>
                A college rector told us she signs her mediclaim renewal every year without reading it, because her agent only ever calls to collect the premium.
              </p>
            </div>

            {/* IT Pro */}
            <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '2rem', borderRadius: '16px', border: '1px solid var(--border-color)', position: 'relative' }}>
              <Quote size={24} color="var(--primary-color)" style={{ opacity: 0.2, position: 'absolute', top: '1.5rem', left: '1.5rem' }} />
              <p style={{ lineHeight: 1.7, fontStyle: 'italic', color: 'var(--text-secondary)' }}>
                A 27-year-old IT professional told us she has zero knowledge about insurance and has been putting off buying a policy for exactly that reason.
              </p>
            </div>
          </div>
        </div>

        {/* North Star Block */}
        <div style={{ marginTop: '2rem', textAlign: 'center', backgroundColor: 'rgba(16, 185, 129, 0.05)', padding: '4rem 2rem', borderRadius: '32px' }}>
          <div style={{ display: 'inline-flex', marginBottom: '2rem' }}>
            <Sparkles size={48} color="var(--primary-color)" />
          </div>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '1.5rem' }}>That became our North Star.</h2>
          <p style={{ fontSize: '1.25rem', lineHeight: 1.8, maxWidth: '750px', margin: '0 auto', color: 'var(--text-primary)' }}>
            Insurance Policy Decoder is built on one principle — <strong style={{ color: 'var(--primary-color)' }}>structural neutrality</strong>.
            We do not earn commissions from insurers. Our revenue comes from the people we serve, not the companies we analyse.
          </p>
        </div>

        {/* Final Statement */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', paddingBottom: '4rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <ShieldCheck size={32} color="var(--primary-color)" />
            <p style={{ fontSize: '1.25rem', fontWeight: 600 }}>We are students. We are builders. And we are completely, provably, on your side.</p>
          </div>
        </div>

      </div>
    </div>
  );
}
