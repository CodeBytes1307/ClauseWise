import React, { useEffect } from 'react';

export default function Privacy() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="container" style={{ padding: '4rem 1.5rem', maxWidth: '800px', lineHeight: '1.7' }}>
      <h1 className="heading-lg" style={{ marginBottom: '0.5rem', textAlign: 'center' }}>PRIVACY POLICY</h1>
      <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '3rem' }}>
        <strong>Insurance Policy Decoder</strong><br />
        Effective Date: April 11, 2026<br />
        Last Updated: April 11, 2026
      </p>

      <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '2rem 0' }} />

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>1. Introduction</h2>
        <p>Insurance Policy Decoder ("we", "us", "our") is committed to protecting your personal data. This Privacy Policy explains how we collect, use, store, and protect your information when you use our Platform.</p>
        <p style={{ marginTop: '1rem' }}>This Policy is compliant with the Digital Personal Data Protection Act, 2023 (DPDP Act) and the Digital Personal Data Protection Rules, 2025, as notified by the Ministry of Electronics and Information Technology, Government of India on November 13, 2025.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>2. Our Privacy Principles</h2>
        <p>We are built on a foundation of neutrality and trust. This extends to how we handle your data:</p>
        <ul style={{ paddingLeft: '1.5rem', marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <li><strong>We do not sell your personal data</strong> to any third party, including insurance companies, agents, or brokers.</li>
          <li><strong>We do not share your data</strong> with insurance companies for marketing or solicitation purposes.</li>
          <li><strong>We do not use your data</strong> to generate leads for commission-based insurance sales.</li>
          <li><strong>We collect the minimum data necessary</strong> to provide you with the services you request. Nothing more.</li>
        </ul>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>3. Data We Collect</h2>
        <p><strong>3.1 Data you provide directly:</strong></p>
        <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
          <li>Name (optional)</li>
          <li>Email address or phone number (for authentication only)</li>
          <li>Age range</li>
          <li>Annual income range</li>
          <li>City of residence</li>
          <li>Self-reported health conditions (checkbox format, not medical records)</li>
          <li>Number of dependents</li>
          <li>Policy renewal dates (if you choose to save them)</li>
        </ul>
        <p style={{ marginTop: '1rem' }}><strong>3.2 Data from documents you upload:</strong></p>
        <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
          <li>Text extracted from insurance policy PDFs you upload for analysis</li>
          <li>Text from claim rejection letters (if uploaded for dispute assistance)</li>
        </ul>
        <p style={{ marginTop: '1rem' }}><strong>3.3 Data collected automatically:</strong></p>
        <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
          <li>Basic usage data (pages visited, features used)</li>
          <li>Device type and browser type</li>
          <li>Session duration</li>
          <li>Language preference</li>
        </ul>
        <p style={{ marginTop: '1rem' }}><strong>3.4 Data we do NOT collect:</strong></p>
        <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
          <li>Aadhaar number</li>
          <li>PAN number</li>
          <li>Bank account or financial account details</li>
          <li>Actual medical records or health reports</li>
          <li>Government-issued identity documents</li>
          <li>Precise location data</li>
        </ul>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>4. How We Use Your Data</h2>
        <p>We use your data only for the following purposes:</p>
        <div style={{ overflowX: 'auto', marginTop: '1.5rem' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid var(--border-color)' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-primary)' }}>
                <th style={{ padding: '0.75rem', border: '1px solid var(--border-color)', textAlign: 'left' }}>Purpose</th>
                <th style={{ padding: '0.75rem', border: '1px solid var(--border-color)', textAlign: 'left' }}>Legal Basis</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Providing policy analysis and risk scoring</td>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Your consent + performance of service</td>
              </tr>
              <tr>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Generating personalised financial vulnerability score</td>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Your consent</td>
              </tr>
              <tr>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Comparing multiple insurance policies</td>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Your consent</td>
              </tr>
              <tr>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Providing insurance recommendations</td>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Your consent</td>
              </tr>
              <tr>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Generating dispute guidance and petition documents</td>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Your consent + performance of paid service</td>
              </tr>
              <tr>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Sending policy renewal reminders</td>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Your explicit opt-in consent</td>
              </tr>
              <tr>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Improving our analytical models</td>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Anonymised, aggregated data only</td>
              </tr>
              <tr>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Responding to your queries or complaints</td>
                <td style={{ padding: '0.75rem', border: '1px solid var(--border-color)' }}>Legitimate use</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p style={{ marginTop: '1rem', fontStyle: 'italic' }}>We will never use your data for purposes beyond what is stated above without obtaining fresh, specific consent from you.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>5. Document Processing</h2>
        <p><strong>5.1</strong> Policy PDFs and other documents you upload are processed in-session using our AI extraction pipeline.</p>
        <p style={{ marginTop: '1rem' }}><strong>5.2</strong> Documents are not permanently stored on our servers unless you explicitly create a profile and opt in to saving your history.</p>
        <p style={{ marginTop: '1rem' }}><strong>5.3</strong> If you opt in to saving your policy history, your documents are stored in encrypted form and are accessible only to you through your authenticated account.</p>
        <p style={{ marginTop: '1rem' }}><strong>5.4</strong> We do not read, use, or share the contents of your uploaded documents for any purpose other than providing you with the specific service you requested.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>6. Data Sharing</h2>
        <p><strong>6.1</strong> We do not sell your personal data.</p>
        <p style={{ marginTop: '1rem' }}><strong>6.2</strong> We do not share your personal data with insurance companies or their agents.</p>
        <p style={{ marginTop: '1rem' }}><strong>6.3</strong> We may share limited data with trusted technology service providers (such as cloud infrastructure and payment processors) solely to operate the Platform. These providers are contractually bound to process your data only as instructed by us and in compliance with applicable law.</p>
        <p style={{ marginTop: '1rem' }}><strong>6.4</strong> We may disclose your data if required to do so by law, court order, or a competent government authority.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>7. Your Rights Under the DPDP Act, 2023</h2>
        <p>As a Data Principal under the Digital Personal Data Protection Act, 2023, you have the following rights:</p>
        <ul style={{ paddingLeft: '1.5rem', marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <li><strong>Right to Access:</strong> Request a copy of the personal data we hold about you.</li>
          <li><strong>Right to Correction:</strong> Request correction of inaccurate or incomplete personal data.</li>
          <li><strong>Right to Erasure:</strong> Request deletion of your personal data when it is no longer necessary for the purpose it was collected.</li>
          <li><strong>Right to Withdraw Consent:</strong> Withdraw your consent to data processing at any time. Withdrawal does not affect the lawfulness of processing before withdrawal.</li>
          <li><strong>Right to Grievance Redressal:</strong> File a complaint with us or with the Data Protection Board of India if you believe your data has been mishandled.</li>
          <li><strong>Right to Nomination:</strong> Nominate a representative to exercise your data rights on your behalf.</li>
        </ul>
        <p style={{ marginTop: '1.5rem' }}>To exercise any of these rights, contact us at <a href="mailto:ctrl.alt.f4.67@gmail.com" style={{ color: 'var(--primary-color)' }}>ctrl.alt.f4.67@gmail.com</a>. We will respond within a reasonable time and in any case within the timelines prescribed by applicable law.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>8. Data Security</h2>
        <p><strong>8.1</strong> We implement industry-standard security measures including:</p>
        <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
          <li>Encryption of data in transit (TLS/SSL)</li>
          <li>Encryption of stored data</li>
          <li>Access controls and authentication</li>
          <li>Regular security reviews</li>
        </ul>
        <p style={{ marginTop: '1rem' }}><strong>8.2</strong> In the event of a personal data breach, we will notify you and report to the Data Protection Board of India as required under the DPDP Act, without undue delay.</p>
        <p style={{ marginTop: '1rem' }}><strong>8.3</strong> While we take all reasonable precautions, no system is completely secure. You use the Platform at your own risk with respect to the security of data transmitted over the internet.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>9. Data Retention</h2>
        <p><strong>9.1</strong> Session data (uploaded documents not saved to profile) is deleted at the end of your session.</p>
        <p style={{ marginTop: '1rem' }}><strong>9.2</strong> Profile data (if you create an account) is retained for as long as your account remains active or until you request deletion.</p>
        <p style={{ marginTop: '1rem' }}><strong>9.3</strong> Anonymised, aggregated analytical data may be retained indefinitely for platform improvement purposes.</p>
        <p style={{ marginTop: '1rem' }}><strong>9.4</strong> Upon account deletion, all personal data associated with your account will be permanently deleted within 30 days.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>10. Children's Data</h2>
        <p>Our Platform is not intended for use by individuals under the age of 18. We do not knowingly collect personal data from minors. If you believe a minor has provided us with personal data, please contact us immediately and we will delete it.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>11. Changes to This Policy</h2>
        <p>We may update this Privacy Policy from time to time. We will notify you of material changes by displaying a prominent notice on the Platform. Continued use of the Platform after notification constitutes acceptance of the revised Policy.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>12. Contact and Grievance Redressal</h2>
        <p>For privacy concerns, data requests, or complaints:</p>
        <p style={{ marginTop: '0.5rem' }}>
          <strong>Insurance Policy Decoder | Team Ctrl + Alt + F4</strong><br />
          Cummins College of Engineering, Pune, Maharashtra, India<br />
          <a href="mailto:ctrl.alt.f4.67@gmail.com" style={{ color: 'var(--primary-color)' }}>ctrl.alt.f4.67@gmail.com</a>
        </p>
        <p style={{ marginTop: '1rem' }}>If you are not satisfied with our response, you may file a complaint with the <strong>Data Protection Board of India</strong> as provided under the DPDP Act, 2023.</p>
      </section>
    </div>
  );
}
