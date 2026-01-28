import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Zap, TrendingUp, Target, Crosshair, Sparkles, ArrowRight, Check } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();
  const { connected } = useWallet();
  const [activeBot, setActiveBot] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveBot((prev) => (prev + 1) % 4);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const bots = [
    {
      icon: Zap,
      name: 'Bundler Bot',
      desc: 'Simultaneous multi-wallet token purchases at launch',
      color: 'solana-green'
    },
    {
      icon: TrendingUp,
      name: 'Volume Bot',
      desc: 'Artificial trading volume to boost visibility',
      color: 'solana-purple'
    },
    {
      icon: Target,
      name: 'Bump Bot',
      desc: 'Push tokens up Pump.fun trending rankings',
      color: 'solana-green'
    },
    {
      icon: Crosshair,
      name: 'Sniper Bot',
      desc: 'Auto-detect and instantly purchase new tokens',
      color: 'solana-purple'
    }
  ];

  const pricing = [
    {
      name: 'Free',
      price: '$0',
      features: [
        '1 Active Bot',
        '5 Wallets',
        'Basic Analytics',
        'Email Support'
      ],
      cta: 'Get Started'
    },
    {
      name: 'Standard',
      price: '$29.99',
      period: '/month',
      features: [
        '5 Active Bots',
        '20 Wallets',
        'Advanced Analytics',
        'Priority Support',
        'CSV Export',
        '2FA Security'
      ],
      cta: 'Start Free Trial',
      popular: true
    },
    {
      name: 'Pro',
      price: '$99.99',
      period: '/month',
      features: [
        'Unlimited Bots',
        'Unlimited Wallets',
        'Real-time Analytics',
        '24/7 Support',
        'API Access',
        'Custom Strategies',
        'Dedicated Manager'
      ],
      cta: 'Contact Sales'
    }
  ];

  return (
    <div className="min-h-screen bg-obsidian">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-black/70 border-b border-white/5">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-8 h-8 text-solana-green" />
              <span className="text-2xl font-heading font-bold tracking-tight">
                <span className="text-solana-green">SOL</span>
                <span className="text-white">BOT</span>
              </span>
            </div>
            <div className="flex items-center gap-4">
              {connected ? (
                <Button 
                  data-testid="dashboard-btn"
                  onClick={() => navigate('/dashboard')} 
                  className="bg-solana-green text-black hover:shadow-neon-green font-mono font-bold uppercase tracking-wide"
                >
                  Dashboard
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              ) : (
                <WalletMultiButton data-testid="connect-wallet-btn" />
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <Badge className="bg-solana-purple/20 text-solana-purple border-solana-purple/30 font-mono uppercase tracking-wider">
                Solana Trading Automation
              </Badge>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-heading font-bold leading-tight">
                <span className="glow-green text-solana-green">Automate</span>
                <br />
                <span className="text-white">Your Pump.fun</span>
                <br />
                <span className="glow-purple text-solana-purple">Trading</span>
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed font-body">
                Professional bot platform for Solana traders. Maximize token allocation, 
                boost visibility, and automate strategies with intelligent trading bots.
              </p>
              <div className="flex gap-4">
                {connected ? (
                  <Button 
                    data-testid="hero-dashboard-btn"
                    size="lg" 
                    onClick={() => navigate('/dashboard')} 
                    className="bg-solana-green text-black hover:shadow-neon-green font-mono font-bold uppercase tracking-wide px-8 py-6 text-lg"
                  >
                    Launch Dashboard
                  </Button>
                ) : (
                  <WalletMultiButton data-testid="hero-connect-wallet-btn" />
                )}
              </div>
            </div>
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1737505599162-d9932323a889?crop=entropy&cs=srgb&fm=jpg&q=85"
                alt="Solana Trading"
                className="rounded-lg border border-white/10 shadow-neon-green"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Bots Section */}
      <section className="py-20 px-6 border-t border-white/5">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-heading font-bold mb-4 text-white">
              Intelligent Trading Bots
            </h2>
            <p className="text-xl text-muted-foreground font-body max-w-2xl mx-auto">
              Four specialized bots designed for Pump.fun ecosystem domination
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {bots.map((bot, idx) => {
              const Icon = bot.icon;
              return (
                <Card
                  key={idx}
                  data-testid={`bot-card-${idx}`}
                  className={`bg-charcoal border p-8 card-hover ${
                    activeBot === idx ? 'border-solana-green shadow-neon-green' : 'border-white/10'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-sm bg-${bot.color}/10 border border-${bot.color}/30`}>
                      <Icon className={`w-6 h-6 text-${bot.color}`} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-heading font-semibold mb-2 text-white">{bot.name}</h3>
                      <p className="text-muted-foreground font-body">{bot.desc}</p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 px-6 border-t border-white/5">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-heading font-bold mb-4 text-white">
              Choose Your Plan
            </h2>
            <p className="text-xl text-muted-foreground font-body">
              Start free, upgrade as you scale
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pricing.map((plan, idx) => (
              <Card
                key={idx}
                data-testid={`pricing-card-${idx}`}
                className={`bg-charcoal border p-8 relative ${
                  plan.popular 
                    ? 'border-solana-green shadow-neon-green scale-105' 
                    : 'border-white/10'
                }`}
              >
                {plan.popular && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-solana-green text-black font-mono font-bold uppercase">
                    Most Popular
                  </Badge>
                )}
                <div className="space-y-6">
                  <div>
                    <h3 className="text-2xl font-heading font-bold text-white mb-2">{plan.name}</h3>
                    <div className="flex items-baseline gap-1">
                      <span className="text-5xl font-heading font-bold text-solana-green">{plan.price}</span>
                      {plan.period && <span className="text-muted-foreground font-mono">{plan.period}</span>}
                    </div>
                  </div>
                  <ul className="space-y-3">
                    {plan.features.map((feature, fIdx) => (
                      <li key={fIdx} className="flex items-center gap-2 text-sm font-body">
                        <Check className="w-4 h-4 text-solana-green flex-shrink-0" />
                        <span className="text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    data-testid={`pricing-cta-${idx}`}
                    className={`w-full font-mono font-bold uppercase tracking-wide ${
                      plan.popular
                        ? 'bg-solana-green text-black hover:shadow-neon-green'
                        : 'border border-solana-purple text-solana-purple hover:bg-solana-purple/10 bg-transparent'
                    }`}
                  >
                    {plan.cta}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 border-t border-white/5">
        <div className="container mx-auto text-center">
          <div className="max-w-3xl mx-auto space-y-8">
            <h2 className="text-4xl sm:text-5xl font-heading font-bold text-white">
              Ready to <span className="text-solana-green glow-green">Dominate</span> Pump.fun?
            </h2>
            <p className="text-xl text-muted-foreground font-body">
              Connect your Phantom wallet and start automating your trading strategies in minutes.
            </p>
            {!connected && (
              <div className="flex justify-center">
                <WalletMultiButton data-testid="cta-connect-wallet-btn" />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6">
        <div className="container mx-auto text-center text-muted-foreground font-mono text-sm">
          <p>© 2025 Solana Bot Platform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
