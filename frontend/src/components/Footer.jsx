import { FaInstagram, FaLinkedin, FaFacebook, FaXTwitter, FaTelegram } from 'react-icons/fa6';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer id="contact" style={{ 
      borderTop: '1px solid var(--border-color)', 
      backgroundColor: 'var(--bg-primary)',
      padding: '4rem 1.5rem 2rem 1.5rem', 
      color: 'var(--text-secondary)',
      fontSize: '0.875rem' 
    }}>
      <div className="container" style={{ display: 'grid', gridTemplateColumns: '2fr 1.25fr 1fr 1fr', gap: '3rem', marginBottom: '3rem', alignItems: 'start' }}>
        
        {/* Brand & Socials */}
        <div>
          <h3 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>
            Clause<span style={{ color: 'var(--primary-color)' }}>Wise</span>
          </h3>
          <p style={{ marginBottom: '1.5rem', lineHeight: 1.6 }}>
            Decoding complex insurance policies so you never get caught off guard during a claim.
          </p>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <a href="#" style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', transition: 'color 0.2s' }} title="Instagram"><FaInstagram size={20} /></a>
            <a href="#" style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', transition: 'color 0.2s' }} title="LinkedIn"><FaLinkedin size={20} /></a>
            <a href="#" style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', transition: 'color 0.2s' }} title="Facebook"><FaFacebook size={20} /></a>
            <a href="#" style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', transition: 'color 0.2s' }} title="X (Twitter)"><FaXTwitter size={20} /></a>
            <a href="#" style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', transition: 'color 0.2s' }} title="Telegram"><FaTelegram size={20} /></a>
          </div>
        </div>

        {/* Customer Support */}
        <div>
          <h4 style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '1.05rem', marginBottom: '1rem' }}>Customer Support</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <li>Toll Free: <strong>1800-123-4567</strong></li>
            <li>Toll Free: <strong>1800-987-6543</strong></li>
            <li>Email: ctrl.alt.f4.67@gmail.com</li>
          </ul>
        </div>

        {/* Resources */}
        <div>
          <h4 style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '1.05rem', marginBottom: '1rem' }}>Resources</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <li><a href="#" style={{ textDecoration: 'none', color: 'inherit' }}>Relevant Articles</a></li>
            <li><a href="#" style={{ textDecoration: 'none', color: 'inherit' }}>IRDAI Guidelines</a></li>
            <li><a href="#" style={{ textDecoration: 'none', color: 'inherit' }}>Claims Guide</a></li>
          </ul>
        </div>
        
        {/* Legal */}
        <div>
          <h4 style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '1.05rem', marginBottom: '1rem' }}>Legal</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <li><Link to="/terms" style={{ textDecoration: 'none', color: 'inherit' }}>Terms and Conditions</Link></li>
            <li><Link to="/privacy" style={{ textDecoration: 'none', color: 'inherit' }}>Privacy Policy</Link></li>
            <li><Link to="/cookies" style={{ textDecoration: 'none', color: 'inherit' }}>Cookie Policy</Link></li>
          </ul>
        </div>

      </div>

      <div className="container" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '2rem', textAlign: 'center' }}>
        <p>&copy; {new Date().getFullYear()} ClauseWise. All rights reserved.</p>
        <p style={{ marginTop: '0.5rem' }}>Empowering consumers with mathematical insurance risk models.</p>
      </div>
    </footer>
  );
}
