import { useState, useEffect } from 'react';
import { UploadCloud, CheckCircle, AlertTriangle, FileText, X } from 'lucide-react';

function UploadCard({ label, sublabel, required, file, onFile, onClear, inputId }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
        <span className="label-text" style={{ fontWeight: 600 }}>{label}</span>
        {required
          ? <span style={{ fontSize: '0.7rem', background: 'var(--primary-color)', color: '#fff', borderRadius: '4px', padding: '1px 6px' }}>Required</span>
          : <span style={{ fontSize: '0.7rem', background: 'var(--border-color)', color: 'var(--text-secondary)', borderRadius: '4px', padding: '1px 6px' }}>Optional</span>
        }
      </div>
      <p className="text-sm" style={{ color: 'var(--text-secondary)', margin: '0 0 0.4rem 0' }}>{sublabel}</p>
      <input
        type="file"
        accept=".pdf"
        id={inputId}
        style={{ display: 'none' }}
        onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
      />
      {file ? (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.6rem',
          border: '1.5px solid var(--success-color)', borderRadius: '8px',
          padding: '0.65rem 0.9rem', backgroundColor: 'rgba(16,185,129,0.06)',
        }}>
          <FileText size={18} color="var(--success-color)" style={{ flexShrink: 0 }} />
          <span style={{ flex: 1, fontSize: '0.85rem', fontWeight: 500, color: 'var(--success-color)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {file.name}
          </span>
          <button
            onClick={onClear}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', color: 'var(--text-secondary)' }}
            title="Remove file"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.6rem',
            border: '1.5px dashed var(--border-color)', borderRadius: '8px',
            padding: '0.65rem 0.9rem', cursor: 'pointer',
            backgroundColor: 'var(--bg-secondary)',
            transition: 'border-color 0.15s',
          }}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--primary-color)'}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
        >
          <UploadCloud size={18} color="var(--primary-color)" style={{ flexShrink: 0 }} />
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Click to upload PDF</span>
        </label>
      )}
    </div>
  );
}

export default function Analyze({ session }) {
  const [scheduleFile, setScheduleFile] = useState(null);
  const [wordingFile, setWordingFile]   = useState(null);
  const [age, setAge]             = useState('');
  const [city, setCity]           = useState('default');
  const [income, setIncome]       = useState('');
  const [conditions, setConditions] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingStep, setLoadingStep]   = useState(0);
  const [result, setResult]   = useState(null);
  const [formError, setFormError] = useState('');

  // Auto-fill personal details from saved profile
  useEffect(() => {
    if (!session?.access_token) return;
    fetch('/profile', { headers: { Authorization: `Bearer ${session.access_token}` } })
      .then(r => r.ok ? r.json() : null)
      .then(p => {
        if (!p) return;
        if (p.age)                       setAge(String(p.age));
        if (p.city_tier)                 setCity(p.city_tier);
        if (p.annual_income)             setIncome(String(p.annual_income));
        if (p.pre_existing_conditions)   setConditions(p.pre_existing_conditions);
      })
      .catch(() => {});
  }, [session]);

  const processFile = async () => {
    if (!scheduleFile) { setFormError('Please upload your Policy Schedule PDF to continue.'); return; }
    if (!age || Number(age) < 1 || Number(age) > 100) { setFormError('Please enter a valid age.'); return; }
    setFormError('');
    setIsProcessing(true);
    setLoadingStep(0);

    const formData = new FormData();
    formData.append('schedule', scheduleFile);
    if (wordingFile) formData.append('wording', wordingFile);
    formData.append('age', age);
    formData.append('city_tier', city);
    if (income) formData.append('annual_income', income);
    if (conditions.trim()) formData.append('pre_existing_conditions', conditions.trim());

    try {
      setLoadingStep(1);
      const headers = {};
      if (session?.access_token) headers['Authorization'] = `Bearer ${session.access_token}`;
      const response = await fetch('/analyze', { method: 'POST', headers, body: formData });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.detail || 'Failed to analyze policy');
      }

      const data = await response.json();
      setLoadingStep(2);

      const rr = data.policy_summary?.room_rent_limit;
      let capsDisplay = 'No Limit';
      if (rr && rr !== 'No Limit' && rr !== null) {
        const parsed = Number(String(rr).replace(/[^0-9]/g, ''));
        if (parsed > 0) capsDisplay = `₹ ${parsed.toLocaleString('en-IN')}/day`;
      }

      const ca = data.copay_analysis || {};
      setResult({
        insurer:          data.policy_summary?.carrier || data.policy_summary?.policy_name || 'Your Policy',
        premium:          data.policy_summary?.premium_annual
                            ? `₹ ${Number(data.policy_summary.premium_annual).toLocaleString('en-IN')}/yr`
                            : 'See Policy Schedule',
        score:            data.score,
        explicitCopay:    ca.explicitCopayPercent ?? (data.policy_summary?.co_payment ?? 0),
        copayRiskScore:   ca.finalCopayScore ?? 0,
        copayExplainers:  ca.explanation    ?? [],
        caps:             capsDisplay,
        outOfPocket:      data.oop_5yr_formatted || 'N/A',
        covered:          data.strengths   || [],
        redFlags:         data.red_flags   || [],
        riskLevel:        data.risk_level,
      });
    } catch (error) {
      alert(`Error: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setResult(null);
    setScheduleFile(null);
    setWordingFile(null);
    setAge(''); setCity('default'); setIncome(''); setConditions('');
    setFormError('');
  };

  // ─── Loading ──────────────────────────────────────────────────────────────
  if (isProcessing) {
    const steps = [
      'Reading your policy documents...',
      'Running 13 financial risk formulas...',
      'Generating your personalised scorecard...',
    ];
    return (
      <div className="container" style={{ maxWidth: '700px', marginTop: '4rem', textAlign: 'center' }}>
        <div style={{ width: '56px', height: '56px', border: '4px solid var(--border-color)', borderTopColor: 'var(--primary-color)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 2rem auto' }} />
        <style>{`@keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}`}</style>
        <h2 className="heading-md">Analyzing Your Policy</h2>
        <p className="text-body" style={{ marginTop: '0.5rem', color: 'var(--text-secondary)' }}>
          {steps[loadingStep] || steps[0]}
        </p>
      </div>
    );
  }

  // ─── Results ──────────────────────────────────────────────────────────────
  if (result) {
    const scoreColor = result.score >= 65 ? 'var(--danger-color)' : result.score >= 40 ? 'var(--warning-color)' : 'var(--success-color)';
    return (
      <div className="container" style={{ maxWidth: '1000px', marginTop: '2rem' }}>
        {/* Top Banner */}
        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', backgroundColor: 'var(--bg-secondary)' }}>
          <div>
            <p className="text-sm">Analyzed Plan</p>
            <h2 className="heading-md" style={{ color: 'var(--primary-color)' }}>{result.insurer}</h2>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p className="text-sm">Annual Premium</p>
            <h3 className="heading-md">{result.premium}</h3>
          </div>
        </div>

        {/* Core Tiles */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
          <div className="card" style={{ textAlign: 'center' }}>
            <p className="text-sm">Risk Score</p>
            <h2 className="heading-xl" style={{ color: scoreColor }}>{result.score}/100</h2>
            <p className="text-sm" style={{ fontSize: '0.75rem', marginTop: '0.35rem', color: 'var(--text-secondary)' }}>Lower the score, the better</p>
          </div>
          <div className="card" style={{ textAlign: 'center' }}>
            <p className="text-sm">Expected Out-of-Pocket</p>
            <h2 className="heading-lg" style={{ color: 'var(--warning-color)', marginTop: '0.5rem' }}>{result.outOfPocket}</h2>
            <p className="text-sm" style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>Over 5 years</p>
          </div>
          <div className="card" style={{ textAlign: 'center' }}>
            <p className="text-sm">Co-pay Risk</p>
            <h2 className="heading-lg" style={{
              marginTop: '0.5rem',
              color: result.copayRiskScore > 50  ? 'var(--danger-color)'
                   : result.copayRiskScore > 25  ? 'var(--warning-color)'
                   : 'var(--success-color)'
            }}>
              {result.copayRiskScore < 10
                ? Number(result.copayRiskScore).toFixed(1)
                : Math.round(result.copayRiskScore)}
            </h2>
            <p className="text-sm" style={{ fontSize: '0.72rem', marginTop: '0.2rem', fontWeight: 600,
              color: result.copayRiskScore > 50  ? 'var(--danger-color)'
                   : result.copayRiskScore > 25  ? 'var(--warning-color)'
                   : 'var(--success-color)'
            }}>
              {result.copayRiskScore <= 10  ? '0–10'
                : result.copayRiskScore <= 25 ? '11–25'
                : result.copayRiskScore <= 50 ? '26–50'
                : result.copayRiskScore <= 75 ? '51–75'
                : '76–100'}
            </p>
            <p className="text-sm" style={{ fontSize: '0.72rem', marginTop: '0.15rem', color: 'var(--text-secondary)' }}>
              {result.copayRiskScore <= 10  ? 'Minimal out-of-pocket risk'
                : result.copayRiskScore <= 25 ? 'Low hidden co-pay exposure'
                : result.copayRiskScore <= 50 ? 'Moderate cost-sharing risk'
                : result.copayRiskScore <= 75 ? 'High co-pay burden possible'
                : 'Severe out-of-pocket liability'}
            </p>
          </div>
          <div className="card" style={{ textAlign: 'center' }}>
            <p className="text-sm">Room Rent Cap</p>
            <h2 className="heading-lg" style={{ marginTop: '0.5rem' }}>{result.caps}</h2>
          </div>
        </div>

        {/* Strengths vs Red Flags */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div className="card" style={{ borderTop: '4px solid var(--success-color)' }}>
            <h3 className="heading-md" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <CheckCircle color="var(--success-color)" /> What's Working For You
            </h3>
            <ul style={{ listStyleType: 'none', padding: 0, margin: 0 }}>
              {result.covered.length > 0
                ? result.covered.map((item, idx) => (
                    <li key={idx} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>• {item}</li>
                  ))
                : <li style={{ color: 'var(--text-secondary)' }}>No notable strengths found.</li>}
            </ul>
          </div>
          <div className="card" style={{ borderTop: '4px solid var(--danger-color)' }}>
            <h3 className="heading-md" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <AlertTriangle color="var(--danger-color)" /> Watch Out For These
            </h3>
            <ul style={{ listStyleType: 'none', padding: 0, margin: 0 }}>
              {result.redFlags.length > 0
                ? result.redFlags.map((item, idx) => (
                    <li key={idx} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>• {item}</li>
                  ))
                : <li style={{ color: 'var(--text-secondary)' }}>No major red flags found.</li>}
            </ul>
          </div>
        </div>

        {/* Verdict */}
        <div className="card" style={{ marginTop: '1.5rem', borderLeft: `6px solid ${scoreColor}`, backgroundColor: 'var(--bg-secondary)' }}>
          <h3 className="heading-md" style={{ marginBottom: '0.5rem', color: scoreColor }}>
            {result.score >= 65 ? 'Verdict: Do Not Buy This Policy'
              : result.score >= 40 ? 'Verdict: Proceed With Caution'
              : 'Verdict: Good Policy — Recommended'}
          </h3>
          <p className="text-body">
            {result.score >= 65
              ? `This policy carries a high risk score of ${result.score}/100. Significant gaps could leave you severely underinsured when it matters most. We strongly recommend exploring alternatives.`
              : result.score >= 40
              ? `This policy has a moderate risk score of ${result.score}/100. Some clauses may expose you to unexpected costs. Review the red flags carefully before committing.`
              : `This policy scores ${result.score}/100 — strong consumer-friendly terms. It is suitable for purchase. Read all exclusions before signing.`}
          </p>
        </div>

        <div style={{ textAlign: 'center', marginTop: '2rem', marginBottom: '4rem' }}>
          <button className="btn-outline" onClick={reset}>Analyze Another Policy</button>
        </div>
      </div>
    );
  }

  // ─── Input Form ───────────────────────────────────────────────────────────
  return (
    <div className="container" style={{ maxWidth: '700px', marginTop: '2rem' }}>
      <h1 className="heading-lg" style={{ marginBottom: '0.25rem' }}>Analyze Your Policy</h1>
      <p className="text-body" style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>
        Upload your policy documents and answer a few quick questions.
      </p>

      {/* Document Upload Section */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 className="heading-md" style={{ marginBottom: '0.4rem', color: 'var(--primary-color)' }}>Upload Policy Documents</h3>
        <p className="text-sm" style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
          Upload both for the most accurate analysis.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <UploadCard
            label="Policy Schedule"
            sublabel="Your personalised 2–4 page document with your name, policy number, sum insured, and premium. Emailed to you when the policy was issued."
            required={true}
            file={scheduleFile}
            onFile={setScheduleFile}
            onClear={() => setScheduleFile(null)}
            inputId="scheduleUpload"
          />
          <UploadCard
            label="Policy Wording"
            sublabel="The 60–100 page terms & conditions booklet. Contains clause details: waiting periods, room rent rules, exclusions, and more."
            required={false}
            file={wordingFile}
            onFile={setWordingFile}
            onClear={() => setWordingFile(null)}
            inputId="wordingUpload"
          />
        </div>

        {/* Helper note */}
        <div style={{ marginTop: '1rem', padding: '0.65rem 0.9rem', backgroundColor: 'var(--bg-secondary)', borderRadius: '8px', borderLeft: '3px solid var(--primary-color)' }}>
          <p className="text-sm" style={{ color: 'var(--text-secondary)', margin: 0 }}>
            <strong>Not sure which is which?</strong> The Schedule has your name on it and is usually 2–4 pages. The Wording is a thick booklet — same for all customers of that plan.
          </p>
        </div>
      </div>

      {/* Personal Details */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 className="heading-md" style={{ marginBottom: '0.4rem', color: 'var(--primary-color)' }}>About You</h3>
        <p className="text-sm" style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
          Helps us personalise the risk analysis for your income level and location.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
            <label className="label-text" style={{ fontWeight: 600 }}>Your Age <span style={{ color: 'var(--danger-color)' }}>*</span></label>
            <input
              type="number" className="input-field" style={{ marginTop: 0 }}
              placeholder="e.g. 32" min={1} max={100}
              value={age} onChange={(e) => setAge(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
            <label className="label-text" style={{ fontWeight: 600 }}>City / Location <span style={{ color: 'var(--danger-color)' }}>*</span></label>
            <select className="input-field" style={{ marginTop: 0 }} value={city} onChange={(e) => setCity(e.target.value)}>
              <option value="Tier 1">Metro (Mumbai, Delhi, Bangalore, etc.)</option>
              <option value="Tier 2">Mid-size city (Pune, Jaipur, Lucknow, etc.)</option>
              <option value="Tier 3">Small city or town</option>
              <option value="default">Not sure</option>
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
            <label className="label-text" style={{ fontWeight: 600 }}>Annual Household Income (₹)</label>
            <p className="text-sm" style={{ color: 'var(--text-secondary)', margin: '0 0 0.2rem 0' }}>Optional — used to assess if co-pay is financially catastrophic for you</p>
            <input
              type="number" className="input-field" style={{ marginTop: 0 }}
              placeholder="e.g. 600000" min={0}
              value={income} onChange={(e) => setIncome(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
            <label className="label-text" style={{ fontWeight: 600 }}>Pre-existing Conditions</label>
            <p className="text-sm" style={{ color: 'var(--text-secondary)', margin: '0 0 0.2rem 0' }}>Optional — flags waiting period risks relevant to you</p>
            <input
              type="text" className="input-field" style={{ marginTop: 0 }}
              placeholder="e.g. Type 2 diabetes, high BP"
              value={conditions} onChange={(e) => setConditions(e.target.value)}
            />
          </div>

        </div>
      </div>

      {formError && (
        <div style={{ backgroundColor: '#FEF2F2', border: '1px solid var(--danger-color)', borderRadius: '8px', padding: '0.75rem 1rem', marginBottom: '1rem', color: 'var(--danger-color)' }}>
          {formError}
        </div>
      )}

      <button
        className="btn-primary"
        style={{ width: '100%', justifyContent: 'center', padding: '0.875rem', fontSize: '1rem', marginBottom: '4rem' }}
        onClick={processFile}
      >
        Analyze My Policy
      </button>
    </div>
  );
}
