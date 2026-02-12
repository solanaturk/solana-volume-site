import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import { SolanaWalletProvider } from '@/contexts/WalletContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import LandingPage from '@/pages/LandingPage';
import Dashboard from '@/pages/Dashboard';
import SniperBot from '@/pages/SniperBot';
import WalletManagement from '@/pages/WalletManagement';
import Analytics from '@/pages/Analytics';
import Settings from '@/pages/Settings';
import '@/App.css';

function App() {
  return (
    <div className="App">
      <LanguageProvider>
        <SolanaWalletProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/bots" element={<SniperBot />} />
              <Route path="/wallets" element={<WalletManagement />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </BrowserRouter>
          <Toaster position="top-right" theme="dark" />
        </SolanaWalletProvider>
      </LanguageProvider>
    </div>
  );
}

export default App;
