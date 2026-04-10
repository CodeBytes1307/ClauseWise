import { useState } from 'react';
import { Layers, FilePlus } from 'lucide-react';

export default function Compare({ isAuthenticated }) {
  const [insuranceType, setInsuranceType] = useState('Mediclaim');
  const [files, setFiles] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState(null);

  const handleFileUpload = (e) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  const processFiles = () => {
    if (files.length < 2) return;
    setIsProcessing(true);
    
    setTimeout(() => {
      setResult([
        {
          insurer: "HDFC Optima Restore",
          premium: "₹ 18,500/yr",
          score: 82,
          copay: "0%",
          caps: "No Limit",
          restore: "Yes, 100%",
          recommended: true
        },
        {
          insurer: "Care Advantage",
          premium: "₹ 15,200/yr",
          score: 65,
          copay: "10%",
          caps: "₹ 5000/day",
          restore: "No",
          recommended: false
        }
      ]);
      setIsProcessing(false);
    }, 2000);
  };

  return (
    <div className="container" style={{ marginTop: '2rem' }}>
      <h1 className="heading-lg" style={{ marginBottom: '0.5rem' }}>Compare Policies</h1>
      <p className="text-body" style={{ marginBottom: '1.5rem' }}>Upload 2-3 policies to see our formula engine compare them side-by-side.</p>
      
      <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem', justifyContent: 'center' }}>
        <span className="label-text">Select Policy Category:</span>
        <select 
          className="input-field" 
          style={{ width: 'auto', padding: '0.5rem', marginTop: 0 }}
          value={insuranceType}
          onChange={(e) => setInsuranceType(e.target.value)}
        >
          <option value="Mediclaim">Health / Mediclaim</option>
          <option value="Life">Life Insurance</option>
          <option value="Car">Auto / Car</option>
          <option value="Home">Home Insurance</option>
          <option value="Others">Others / Pet</option>
        </select>
      </div>

      {!result && !isProcessing && (
        <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem', maxWidth: '800px', margin: '0 auto', borderStyle: 'dashed', borderWidth: '2px' }}>
          <Layers size={48} color="var(--primary-color)" style={{ margin: '0 auto 1rem auto' }} />
          <h2 className="heading-md">Upload Multiple Policies</h2>
          <p className="text-sm" style={{ marginTop: '0.5rem', marginBottom: '2rem' }}>Select up to 3 PDFs at once.</p>
          <input type="file" accept=".pdf" multiple id="fileUploads" style={{ display: 'none' }} onChange={handleFileUpload} />
          <label htmlFor="fileUploads" className="btn-outline" style={{ display: 'inline-block', marginBottom: '1rem' }}>
            Choose Files
          </label>
          
          {files.length > 0 && (
            <div style={{ marginTop: '1.5rem' }}>
              <p className="text-body" style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Selected files:</p>
              <ul style={{ listStyleType: 'none', padding: 0 }}>
                {files.map((f, i) => <li key={i} className="text-sm"> <FilePlus size={14} style={{ marginRight: '0.5rem' }}/> {f.name}</li>)}
              </ul>
              <button 
                className="btn-primary" 
                style={{ marginTop: '1.5rem' }} 
                onClick={processFiles}
                disabled={files.length < 2}
              >
                {files.length < 2 ? 'Select at least 2 files' : 'Compare Now'}
              </button>
            </div>
          )}
        </div>
      )}

      {isProcessing && (
        <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem', maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ width: '50px', height: '50px', border: '4px solid var(--border-color)', borderTopColor: 'var(--primary-color)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 2rem auto' }}></div>
          <h2 className="heading-md">Aligning Data Matrices</h2>
        </div>
      )}

      {result && (
        <div>
          <div style={{ overflowX: 'auto', paddingBottom: '2rem' }}>
            <div style={{ display: 'flex', gap: '1.5rem', minWidth: '800px' }}>
              
              {/* Feature Labels Column */}
              <div style={{ flex: '0 0 200px', display: 'flex', flexDirection: 'column', paddingTop: '5.5rem' }}>
                 <div className="label-text" style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', height: '60px' }}>Premium</div>
                 <div className="label-text" style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', height: '60px' }}>Risk Score</div>
                 <div className="label-text" style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', height: '60px' }}>Co-Pay</div>
                 <div className="label-text" style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', height: '60px' }}>Room Rent Cap</div>
                 <div className="label-text" style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', height: '60px' }}>Restoration</div>
              </div>

              {/* Policy Columns */}
              {result.map((policy, idx) => (
                <div key={idx} className="card" style={{ flex: 1, padding: 0, position: 'relative', overflow: 'hidden', border: policy.recommended ? '2px solid var(--primary-color)' : '1px solid var(--border-color)' }}>
                  {policy.recommended && (
                    <div style={{ backgroundColor: 'var(--primary-color)', color: 'white', textAlign: 'center', padding: '0.25rem', fontSize: '0.75rem', fontWeight: 600 }}>
                      RECOMMENDED
                    </div>
                  )}
                  <div style={{ padding: '1.5rem', textAlign: 'center', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)', height: policy.recommended ? 'calc(5.5rem - 1.5rem)' : '5.5rem' }}>
                    <h3 style={{ fontSize: '1.125rem', fontWeight: 600 }}>{policy.insurer}</h3>
                  </div>
                  <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', textAlign: 'center', height: '60px' }}>{policy.premium}</div>
                  <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', textAlign: 'center', height: '60px', color: policy.score > 80 ? 'var(--success-color)' : 'var(--warning-color)', fontWeight: 600 }}>{policy.score}/100</div>
                  <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', textAlign: 'center', height: '60px' }}>{policy.copay}</div>
                  <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', textAlign: 'center', height: '60px' }}>{policy.caps}</div>
                  <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', textAlign: 'center', height: '60px' }}>{policy.restore}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ textAlign: 'center', marginTop: '1rem', marginBottom: '4rem' }}>
            <button className="btn-outline" onClick={() => { setResult(null); setFiles([]); }}>Compare New Policies</button>
          </div>
        </div>
      )}
    </div>
  );
}
