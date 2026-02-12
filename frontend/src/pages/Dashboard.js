import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Activity, Wallet as WalletIcon, Bot, TrendingUp, DollarSign, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { LanguageToggle } from '@/components/LanguageToggle';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const navigate = useNavigate();
  const { connected, publicKey } = useWallet();
  const { t } = useLanguage();
  const [analytics, setAnalytics] = useState(null);
  const [bots, setBots] = useState([]);
  const [loading, setLoading] = useState(true);

  const userId = publicKey?.toString() || 'demo-user';

  useEffect(() => {
    if (connected) {
      fetchData();
    }
  }, [connected, publicKey]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [analyticsRes, botsRes] = await Promise.all([
        axios.get(`${API}/analytics/${userId}`),
        axios.get(`${API}/bots/${userId}`)
      ]);
      setAnalytics(analyticsRes.data);
      setBots(botsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    {
      icon: Bot,
      label: 'Total Bots',
      value: analytics?.total_bots || 0,
      color: 'solana-green'
    },
    {
      icon: Activity,
      label: 'Active Bots',
      value: analytics?.active_bots || 0,
      color: 'solana-purple'
    },
    {
      icon: TrendingUp,
      label: 'Total Trades',
      value: analytics?.total_trades || 0,
      color: 'solana-green'
    },
    {
      icon: DollarSign,
      label: 'Total Volume (SOL)',
      value: analytics?.total_volume_sol?.toFixed(2) || '0.00',
      color: 'solana-purple'
    }
  ];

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
                <Button 
                  data-testid="nav-dashboard"
                  variant="ghost" 
                  className="font-mono text-solana-green"
                  onClick={() => navigate('/dashboard')}
                >
                  Dashboard
                </Button>
                <Button 
                  data-testid="nav-bots"
                  variant="ghost" 
                  className="font-mono text-muted-foreground hover:text-white"
                  onClick={() => navigate('/bots')}
                >
                  Bots
                </Button>
                <Button 
                  data-testid="nav-wallets"
                  variant="ghost" 
                  className="font-mono text-muted-foreground hover:text-white"
                  onClick={() => navigate('/wallets')}
                >
                  Wallets
                </Button>
                <Button 
                  data-testid="nav-analytics"
                  variant="ghost" 
                  className="font-mono text-muted-foreground hover:text-white"
                  onClick={() => navigate('/analytics')}
                >
                  Analytics
                </Button>
              </div>
            </div>
            <WalletMultiButton data-testid="wallet-button" />
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-heading font-bold text-white mb-2">
            Welcome Back, <span className="text-solana-green">Trader</span>
          </h1>
          <p className="text-muted-foreground font-body">
            Monitor your bot performance and trading activity
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <Card
                key={idx}
                data-testid={`stat-card-${idx}`}
                className="bg-charcoal border border-white/10 p-6 card-hover"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-mono text-muted-foreground uppercase tracking-wider mb-2">
                      {stat.label}
                    </p>
                    <p className={`text-3xl font-heading font-bold text-${stat.color}`}>
                      {stat.value}
                    </p>
                  </div>
                  <div className={`p-3 rounded-sm bg-${stat.color}/10 border border-${stat.color}/30`}>
                    <Icon className={`w-5 h-5 text-${stat.color}`} />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Active Bots */}
        <Card className="bg-charcoal border border-white/10 p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-heading font-bold text-white">Active Bots</h2>
            <Button 
              data-testid="create-bot-btn"
              onClick={() => navigate('/bots')}
              className="bg-solana-green text-black hover:shadow-neon-green font-mono font-bold uppercase"
            >
              Create Bot
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>
          {loading ? (
            <p className="text-muted-foreground font-body">Loading bots...</p>
          ) : bots.length === 0 ? (
            <div className="text-center py-12">
              <Bot className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground font-body mb-4">No bots created yet</p>
              <Button 
                data-testid="empty-create-bot-btn"
                onClick={() => navigate('/bots')}
                className="bg-solana-green text-black hover:shadow-neon-green font-mono font-bold uppercase"
              >
                Create Your First Bot
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {bots.slice(0, 5).map((bot, idx) => (
                <div
                  key={bot.id}
                  data-testid={`bot-item-${idx}`}
                  className="flex items-center justify-between p-4 bg-obsidian border border-white/5 rounded-sm"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-sm bg-solana-green/10 border border-solana-green/30">
                      <Bot className="w-5 h-5 text-solana-green" />
                    </div>
                    <div>
                      <p className="font-heading font-semibold text-white">{bot.bot_name}</p>
                      <p className="text-sm text-muted-foreground font-mono uppercase">{bot.bot_type}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm font-mono text-muted-foreground">Trades</p>
                      <p className="font-heading font-bold text-solana-green">{bot.total_trades}</p>
                    </div>
                    <Badge 
                      data-testid={`bot-status-${idx}`}
                      className={bot.status === 'active' 
                        ? 'bg-solana-green/20 text-solana-green border-solana-green/30' 
                        : 'bg-muted/20 text-muted-foreground border-muted/30'
                      }
                    >
                      {bot.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card 
            data-testid="quick-action-wallets"
            className="bg-charcoal border border-white/10 p-6 cursor-pointer card-hover"
            onClick={() => navigate('/wallets')}
          >
            <WalletIcon className="w-8 h-8 text-solana-green mb-4" />
            <h3 className="text-xl font-heading font-bold text-white mb-2">Manage Wallets</h3>
            <p className="text-muted-foreground font-body text-sm">Connect and manage your Phantom wallets</p>
          </Card>
          <Card 
            data-testid="quick-action-analytics"
            className="bg-charcoal border border-white/10 p-6 cursor-pointer card-hover"
            onClick={() => navigate('/analytics')}
          >
            <TrendingUp className="w-8 h-8 text-solana-purple mb-4" />
            <h3 className="text-xl font-heading font-bold text-white mb-2">View Analytics</h3>
            <p className="text-muted-foreground font-body text-sm">Track performance and ROI metrics</p>
          </Card>
          <Card 
            data-testid="quick-action-settings"
            className="bg-charcoal border border-white/10 p-6 cursor-pointer card-hover"
            onClick={() => navigate('/settings')}
          >
            <Activity className="w-8 h-8 text-solana-green mb-4" />
            <h3 className="text-xl font-heading font-bold text-white mb-2">Settings</h3>
            <p className="text-muted-foreground font-body text-sm">Configure notifications and security</p>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
