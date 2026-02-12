import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/contexts/LanguageContext';
import { LanguageToggle } from '@/components/LanguageToggle';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Sparkles, Wallet as WalletIcon, Plus, Trash2, Star } from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const WalletManagement = () => {
  const navigate = useNavigate();
  const { connected, publicKey } = useWallet();
  const { t } = useLanguage();
  const { connection } = useConnection();
  const [wallets, setWallets] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    wallet_address: '',
    wallet_name: ''
  });

  const userId = publicKey?.toString() || 'demo-user';

  useEffect(() => {
    if (connected) {
      fetchWallets();
    }
  }, [connected]);

  const fetchWallets = async () => {
    try {
      const response = await axios.get(`${API}/wallets/${userId}`);
      const walletsData = response.data;
      
      // Fetch balances for all wallets
      const walletsWithBalances = await Promise.all(
        walletsData.map(async (wallet) => {
          try {
            const balance = await connection.getBalance(new PublicKey(wallet.wallet_address));
            return { ...wallet, balance_sol: balance / LAMPORTS_PER_SOL };
          } catch (error) {
            return { ...wallet, balance_sol: 0 };
          }
        })
      );
      
      setWallets(walletsWithBalances);
    } catch (error) {
      console.error('Error fetching wallets:', error);
    }
  };

  const addCurrentWallet = async () => {
    if (!publicKey) {
      toast.error('Please connect your wallet first');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API}/wallets`, {
        user_id: userId,
        wallet_address: publicKey.toString(),
        wallet_name: 'My Phantom Wallet'
      });
      toast.success('Current wallet added successfully!');
      fetchWallets();
    } catch (error) {
      if (error.response?.status === 409) {
        toast.error('Wallet already connected');
      } else {
        toast.error('Failed to add wallet');
      }
    } finally {
      setLoading(false);
    }
  };

  const addWallet = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API}/wallets`, {
        user_id: userId,
        ...formData
      });
      toast.success('Wallet added successfully!');
      setShowAddForm(false);
      setFormData({ wallet_address: '', wallet_name: '' });
      fetchWallets();
    } catch (error) {
      if (error.response?.status === 409) {
        toast.error('Wallet already connected');
      } else {
        toast.error('Failed to add wallet');
      }
    } finally {
      setLoading(false);
    }
  };

  const deleteWallet = async (walletId) => {
    if (!window.confirm('Are you sure you want to remove this wallet?')) return;
    try {
      await axios.delete(`${API}/wallets/${walletId}`);
      toast.success('Wallet removed successfully');
      fetchWallets();
    } catch (error) {
      toast.error('Failed to remove wallet');
    }
  };

  return (
    <div className="min-h-screen bg-obsidian">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 backdrop-blur-xl bg-black/70 border-b border-white/5">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
                <Sparkles className="w-8 h-8 text-solana-green" />
                <span className="text-2xl font-heading font-bold tracking-tight">
                  <span className="text-solana-green">SOL</span>
                  <span className="text-white">BOT</span>
                </span>
              </div>
              <div className="hidden md:flex items-center gap-6">
                <Button variant="ghost" className="font-mono" onClick={() => navigate('/dashboard')}>Dashboard</Button>
                <Button variant="ghost" className="font-mono" onClick={() => navigate('/bots')}>Bots</Button>
                <Button variant="ghost" className="font-mono text-solana-green" onClick={() => navigate('/wallets')}>Wallets</Button>
                <Button variant="ghost" className="font-mono" onClick={() => navigate('/analytics')}>Analytics</Button>
              </div>
            </div>
            <WalletMultiButton data-testid="wallet-button" />
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-heading font-bold text-white mb-2">Wallet Management</h1>
            <p className="text-muted-foreground font-body">Connect and manage your Phantom wallets</p>
          </div>
          <div className="flex gap-3">
            <Button 
              data-testid="add-current-wallet-btn"
              onClick={addCurrentWallet}
              disabled={!connected || loading}
              className="bg-solana-purple text-white hover:shadow-neon-purple font-mono font-bold uppercase"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Current
            </Button>
            <Button 
              data-testid="add-wallet-btn"
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-solana-green text-black hover:shadow-neon-green font-mono font-bold uppercase"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Wallet
            </Button>
          </div>
        </div>

        {showAddForm && (
          <Card className="bg-charcoal border border-white/10 p-6 mb-8">
            <h2 className="text-2xl font-heading font-bold text-white mb-6">Add New Wallet</h2>
            <form onSubmit={addWallet} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="wallet_address" className="text-white font-mono uppercase text-sm">Wallet Address</Label>
                  <Input
                    id="wallet_address"
                    data-testid="wallet-address-input"
                    value={formData.wallet_address}
                    onChange={(e) => setFormData({ ...formData, wallet_address: e.target.value })}
                    className="bg-black border-white/20 text-white font-mono"
                    placeholder="Solana wallet address"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="wallet_name" className="text-white font-mono uppercase text-sm">Wallet Name</Label>
                  <Input
                    id="wallet_name"
                    data-testid="wallet-name-input"
                    value={formData.wallet_name}
                    onChange={(e) => setFormData({ ...formData, wallet_name: e.target.value })}
                    className="bg-black border-white/20 text-white font-mono"
                    placeholder="My Trading Wallet"
                    required
                  />
                </div>
              </div>
              <div className="flex gap-4">
                <Button 
                  type="submit" 
                  data-testid="submit-wallet-btn"
                  disabled={loading}
                  className="bg-solana-green text-black hover:shadow-neon-green font-mono font-bold uppercase"
                >
                  {loading ? 'Adding...' : 'Add Wallet'}
                </Button>
                <Button 
                  type="button" 
                  data-testid="cancel-wallet-btn"
                  variant="outline" 
                  onClick={() => setShowAddForm(false)}
                  className="border-white/20 text-white font-mono"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}

        {wallets.length === 0 ? (
          <Card className="bg-charcoal border border-white/10 p-12 text-center">
            <WalletIcon className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground font-body mb-4">No wallets connected yet</p>
            <Button 
              data-testid="empty-add-btn"
              onClick={addCurrentWallet}
              disabled={!connected}
              className="bg-solana-green text-black hover:shadow-neon-green font-mono font-bold uppercase"
            >
              Add Your Current Wallet
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {wallets.map((wallet, idx) => (
              <Card
                key={wallet.id}
                data-testid={`wallet-card-${idx}`}
                className="bg-charcoal border border-white/10 p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-sm bg-solana-green/10 border border-solana-green/30">
                      <WalletIcon className="w-5 h-5 text-solana-green" />
                    </div>
                    <div>
                      <h3 className="font-heading font-bold text-white">{wallet.wallet_name}</h3>
                      <p className="text-sm font-mono text-muted-foreground">
                        {wallet.wallet_address.slice(0, 8)}...{wallet.wallet_address.slice(-8)}
                      </p>
                    </div>
                  </div>
                  {wallet.is_primary && (
                    <Badge data-testid={`primary-badge-${idx}`} className="bg-yellow-500/20 text-yellow-500 border-yellow-500/30">
                      <Star className="w-3 h-3 mr-1" />
                      Primary
                    </Badge>
                  )}
                </div>
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between items-center p-3 bg-obsidian border border-white/5 rounded-sm">
                    <span className="text-sm text-muted-foreground font-mono">Balance</span>
                    <span className="text-xl font-heading font-bold text-solana-green">
                      {wallet.balance_sol.toFixed(4)} SOL
                    </span>
                  </div>
                </div>
                <Button
                  data-testid={`delete-wallet-${idx}`}
                  size="sm"
                  variant="destructive"
                  onClick={() => deleteWallet(wallet.id)}
                  className="w-full"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Remove Wallet
                </Button>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default WalletManagement;
