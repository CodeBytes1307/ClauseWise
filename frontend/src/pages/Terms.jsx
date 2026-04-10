import React, { useEffect } from 'react';

export default function Terms() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="container" style={{ padding: '4rem 1.5rem', maxWidth: '800px', lineHeight: '1.7' }}>
      <h1 className="heading-lg" style={{ marginBottom: '0.5rem', textAlign: 'center' }}>TERMS AND CONDITIONS</h1>
      <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '3rem' }}>
        <strong>Insurance Policy Decoder</strong><br />
        Effective Date: April 11, 2026<br />
        Last Updated: April 11, 2026
      </p>

      <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '2rem 0' }} />

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>1. Acceptance of Terms</h2>
        <p>By accessing or using the Insurance Policy Decoder platform ("Platform", "we", "us", "our"), you ("User", "you") agree to be bound by these Terms and Conditions ("Terms"). If you do not agree to these Terms, you must not use the Platform.</p>
        <p style={{ marginTop: '1rem' }}>These Terms constitute a legally binding agreement between you and Insurance Policy Decoder, operated by Team Ctrl + Alt + F4, Cummins College of Engineering, Pune, India.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>2. Nature of the Platform</h2>
        <p><strong>2.1</strong> Insurance Policy Decoder is an AI-powered insurance analysis and advisory tool. It provides:</p>
        <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
          <li>Policy decoding and analysis</li>
          <li>Multi-policy comparison</li>
          <li>Insurance recommendations</li>
          <li>Dispute resolution guidance and petition drafting</li>
        </ul>
        <p style={{ marginTop: '1rem' }}><strong>2.2</strong> The Platform is an informational and analytical tool only. It is NOT a licensed insurance broker, insurance agent, financial advisor, or legal practitioner under any applicable Indian law including the Insurance Act, 1938, the Insurance Regulatory and Development Authority of India Act, 1999, or the Advocates Act, 1961.</p>
        <p style={{ marginTop: '1rem' }}><strong>2.3</strong> The Platform does NOT sell, distribute, or underwrite any insurance product. It does NOT receive commissions from any insurance company for any recommendation made on this Platform.</p>
        <p style={{ marginTop: '1rem' }}><strong>2.4</strong> All analysis, risk scores, and recommendations provided are generated using financial formulas, actuarial data, and AI models. They are for informational and decision-support purposes only and do not constitute professional insurance, financial, or legal advice.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>3. User Eligibility</h2>
        <p><strong>3.1</strong> You must be at least 18 years of age to use this Platform.</p>
        <p style={{ marginTop: '0.5rem' }}><strong>3.2</strong> By using this Platform, you represent that all information you provide is accurate, current, and complete.</p>
        <p style={{ marginTop: '0.5rem' }}><strong>3.3</strong> You agree not to use the Platform for any unlawful purpose or in any manner inconsistent with these Terms.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>4. Services Offered</h2>
        <p><strong>4.1 Free Services</strong></p>
        <p>The following services are provided free of charge:</p>
        <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
          <li>Policy PDF analysis and clause extraction</li>
          <li>Risk score generation</li>
          <li>Financial vulnerability assessment</li>
          <li>Multi-policy comparison</li>
          <li>Insurance recommendations</li>
        </ul>
        <p style={{ marginTop: '1rem' }}><strong>4.2 Paid Services</strong></p>
        <p>The following services require payment:</p>
        <ul style={{ paddingLeft: '1.5rem', marginTop: '0.5rem' }}>
          <li>Dispute resolution legal guidance: ₹199 per session</li>
          <li>Formal petition/complaint letter drafting: ₹199 per document</li>
        </ul>
        <p style={{ marginTop: '1rem' }}><strong>4.3</strong> Paid services are subject to separate payment terms displayed at the point of purchase. All payments are non-refundable once a petition or document has been generated and delivered to you.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>5. Disclaimer of Professional Advice</h2>
        <p><strong>5.1</strong> Nothing on this Platform constitutes legal advice, insurance advice, or financial advice as defined under Indian law.</p>
        <p style={{ marginTop: '1rem' }}><strong>5.2</strong> The dispute guidance and petition drafting services are AI-generated informational documents intended to assist you in understanding your rights and options. They do not establish an attorney-client relationship and are not a substitute for advice from a qualified legal professional.</p>
        <p style={{ marginTop: '1rem' }}><strong>5.3</strong> Insurance Policy Decoder strongly recommends that you consult a licensed insurance advisor and/or a qualified legal practitioner before making any final decisions regarding insurance purchase, claim disputes, or legal proceedings.</p>
        <p style={{ marginTop: '1rem' }}><strong>5.4</strong> Risk scores and financial projections on this Platform are based on standard actuarial formulas and publicly available data sources including IRDAI annual reports, NSSO health surveys, and WHO health expenditure benchmarks. These are statistical estimates and not guarantees of actual financial outcomes.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>6. Accuracy of Information</h2>
        <p><strong>6.1</strong> We strive to ensure the accuracy of all analysis generated by the Platform. However, the accuracy of outputs depends on the quality and completeness of the policy document uploaded by you.</p>
        <p style={{ marginTop: '1rem' }}><strong>6.2</strong> We do not warrant that the Platform's analysis is exhaustive, error-free, or suitable for your specific circumstances.</p>
        <p style={{ marginTop: '1rem' }}><strong>6.3</strong> Policy documents uploaded are parsed using AI and NLP tools. In rare cases, extraction errors may occur, particularly with scanned, handwritten, or non-standard format documents.</p>
        <p style={{ marginTop: '1rem' }}><strong>6.4</strong> We are not liable for decisions made by you based on the analysis provided by this Platform.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>7. User Responsibilities</h2>
        <p><strong>7.1</strong> You are solely responsible for the accuracy of documents and information you upload or enter on the Platform.</p>
        <p style={{ marginTop: '1rem' }}><strong>7.2</strong> You must not upload documents that belong to a third party without their explicit consent.</p>
        <p style={{ marginTop: '1rem' }}><strong>7.3</strong> You must not use the Platform to generate false or fraudulent insurance claims or dispute documents.</p>
        <p style={{ marginTop: '1rem' }}><strong>7.4</strong> You must not attempt to reverse-engineer, scrape, or misuse any part of the Platform.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>8. Intellectual Property</h2>
        <p><strong>8.1</strong> All content, software, formulas, scoring models, and interfaces on this Platform are the intellectual property of Insurance Policy Decoder and its creators.</p>
        <p style={{ marginTop: '1rem' }}><strong>8.2</strong> You may not reproduce, distribute, or commercially exploit any part of the Platform without prior written consent.</p>
        <p style={{ marginTop: '1rem' }}><strong>8.3</strong> Policy documents you upload remain your property. You grant us a limited, non-exclusive licence to process these documents solely for the purpose of providing you with the services described.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>9. Limitation of Liability</h2>
        <p><strong>9.1</strong> To the maximum extent permitted by applicable Indian law, Insurance Policy Decoder shall not be liable for any direct, indirect, incidental, special, or consequential damages arising from your use of the Platform.</p>
        <p style={{ marginTop: '1rem' }}><strong>9.2</strong> We are not liable for any loss arising from reliance on AI-generated analysis, financial projections, or dispute guidance provided through the Platform.</p>
        <p style={{ marginTop: '1rem' }}><strong>9.3</strong> Our total liability to you in connection with the Platform shall not exceed the amount paid by you for the specific service in connection with which the claim arises.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>10. Governing Law and Dispute Resolution</h2>
        <p><strong>10.1</strong> These Terms are governed by and construed in accordance with the laws of India.</p>
        <p style={{ marginTop: '1rem' }}><strong>10.2</strong> Any dispute arising out of or in connection with these Terms shall be subject to the exclusive jurisdiction of the courts of Pune, Maharashtra, India.</p>
        <p style={{ marginTop: '1rem' }}><strong>10.3</strong> We encourage resolution of disputes through direct communication before initiating formal proceedings.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>11. Modifications to Terms</h2>
        <p>We reserve the right to modify these Terms at any time. Changes will be effective upon posting to the Platform. Continued use of the Platform after changes are posted constitutes your acceptance of the revised Terms.</p>
      </section>

      <section style={{ marginBottom: '2.5rem' }}>
        <h2 className="heading-md" style={{ marginBottom: '1rem' }}>12. Contact</h2>
        <p>For any questions regarding these Terms, contact us at:</p>
        <p style={{ marginTop: '0.5rem' }}>
          <strong>Insurance Policy Decoder | Team Ctrl + Alt + F4</strong><br />
          Cummins College of Engineering, Pune, Maharashtra, India<br />
          <a href="mailto:ctrl.alt.f4.67@gmail.com" style={{ color: 'var(--primary-color)' }}>ctrl.alt.f4.67@gmail.com</a>
        </p>
      </section>
    </div>
  );
}
