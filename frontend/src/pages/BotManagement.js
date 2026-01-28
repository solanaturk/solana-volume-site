import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Sparkles, Bot, Zap, TrendingUp, Target, Crosshair, Play, Pause, Trash2, Plus } from 'lucide-react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const BotManagement = () => {
  const navigate = useNavigate();
  const { connected, publicKey } = useWallet();
  const [bots, setBots] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    bot_type: 'bundler',
    bot_name: '',
    token_address: '',
    purchase_amount: ''
  });

  const userId = publicKey?.toString() || 'demo-user';

  useEffect(() => {
    if (!connected) {
      navigate('/');
      return;
    }
    fetchBots();
  }, [connected]);

  const fetchBots = async () => {
    try {
      const response = await axios.get(`${API}/bots/${userId}`);
      setBots(response.data);
    } catch (error) {
      console.error('Error fetching bots:', error);
    }
  };

  const createBot = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API}/bots`, {
        user_id: userId,
        ...formData,
        purchase_amount: parseFloat(formData.purchase_amount) || 0
      });
      toast.success('Bot created successfully!');
      setShowCreateForm(false);
      setFormData({ bot_type: 'bundler', bot_name: '', token_address: '', purchase_amount: '' });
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
      await axios.patch(`${API}/bots/${botId}/status?status=${newStatus}`);
      toast.success(`Bot ${newStatus}`);
      fetchBots();
    } catch (error) {
      toast.error('Failed to update bot status');
    }
  };

  const deleteBot = async (botId) => {
    if (!window.confirm('Are you sure you want to delete this bot?')) return;
    try {
      await axios.delete(`${API}/bots/${botId}`);
      toast.success('Bot deleted successfully');
      fetchBots();
    } catch (error) {
      toast.error('Failed to delete bot');
    }
  };

  const botTypes = [
    { value: 'bundler', label: 'Bundler Bot', icon: Zap, desc: 'Multi-wallet token purchases' },
    { value: 'volume', label: 'Volume Bot', icon: TrendingUp, desc: 'Artificial trading volume' },
    { value: 'bump', label: 'Bump Bot', icon: Target, desc: 'Boost rankings' },
    { value: 'sniper', label: 'Sniper Bot', icon: Crosshair, desc: 'Auto-detect new tokens' }
  ];

  const getBotIcon = (type) => {
    const bot = botTypes.find(b => b.value === type);
    return bot ? bot.icon : Bot;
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
                <Button variant="ghost" className="font-mono text-solana-green" onClick={() => navigate('/bots')}>Bots</Button>
                <Button variant="ghost" className="font-mono" onClick={() => navigate('/wallets')}>Wallets</Button>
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
            <h1 className="text-4xl font-heading font-bold text-white mb-2">Bot Management</h1>
            <p className="text-muted-foreground font-body">Create and manage your trading bots</p>
          </div>
          <Button 
            data-testid="create-bot-btn"
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="bg-solana-green text-black hover:shadow-neon-green font-mono font-bold uppercase"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Bot
          </Button>
        </div>

        {showCreateForm && (
          <Card className="bg-charcoal border border-white/10 p-6 mb-8">
            <h2 className="text-2xl font-heading font-bold text-white mb-6">Create New Bot</h2>
            <form onSubmit={createBot} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="bot_type" className="text-white font-mono uppercase text-sm">Bot Type</Label>
                  <Select 
                    value={formData.bot_type} 
                    onValueChange={(value) => setFormData({ ...formData, bot_type: value })}
                  >
                    <SelectTrigger data-testid="bot-type-select" className="bg-black border-white/20 text-white font-mono">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {botTypes.map((type) => {
                        const Icon = type.icon;
                        return (
                          <SelectItem key={type.value} value={type.value} data-testid={`bot-type-${type.value}`}>
                            <div className="flex items-center gap-2">
                              <Icon className="w-4 h-4" />
                              <span>{type.label}</span>
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="bot_name" className="text-white font-mono uppercase text-sm">Bot Name</Label>
                  <Input
                    id="bot_name"
                    data-testid="bot-name-input"
                    value={formData.bot_name}
                    onChange={(e) => setFormData({ ...formData, bot_name: e.target.value })}
                    className="bg-black border-white/20 text-white font-mono"
                    placeholder="My Trading Bot"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="token_address" className="text-white font-mono uppercase text-sm">Token Address</Label>
                  <Input
                    id="token_address"
                    data-testid="token-address-input"
                    value={formData.token_address}
                    onChange={(e) => setFormData({ ...formData, token_address: e.target.value })}
                    className="bg-black border-white/20 text-white font-mono"
                    placeholder="Token mint address"
                  />
                </div>
                <div>
                  <Label htmlFor="purchase_amount" className="text-white font-mono uppercase text-sm">Purchase Amount (SOL)</Label>
                  <Input
                    id="purchase_amount"
                    data-testid="purchase-amount-input"
                    type="number"
                    step="0.01"
                    value={formData.purchase_amount}
                    onChange={(e) => setFormData({ ...formData, purchase_amount: e.target.value })}
                    className="bg-black border-white/20 text-white font-mono"
                    placeholder="0.5"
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
                  {loading ? 'Creating...' : 'Create Bot'}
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

        {bots.length === 0 ? (
          <Card className="bg-charcoal border border-white/10 p-12 text-center">
            <Bot className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground font-body mb-4">No bots created yet</p>
            <Button 
              data-testid="empty-create-btn"
              onClick={() => setShowCreateForm(true)}
              className="bg-solana-green text-black hover:shadow-neon-green font-mono font-bold uppercase"
            >
              Create Your First Bot
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bots.map((bot, idx) => {
              const Icon = getBotIcon(bot.bot_type);
              return (
                <Card
                  key={bot.id}
                  data-testid={`bot-card-${idx}`}
                  className="bg-charcoal border border-white/10 p-6"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-sm bg-solana-green/10 border border-solana-green/30">
                        <Icon className="w-5 h-5 text-solana-green" />
                      </div>
                      <div>
                        <h3 className="font-heading font-bold text-white">{bot.bot_name}</h3>
                        <p className="text-sm font-mono text-muted-foreground uppercase">{bot.bot_type}</p>
                      </div>
                    </div>
                    <Badge 
                      data-testid={`bot-status-badge-${idx}`}
                      className={bot.status === 'active' 
                        ? 'bg-solana-green/20 text-solana-green border-solana-green/30' 
                        : 'bg-muted/20 text-muted-foreground border-muted/30'
                      }
                    >
                      {bot.status}
                    </Badge>
                  </div>
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground font-mono">Total Trades</span>
                      <span className="text-white font-mono font-bold">{bot.total_trades}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground font-mono">Volume (SOL)</span>
                      <span className="text-solana-green font-mono font-bold">{bot.total_volume?.toFixed(2) || '0.00'}</span>
                    </div>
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
                        <><Play className="w-4 h-4 mr-1" /> Start</>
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
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default BotManagement;
