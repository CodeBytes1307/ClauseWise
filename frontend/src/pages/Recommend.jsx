import { useState } from 'react';
import { Layers, ChevronRight } from 'lucide-react';

export default function Recommend({ isAuthenticated }) {
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState(null);

  const [formData, setFormData] = useState({
    insuranceType: 'Mediclaim',
    age: '',
    city: 'Tier 1 (Metro)',
    conditions: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const response = await fetch('/recommend', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          age: parseInt(formData.age),
          city: formData.city,
          conditions: formData.conditions
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch recommendations');
      }

      const data = await response.json();
      
      // Map API response to UI results
      // data.recommendations is a list of objects from Gemini
      setResults(data.recommendations.map(r => ({
        insurer: r.name || r.carrier,
        desc: r.reason || r.key_benefit,
        price: r.price_estimate || "Standard",
        link: r.url || "#"
      })));
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      alert('Error fetching recommendations. Please check if the backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container" style={{ marginTop: '2rem' }}>
      <h1 className="heading-lg" style={{ marginBottom: '0.5rem' }}>Help Me Choose</h1>
      <p className="text-body" style={{ marginBottom: '2rem' }}>Let our engine search the open market to find the best policy for your exact needs.</p>
      
      {!isLoading && !results && (
        <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <label className="label-text">Select Policy Category</label>
              <select 
                className="input-field"
                value={formData.insuranceType}
                onChange={e => setFormData({...formData, insuranceType: e.target.value})}
              >
                <option value="Mediclaim">Health / Mediclaim</option>
                <option value="Life">Life Insurance</option>
                <option value="Car">Auto / Car</option>
                <option value="Home">Home Insurance</option>
                <option value="Others">Others / Pet</option>
              </select>
            </div>

            <div>
              <label className="label-text">Your Age</label>
              <input 
                type="number" 
                className="input-field" 
                value={formData.age}
                onChange={e => setFormData({...formData, age: e.target.value})}
                required 
                placeholder="e.g. 35"
              />
            </div>
            
            <div>
              <label className="label-text">Hospitalization City Category</label>
              <select 
                className="input-field"
                value={formData.city}
                onChange={e => setFormData({...formData, city: e.target.value})}
              >
                <option value="Tier 1 (Metro)">Tier 1 (Delhi, Mumbai, Bengaluru, etc)</option>
                <option value="Tier 2">Tier 2</option>
                <option value="Tier 3">Tier 3 / Rural</option>
              </select>
            </div>

            <div>
              <label className="label-text">Pre-existing Conditions (Optional)</label>
              <textarea 
                className="input-field" 
                rows="3" 
                value={formData.conditions}
                onChange={e => setFormData({...formData, conditions: e.target.value})}
                placeholder="e.g. Diabetes, Hypertension..."
              ></textarea>
            </div>

            <button type="submit" className="btn-primary" style={{ marginTop: '1rem' }}>
              Search Policies <ChevronRight size={20} />
            </button>
          </form>
        </div>
      )}

      {isLoading && (
        <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem', maxWidth: '600px', margin: '0 auto' }}>
          <Layers size={48} color="var(--primary-color)" style={{ animation: 'bounce 1s infinite', margin: '0 auto 2rem auto' }} />
          <style>{`@keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }`}</style>
          <h2 className="heading-md">Scanning the Market</h2>
          <p className="text-body" style={{ marginTop: '0.5rem' }}>Finding the best fit..</p>
        </div>
      )}

      {results && (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h2 className="heading-md" style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Top Recommendations</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {results.map((r, i) => (
              <div key={i} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '2rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: 'var(--primary-color)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.875rem', fontWeight: 600 }}>
                      {i + 1}
                    </div>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>{r.insurer}</h3>
                  </div>
                  <p className="text-body" style={{ fontSize: '0.875rem' }}>{r.desc}</p>
                  {r.link && r.link !== "#" && (
                    <a 
                      href={r.link} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      style={{ 
                        display: 'inline-block', 
                        marginTop: '0.75rem', 
                        fontSize: '0.85rem', 
                        color: 'var(--primary-color)', 
                        fontWeight: 600,
                        textDecoration: 'none'
                      }}
                    >
                      View Policy Detail →
                    </a>
                  )}
                </div>
                <div style={{ textAlign: 'right', minWidth: '150px' }}>
                  <p className="text-sm">Estimated Premium</p>
                  <p style={{ fontWeight: 600, color: 'var(--primary-color)', marginTop: '0.25rem' }}>{r.price}</p>
                </div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '3rem', marginBottom: '4rem' }}>
            <button className="btn-outline" onClick={() => { setResults(null); setFormData({age: '', city: 'Tier 1 (Metro)', conditions: ''}); }}>Start Over</button>
          </div>
        </div>
      )}
    </div>
  );
}
