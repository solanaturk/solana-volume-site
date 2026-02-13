import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Sparkles, Crosshair, Plus, Play, Pause, Trash2, Target, Clock } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { LanguageToggle } from '@/components/LanguageToggle';
import { WalletBalance } from '@/components/WalletBalance';
import { SellTargetSelector } from '@/components/SellTargetSelector';
import { PositionsTable } from '@/components/PositionsTable';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const SniperBot = () => {
  const navigate = useNavigate();
  const { connected, publicKey } = useWallet();
  const { connection } = useConnection();
  const { t, language } = useLanguage();
  const [bots, setBots] = useState([]);
  const [newTokens, setNewTokens] = useState([]);
  const [positions, setPositions] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    bot_name: '',
    buy_amount_sol: '0.1',
    slippage_bps: '100',
    auto_buy: true,
    min_liquidity: '0',
    max_market_cap: '0',
    sell_target_multiplier: '2'
  });

  const userId = publicKey?.toString() || 'demo-user';
  const walletAddress = publicKey?.toString() || '';

  useEffect(() => {
    if (connected) {
      fetchBots();
      fetchNewTokens();
      fetchPositions();
      
      // Refresh new tokens every 10 seconds
      const interval = setInterval(() => {
        fetchNewTokens();
        fetchPositions();
      }, 10000);
      return () => clearInterval(interval);
    }
  }, [connected]);

  const fetchBots = async () => {
    try {
      const response = await axios.get(`${API}/sniper-bots/${userId}`);
      setBots(response.data);
    } catch (error) {
      console.error('Error fetching bots:', error);
    }
  };

  const fetchNewTokens = async () => {
    try {
      const response = await axios.get(`${API}/pumpfun/new-tokens?limit=5`);
      setNewTokens(response.data.tokens || []);
    } catch (error) {
      console.error('Error fetching new tokens:', error);
    }
  };

  const fetchPositions = async () => {
    try {
      const response = await axios.get(`${API}/positions/${userId}?status=holding`);
      setPositions(response.data || []);
    } catch (error) {
      console.error('Error fetching positions:', error);
    }
  };

  const createBot = async (e) => {
    e.preventDefault();
    if (!walletAddress) {
      toast.error('Please connect your wallet');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API}/sniper-bots`, {
        user_id: userId,
        wallet_address: walletAddress,
        ...formData,
        buy_amount_sol: parseFloat(formData.buy_amount_sol),
        slippage_bps: parseInt(formData.slippage_bps),
        min_liquidity: parseFloat(formData.min_liquidity) || 0,
        max_market_cap: parseFloat(formData.max_market_cap) || 0,
        sell_target_multiplier: parseFloat(formData.sell_target_multiplier) || 2.0
      });
      toast.success('Sniper bot created successfully!');
      setShowCreateForm(false);
      setFormData({
        bot_name: '',
        buy_amount_sol: '0.1',
        slippage_bps: '100',
        auto_buy: true,
        min_liquidity: '0',
        max_market_cap: '0',
        sell_target_multiplier: '2'
      });
      fetchBots();
    } catch (error) {
      toast.error('Failed to create bot');
      console.error('Error creating bot:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleBotStatus = async (botId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'paused' : 'active';
    try {
      await axios.patch(`${API}/sniper-bots/${botId}/status?status=${newStatus}`);
      toast.success(`Bot ${newStatus}`);
      fetchBots();
    } catch (error) {
      toast.error('Failed to update bot status');
    }
  };

  const deleteBot = async (botId) => {
    if (!window.confirm('Are you sure you want to delete this bot?')) return;
    try {
      await axios.delete(`${API}/sniper-bots/${botId}`);
      toast.success('Bot deleted successfully');
      fetchBots();
    } catch (error) {
      toast.error('Failed to delete bot');
    }
  };

  const manualSnipe = async (tokenAddress) => {
    if (!publicKey) {
      toast.error('Please connect your wallet');
      return;
    }

    toast.info('Building swap transaction...');
    
    try {
      // Build swap transaction
      const swapResponse = await axios.post(`${API}/swap/build`, {
        user_pubkey: publicKey.toString(),
        token_address: tokenAddress,
        amount_sol: 0.1,
        slippage_bps: 100
      });

      const { transaction } = swapResponse.data;
      
      // TODO: Sign and send with Phantom
      toast.success('Ready to sign! (Manual signing needed)');
      
    } catch (error) {
      toast.error('Failed to build transaction');
      console.error(error);
    }
  };

  const handleSellPosition = async (position) => {
    if (!publicKey) {
      toast.error('Please connect your wallet');
      return;
    }

    if (!window.confirm(`Sell ${position.token_symbol} for ${(position.tokens_received * position.current_price_sol).toFixed(4)} SOL?`)) {
      return;
    }

    toast.info('Building sell transaction...');
    
    try {
      // Build sell transaction (TOKEN → SOL)
      const swapResponse = await axios.post(`${API}/swap/build`, {
        user_pubkey: publicKey.toString(),
        token_address: position.token_address,
        amount_sol: position.tokens_received * position.current_price_sol,
        slippage_bps: 100
      });

      // TODO: Sign and send
      toast.success('Ready to sell! (Manual signing needed)');
      
      // Mark as sold
      await axios.patch(`${API}/positions/${position.id}/sell`, {
        sell_transaction: 'pending_signature'
      });
      
      fetchPositions();
      
    } catch (error) {
      toast.error('Failed to sell');
      console.error(error);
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
                  <span className="text-solana-green">PUMP</span>
                  <span className="text-white">SNIPER</span>
                </span>
              </div>
              <div className="hidden md:flex items-center gap-6">
                <Button variant="ghost" className="font-mono" onClick={() => navigate('/dashboard')}>{t('nav.dashboard')}</Button>
                <Button variant="ghost" className="font-mono text-solana-green" onClick={() => navigate('/bots')}>{t('nav.sniper')}</Button>
                <Button variant="ghost" className="font-mono" onClick={() => navigate('/wallets')}>{t('nav.wallets')}</Button>
                <Button variant="ghost" className="font-mono" onClick={() => navigate('/analytics')}>{t('nav.analytics')}</Button>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <LanguageToggle />
              <WalletBalance />
              <WalletMultiButton data-testid="wallet-button" />
            </div>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-heading font-bold text-white mb-2">{t('sniper.title')}</h1>
            <p className="text-muted-foreground font-body">{t('sniper.subtitle')}</p>
          </div>
          <Button 
            data-testid="create-bot-btn"
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="bg-solana-green text-black hover:shadow-neon-green font-mono font-bold uppercase"
          >
            <Plus className="w-4 h-4 mr-2" />
            {t('sniper.create_bot')}
          </Button>
        </div>

        {/* New Tokens Feed */}
        <Card className="bg-charcoal border border-solana-green/30 p-6 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Clock className="w-5 h-5 text-solana-green animate-pulse" />
            <h2 className="text-2xl font-heading font-bold text-white">Latest Pump.fun Launches</h2>
            <Badge className="bg-solana-green/20 text-solana-green border-solana-green/30 font-mono">
              LIVE
            </Badge>
          </div>
          {newTokens.length === 0 ? (
            <p className="text-muted-foreground font-body">Monitoring for new tokens...</p>
          ) : (
            <div className="space-y-3">
              {newTokens.map((token, idx) => (
                <div
                  key={idx}
                  data-testid={`new-token-${idx}`}
                  className="flex items-center justify-between p-4 bg-obsidian border border-white/5 rounded-sm"
                >
                  <div>
                    <p className="font-mono text-sm text-white">{token.token_address}</p>
                    <p className="text-xs text-muted-foreground font-body">
                      Launched {new Date(token.created_at).toLocaleTimeString()}
                    </p>
                  </div>
                  <Button
                    data-testid={`snipe-btn-${idx}`}
                    size="sm"
                    onClick={() => manualSnipe(token.token_address)}
                    className="bg-solana-green text-black hover:shadow-neon-green font-mono uppercase"
                  >
                    <Target className="w-4 h-4 mr-1" />
                    Snipe
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Create Bot Form */}
        {showCreateForm && (
          <Card className="bg-charcoal border border-white/10 p-6 mb-8">
            <h2 className="text-2xl font-heading font-bold text-white mb-6">Create Sniper Bot</h2>
            <form onSubmit={createBot} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <Label htmlFor="bot_name" className="text-white font-mono uppercase text-sm">Bot Name</Label>
                  <Input
                    id="bot_name"
                    data-testid="bot-name-input"
                    value={formData.bot_name}
                    onChange={(e) => setFormData({ ...formData, bot_name: e.target.value })}
                    className="bg-black border-white/20 text-white font-mono"
                    placeholder="My Sniper Bot"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="buy_amount" className="text-white font-mono uppercase text-sm">Buy Amount (SOL)</Label>
                  <Input
                    id="buy_amount"
                    data-testid="buy-amount-input"
                    type="number"
                    step="0.01"
                    value={formData.buy_amount_sol}
                    onChange={(e) => setFormData({ ...formData, buy_amount_sol: e.target.value })}
                    className="bg-black border-white/20 text-white font-mono"
                    placeholder="0.1"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="slippage" className="text-white font-mono uppercase text-sm">Slippage (BPS)</Label>
                  <Input
                    id="slippage"
                    data-testid="slippage-input"
                    type="number"
                    value={formData.slippage_bps}
                    onChange={(e) => setFormData({ ...formData, slippage_bps: e.target.value })}
                    className="bg-black border-white/20 text-white font-mono"
                    placeholder="100 (1%)"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="min_liquidity" className="text-white font-mono uppercase text-sm">Min Liquidity (SOL)</Label>
                  <Input
                    id="min_liquidity"
                    data-testid="min-liquidity-input"
                    type="number"
                    step="0.1"
                    value={formData.min_liquidity}
                    onChange={(e) => setFormData({ ...formData, min_liquidity: e.target.value })}
                    className="bg-black border-white/20 text-white font-mono"
                    placeholder="0 (no filter)"
                  />
                </div>
                <div>
                  <Label htmlFor="max_market_cap" className="text-white font-mono uppercase text-sm">Max Market Cap (SOL)</Label>
                  <Input
                    id="max_market_cap"
                    data-testid="max-market-cap-input"
                    type="number"
                    step="1"
                    value={formData.max_market_cap}
                    onChange={(e) => setFormData({ ...formData, max_market_cap: e.target.value })}
                    className="bg-black border-white/20 text-white font-mono"
                    placeholder="0 (no filter)"
                  />
                </div>
                <SellTargetSelector
                  value={formData.sell_target_multiplier}
                  onChange={(value) => setFormData({ ...formData, sell_target_multiplier: value })}
                  language={language}
                />
                <div className="md:col-span-2 flex items-center justify-between p-4 bg-obsidian border border-white/5 rounded-sm">
                  <div>
                    <p className="text-white font-body font-medium">Auto-Buy New Tokens</p>
                    <p className="text-sm text-muted-foreground font-body">Automatically purchase tokens when detected</p>
                  </div>
                  <Switch
                    data-testid="auto-buy-switch"
                    checked={formData.auto_buy}
                    onCheckedChange={(checked) => setFormData({ ...formData, auto_buy: checked })}
                  />
                </div>
              </div>
              <div className="flex gap-4">
                <Button 
                  type="submit" 
                  data-testid="submit-bot-btn"
                  disabled={loading}
                  className="bg-solana-green text-black hover:shadow-neon-green font-mono font-bold uppercase"
                >
                  {loading ? 'Creating...' : 'Create Sniper Bot'}
                </Button>
                <Button 
                  type="button" 
                  data-testid="cancel-bot-btn"
                  variant="outline" 
                  onClick={() => setShowCreateForm(false)}
                  className="border-white/20 text-white font-mono"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Active Positions */}
        <Card className="bg-charcoal border border-white/10 p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-heading font-bold text-white">
              {language === 'en' ? 'Active Positions' : 'Aktif Pozisyonlar'}
            </h2>
            <Badge className="bg-solana-green/20 text-solana-green border-solana-green/30 font-mono">
              {positions.length} {language === 'en' ? 'HOLDING' : 'TUTULYOR'}
            </Badge>
          </div>
          <PositionsTable 
            positions={positions} 
            onSell={handleSellPosition}
            language={language}
          />
        </Card>

        {/* Bots List */}
        {bots.length === 0 ? (
          <Card className="bg-charcoal border border-white/10 p-12 text-center">
            <Crosshair className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground font-body mb-4">No sniper bots created yet</p>
            <Button 
              data-testid="empty-create-btn"
              onClick={() => setShowCreateForm(true)}
              className="bg-solana-green text-black hover:shadow-neon-green font-mono font-bold uppercase"
            >
              Create Your First Bot
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {bots.map((bot, idx) => (
              <Card
                key={bot.id}
                data-testid={`bot-card-${idx}`}
                className="bg-charcoal border border-white/10 p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-sm bg-solana-green/10 border border-solana-green/30">
                      <Crosshair className="w-5 h-5 text-solana-green" />
                    </div>
                    <div>
                      <h3 className="font-heading font-bold text-white">{bot.bot_name}</h3>
                      <p className="text-sm font-mono text-muted-foreground">{bot.wallet_address.slice(0, 8)}...{bot.wallet_address.slice(-8)}</p>
                    </div>
                  </div>
                  <Badge 
                    data-testid={`bot-status-badge-${idx}`}
                    className={bot.status === 'active' 
                      ? 'bg-solana-green/20 text-solana-green border-solana-green/30 animate-pulse' 
                      : 'bg-muted/20 text-muted-foreground border-muted/30'
                    }
                  >
                    {bot.status}
                  </Badge>
                </div>
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground font-mono">Buy Amount</span>
                    <span className="text-white font-mono font-bold">{bot.buy_amount_sol} SOL</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground font-mono">Slippage</span>
                    <span className="text-white font-mono font-bold">{bot.slippage_bps / 100}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground font-mono">Total Snipes</span>
                    <span className="text-solana-green font-mono font-bold">{bot.total_snipes}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground font-mono">Successful</span>
                    <span className="text-solana-green font-mono font-bold">{bot.successful_snipes}</span>
                  </div>
                  {bot.auto_buy && (
                    <div className="flex items-center gap-2 text-sm">
                      <Badge className="bg-solana-purple/20 text-solana-purple border-solana-purple/30 text-xs">
                        AUTO-BUY ENABLED
                      </Badge>
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    data-testid={`toggle-bot-${idx}`}
                    size="sm"
                    onClick={() => toggleBotStatus(bot.id, bot.status)}
                    className={bot.status === 'active' 
                      ? 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30 hover:bg-yellow-500/30' 
                      : 'bg-solana-green text-black hover:shadow-neon-green'
                    }
                  >
                    {bot.status === 'active' ? (
                      <><Pause className="w-4 h-4 mr-1" /> Pause</>
                    ) : (
                      <><Play className="w-4 h-4 mr-1" /> Activate</>
                    )}
                  </Button>
                  <Button
                    data-testid={`delete-bot-${idx}`}
                    size="sm"
                    variant="destructive"
                    onClick={() => deleteBot(bot.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default SniperBot;
