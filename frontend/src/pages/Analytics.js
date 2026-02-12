import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Sparkles, TrendingUp, TrendingDown, DollarSign, Activity, Download } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { LanguageToggle } from '@/components/LanguageToggle';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Analytics = () => {
  const navigate = useNavigate();
  const { connected, publicKey } = useWallet();
  const { t } = useLanguage();
  const [analytics, setAnalytics] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const userId = publicKey?.toString() || 'demo-user';

  useEffect(() => {
    if (connected) {
      fetchData();
    }
  }, [connected]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [analyticsRes, txRes] = await Promise.all([
        axios.get(`${API}/analytics/${userId}`),
        axios.get(`${API}/transactions/${userId}`)
      ]);
      setAnalytics(analyticsRes.data);
      setTransactions(txRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportTransactions = () => {
    const csv = [
      ['Date', 'Transaction', 'Type', 'Token', 'Amount (SOL)', 'Status'].join(','),
      ...transactions.map(tx => [
        new Date(tx.created_at).toISOString(),
        tx.transaction_signature,
        tx.transaction_type,
        tx.token_address,
        tx.amount_sol,
        tx.status
      ].join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions_${Date.now()}.csv`;
    a.click();
    toast.success('Transactions exported successfully');
  };

  const metrics = [
    {
      label: 'Total Volume',
      value: `${analytics?.total_volume_sol?.toFixed(2) || '0.00'} SOL`,
      icon: DollarSign,
      color: 'solana-green',
      trend: '+12.5%'
    },
    {
      label: 'Total Trades',
      value: analytics?.total_trades || 0,
      icon: Activity,
      color: 'solana-purple',
      trend: '+8.3%'
    },
    {
      label: 'Avg Trade Size',
      value: `${analytics?.avg_trade_size?.toFixed(4) || '0.0000'} SOL`,
      icon: TrendingUp,
      color: 'solana-green',
      trend: '+5.2%'
    },
    {
      label: 'Active Bots',
      value: analytics?.active_bots || 0,
      icon: Activity,
      color: 'solana-purple',
      trend: 'Stable'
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
                <Button variant="ghost" className="font-mono" onClick={() => navigate('/dashboard')}>Dashboard</Button>
                <Button variant="ghost" className="font-mono" onClick={() => navigate('/bots')}>Bots</Button>
                <Button variant="ghost" className="font-mono" onClick={() => navigate('/wallets')}>Wallets</Button>
                <Button variant="ghost" className="font-mono text-solana-green" onClick={() => navigate('/analytics')}>Analytics</Button>
              </div>
            </div>
            <WalletMultiButton data-testid="wallet-button" />
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-heading font-bold text-white mb-2">Analytics & Reports</h1>
            <p className="text-muted-foreground font-body">Track your performance and ROI metrics</p>
          </div>
          <Button 
            data-testid="export-btn"
            onClick={exportTransactions}
            disabled={transactions.length === 0}
            className="bg-solana-green text-black hover:shadow-neon-green font-mono font-bold uppercase"
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {metrics.map((metric, idx) => {
            const Icon = metric.icon;
            return (
              <Card
                key={idx}
                data-testid={`metric-card-${idx}`}
                className="bg-charcoal border border-white/10 p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-sm bg-${metric.color}/10 border border-${metric.color}/30`}>
                    <Icon className={`w-5 h-5 text-${metric.color}`} />
                  </div>
                  <Badge className="bg-solana-green/20 text-solana-green border-solana-green/30 font-mono text-xs">
                    {metric.trend}
                  </Badge>
                </div>
                <p className="text-sm font-mono text-muted-foreground uppercase tracking-wider mb-1">
                  {metric.label}
                </p>
                <p className={`text-3xl font-heading font-bold text-${metric.color}`}>
                  {metric.value}
                </p>
              </Card>
            );
          })}
        </div>

        {/* Transaction History */}
        <Card className="bg-charcoal border border-white/10 p-6">
          <h2 className="text-2xl font-heading font-bold text-white mb-6">Transaction History</h2>
          {loading ? (
            <p className="text-muted-foreground font-body">Loading transactions...</p>
          ) : transactions.length === 0 ? (
            <div className="text-center py-12">
              <Activity className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground font-body">No transactions yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 px-4 font-mono text-sm text-muted-foreground uppercase">Date</th>
                    <th className="text-left py-3 px-4 font-mono text-sm text-muted-foreground uppercase">Transaction</th>
                    <th className="text-left py-3 px-4 font-mono text-sm text-muted-foreground uppercase">Type</th>
                    <th className="text-left py-3 px-4 font-mono text-sm text-muted-foreground uppercase">Amount</th>
                    <th className="text-left py-3 px-4 font-mono text-sm text-muted-foreground uppercase">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.slice(0, 20).map((tx, idx) => (
                    <tr 
                      key={tx.id}
                      data-testid={`tx-row-${idx}`}
                      className="border-b border-white/5 hover:bg-white/5"
                    >
                      <td className="py-4 px-4 font-mono text-sm text-white">
                        {new Date(tx.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-4 font-mono text-sm text-muted-foreground">
                        {tx.transaction_signature.slice(0, 8)}...{tx.transaction_signature.slice(-8)}
                      </td>
                      <td className="py-4 px-4 font-mono text-sm text-white uppercase">
                        {tx.transaction_type}
                      </td>
                      <td className="py-4 px-4 font-mono text-sm text-solana-green font-bold">
                        {tx.amount_sol.toFixed(4)} SOL
                      </td>
                      <td className="py-4 px-4">
                        <Badge 
                          data-testid={`tx-status-${idx}`}
                          className={tx.status === 'confirmed' || tx.status === 'finalized'
                            ? 'bg-solana-green/20 text-solana-green border-solana-green/30'
                            : tx.status === 'pending'
                            ? 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30'
                            : 'bg-red-500/20 text-red-500 border-red-500/30'
                          }
                        >
                          {tx.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
};

export default Analytics;
