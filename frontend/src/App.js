import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import { SolanaWalletProvider } from '@/contexts/WalletContext';
import LandingPage from '@/pages/LandingPage';
import Dashboard from '@/pages/Dashboard';
import BotManagement from '@/pages/BotManagement';
import WalletManagement from '@/pages/WalletManagement';
import Analytics from '@/pages/Analytics';
import Settings from '@/pages/Settings';
import '@/App.css';

function App() {
  return (
    <div className="App">
      <SolanaWalletProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/bots" element={<BotManagement />} />
            <Route path="/wallets" element={<WalletManagement />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </BrowserRouter>
        <Toaster position="top-right" theme="dark" />
      </SolanaWalletProvider>
    </div>
  );
}

export default App;
