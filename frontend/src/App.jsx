import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LoginModal from './components/LoginModal';
import InsuranceTypeModal from './components/InsuranceTypeModal';
import Home from './pages/Home';
import Login from './pages/Login';
import Analyze from './pages/Analyze';
import Compare from './pages/Compare';
import Recommend from './pages/Recommend';
import Dispute from './pages/Dispute';
import History from './pages/History';
import AboutUs from './pages/AboutUs';
import OurStory from './pages/OurStory';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import Cookies from './pages/Cookies';
import { getSession, signOut, handleOAuthCallback } from './lib/auth';

function App() {
  const [theme, setTheme] = useState('light');
  const [session, setSession] = useState(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isInsuranceModalOpen, setIsInsuranceModalOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // On mount: handle Google OAuth redirect first, then fall back to localStorage
  useEffect(() => {
    const init = async () => {
      const oauthSession = await handleOAuthCallback();
      if (oauthSession) {
        setSession(oauthSession);
      } else {
        setSession(getSession());
      }
    };
    init();
  }, []);

  const isAuthenticated = !!session;

  const handleSignOut = async () => {
    await signOut();
    setSession(null);
  };

  // Called by LoginModal / Login page after successful sign-in
  const handleSessionChange = (newSession) => {
    setSession(newSession);
  };

  return (
    <Router>
      <div className="page-wrapper">
        <Navbar
          theme={theme}
          toggleTheme={() => setTheme(t => t === 'light' ? 'dark' : 'light')}
          isAuthenticated={isAuthenticated}
          session={session}
          onSignOut={handleSignOut}
          openLoginModal={() => setIsLoginModalOpen(true)}
          openInsuranceModal={() => setIsInsuranceModalOpen(true)}
        />
        <LoginModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          onSessionChange={handleSessionChange}
        />
        <InsuranceTypeModal
          isOpen={isInsuranceModalOpen}
          onClose={() => setIsInsuranceModalOpen(false)}
        />
        <main className="main-content">
          <Routes>
            <Route path="/"          element={<Home isAuthenticated={isAuthenticated} openInsuranceModal={() => setIsInsuranceModalOpen(true)} openLoginModal={() => setIsLoginModalOpen(true)} />} />
            <Route path="/login"     element={<Login onSessionChange={handleSessionChange} />} />
            <Route path="/analyze"   element={<Analyze session={session} openLoginModal={() => setIsLoginModalOpen(true)} />} />
            <Route path="/compare"   element={<Compare isAuthenticated={isAuthenticated} />} />
            <Route path="/recommend" element={<Recommend isAuthenticated={isAuthenticated} />} />
            <Route path="/dispute"   element={<Dispute isAuthenticated={isAuthenticated} />} />
            <Route path="/history"   element={<History session={session} />} />
            <Route path="/about"     element={<AboutUs />} />
            <Route path="/story"     element={<OurStory />} />
            <Route path="/terms"     element={<Terms />} />
            <Route path="/privacy"   element={<Privacy />} />
            <Route path="/cookies"   element={<Cookies />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
