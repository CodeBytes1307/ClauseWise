import React, { useEffect } from 'react';

export default function Cookies() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="container" style={{ padding: '4rem 1.5rem', maxWidth: '800px', lineHeight: '1.7' }}>
      <h1 className="heading-lg" style={{ marginBottom: '0.5rem', textAlign: 'center' }}>COOKIE POLICY</h1>
      <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '3rem' }}>
        <strong>Insurance Policy Decoder</strong><br />
        Effective Date: April 11, 2026<br />
        Last Updated: April 11, 2026
      </p>

      <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '2rem 0' }} />

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>1. What Are Cookies</h2>
        <p>Cookies are small text files placed on your device when you visit a website. They help the website remember information about your visit such as your language preference, login status, and settings — making your next visit easier and the Platform more useful to you.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>2. How We Use Cookies</h2>
        <p>We use cookies sparingly and only where necessary. Given the sensitive nature of the information users interact with on our Platform, we are committed to minimal data collection — and this extends to cookies.</p>
        <p style={{ marginTop: '1rem' }}>We use cookies for three purposes only:</p>
        
        <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.5rem' }}>2.1 Strictly Necessary Cookies</h3>
            <p>These are essential for the Platform to function. They enable core features such as:</p>
            <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
              <li>Keeping you logged in during your session</li>
              <li>Remembering your language preference (English/Hindi)</li>
              <li>Maintaining security of your authenticated session</li>
              <li>Processing payments for paid services</li>
            </ul>
            <p style={{ marginTop: '0.5rem' }}>These cookies cannot be disabled without breaking core Platform functionality.</p>
          </div>

          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.5rem' }}>2.2 Functional Cookies</h3>
            <p>These improve your experience by remembering your preferences:</p>
            <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
              <li>Remembering your insurance type selection</li>
              <li>Saving your last used feature (analyse/compare/recommend)</li>
              <li>Storing your beginner/expert mode preference</li>
            </ul>
            <p style={{ marginTop: '0.5rem' }}>You can disable these without affecting Platform security, though some features may not work as expected.</p>
          </div>

          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '0.5rem' }}>2.3 Analytics Cookies</h3>
            <p>We use minimal, privacy-friendly analytics to understand how users interact with the Platform so we can improve it. These cookies:</p>
            <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
              <li>Count total visitors and page views</li>
              <li>Track which features are most used</li>
              <li>Measure session duration</li>
            </ul>
            <p style={{ marginTop: '0.5rem' }}><strong>We do NOT use analytics cookies to track you personally. All analytics data is aggregated and anonymised.</strong></p>
          </div>
        </div>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>3. What We Do NOT Use Cookies For</h2>
        <p>We want to be transparent about what we do not do:</p>
        <ul style={{ paddingLeft: '1.5rem', marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <li>We do NOT use advertising or tracking cookies</li>
          <li>We do NOT use cookies to build profiles for targeted advertising</li>
          <li>We do NOT share cookie data with insurance companies or third-party advertisers</li>
          <li>We do NOT use third-party tracking pixels or social media tracking cookies</li>
          <li>We do NOT use cookies to identify you to external parties</li>
        </ul>
        <p style={{ marginTop: '1rem' }}>This is consistent with our core principle: we are on your side, not on the side of advertisers or insurers.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>4. Cookie Details</h2>
        <div style={{ overflowX: 'auto', marginTop: '1.5rem' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid var(--border-color)' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-primary)' }}>
                <th style={{ padding: '0.75rem', border: '1px solid var(--border-color)', textAlign: 'left' }}>Cookie Name</th>
                <th style={{ padding: '0.75rem', border: '1px solid var(--border-color)', textAlign: 'left' }}>Type</th>
                <th style={{ padding: '0.75rem', border: '1px solid var(--border-color)', textAlign: 'left' }}>Purpose</th>
                <th style={{ padding: '0.75rem', border: '1px solid var(--border-color)', textAlign: 'left' }}>Duration</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)', fontFamily: 'monospace' }}>cw_session</td>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Strictly Necessary</td>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Maintains your login session</td>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Persistent / Local Storage</td>
              </tr>
              <tr>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)', fontFamily: 'monospace' }}>lang_pref</td>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Functional</td>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Remembers your language choice</td>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>1 year</td>
              </tr>
              <tr>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)', fontFamily: 'monospace' }}>mode_pref</td>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Functional</td>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Remembers beginner/expert mode</td>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>1 year</td>
              </tr>
              <tr>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)', fontFamily: 'monospace' }}>_analytics</td>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Analytics</td>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Anonymised usage tracking</td>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>90 days</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>5. Managing Your Cookie Preferences</h2>
        <p><strong>5.1</strong> You can control cookies through your browser settings. Most browsers allow you to:</p>
        <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
          <li>View cookies currently stored on your device</li>
          <li>Delete cookies at any time</li>
          <li>Block cookies from specific websites</li>
          <li>Block all third-party cookies</li>
        </ul>
        <p style={{ marginTop: '1rem' }}><strong>5.2</strong> To manage cookies in your browser, refer to your browser's help documentation:</p>
        <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
          <li>Google Chrome: Settings &gt; Privacy and Security &gt; Cookies</li>
          <li>Mozilla Firefox: Settings &gt; Privacy &amp; Security &gt; Cookies</li>
          <li>Safari: Preferences &gt; Privacy &gt; Cookies</li>
          <li>Microsoft Edge: Settings &gt; Cookies and Site Permissions</li>
        </ul>
        <p style={{ marginTop: '1rem' }}><strong>5.3</strong> Please note that disabling strictly necessary cookies will prevent you from logging in and using authenticated features of the Platform.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>6. Third-Party Cookies</h2>
        <p>Our Platform may include a payment gateway for paid services. This third-party payment provider may place their own cookies on your device solely for the purpose of processing your payment securely. We do not control these cookies. Please refer to the payment provider's own privacy and cookie policy for details.</p>
        <p style={{ marginTop: '1rem' }}>We do not embed social media plugins, advertising networks, or external tracking tools that would place third-party cookies on your device.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>7. Changes to This Cookie Policy</h2>
        <p>We may update this Cookie Policy as our Platform evolves. Any changes will be posted on this page with an updated effective date. We will notify you of material changes through a notice on the Platform.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>8. Contact</h2>
        <p>For questions about our use of cookies:</p>
        <p style={{ marginTop: '0.5rem' }}>
          <strong>Insurance Policy Decoder | Team Ctrl + Alt + F4</strong><br />
          Cummins College of Engineering, Pune, Maharashtra, India<br />
          <a href="mailto:ctrl.alt.f4.67@gmail.com" style={{ color: 'var(--primary-color)' }}>ctrl.alt.f4.67@gmail.com</a>
        </p>
      </section>
    </div>
  );
}
