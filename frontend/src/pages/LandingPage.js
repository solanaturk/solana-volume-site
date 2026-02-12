import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Crosshair, Sparkles, ArrowRight, Zap, Shield, Clock, TrendingUp } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { LanguageToggle } from '@/components/LanguageToggle';

const LandingPage = () => {
  const navigate = useNavigate();
  const { connected } = useWallet();
  const { t, language } = useLanguage();
  const [stats, setStats] = useState({
    totalTokens: 0,
    successfulTokens: 0
  });

  // Token counter system - resets at 12:00 daily with realistic Pump.fun rates
  useEffect(() => {
    const initializeStats = () => {
      const now = new Date();
      const lastReset = localStorage.getItem('lastReset');
      const today12PM = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);
      const tomorrow12PM = new Date(today12PM.getTime() + 24 * 60 * 60 * 1000);
      
      // Determine which 12:00 to use (today or tomorrow)
      const resetTime = now >= today12PM ? today12PM : new Date(today12PM.getTime() - 24 * 60 * 60 * 1000);
      
      // Check if we need to reset
      if (!lastReset || new Date(lastReset) < resetTime) {
        // Calculate elapsed time since 12:00 today
        const elapsedHours = (now - resetTime) / (1000 * 60 * 60);
        
        // Pump.fun averages 10,000-15,000 tokens per day
        // That's ~833 tokens per hour, ~14 tokens per minute
        const averageTokensPerHour = 850;
        const initialTotal = Math.floor(elapsedHours * averageTokensPerHour);
        
        // ~1.2% success rate for 10x (120 out of 10,000)
        const initialSuccess = Math.floor(initialTotal * 0.012);
        
        setStats({
          totalTokens: initialTotal,
          successfulTokens: initialSuccess
        });
        
        localStorage.setItem('lastReset', resetTime.toISOString());
        localStorage.setItem('totalTokens', initialTotal.toString());
        localStorage.setItem('successfulTokens', initialSuccess.toString());
      } else {
        // Load from localStorage
        const savedTotal = parseInt(localStorage.getItem('totalTokens') || '0');
        const savedSuccess = parseInt(localStorage.getItem('successfulTokens') || '0');
        
        setStats({
          totalTokens: savedTotal,
          successfulTokens: savedSuccess
        });
      }
    };

    initializeStats();

    // Increment counters every 1-2 seconds with variable amounts
    // Pump.fun can have bursts of multiple tokens launching simultaneously
    const interval = setInterval(() => {
      setStats(prev => {
        // Randomly add 1, 2, or 3 tokens
        // 50% chance of 1 token, 35% chance of 2 tokens, 15% chance of 3 tokens
        const random = Math.random();
        let tokensToAdd;
        if (random < 0.5) {
          tokensToAdd = 1;
        } else if (random < 0.85) {
          tokensToAdd = 2;
        } else {
          tokensToAdd = 3;
        }
        
        const newTotal = prev.totalTokens + tokensToAdd;
        
        // For each new token, check if it's a 10x winner (1.2% chance each)
        let successToAdd = 0;
        for (let i = 0; i < tokensToAdd; i++) {
          if (Math.random() < 0.012) {
            successToAdd++;
          }
        }
        
        const newSuccess = prev.successfulTokens + successToAdd;
        
        const updated = {
          totalTokens: newTotal,
          successfulTokens: newSuccess
        };
        
        localStorage.setItem('totalTokens', newTotal.toString());
        localStorage.setItem('successfulTokens', newSuccess.toString());
        
        return updated;
      });
    }, Math.random() * 1000 + 1000); // Random between 1-2 seconds

    return () => clearInterval(interval);
  }, []);

  const bots = [
    {
      icon: Crosshair,
      name: 'Sniper Bot',
      nametr: 'Sniper Bot',
      desc: 'Auto-detect and instantly purchase newly launched tokens',
      desctr: 'Yeni çıkan tokenları otomatik tespit et ve anında satın al',
      available: true,
      badge: language === 'en' ? 'LIVE' : 'AKTIF'
    },
    {
      icon: TrendingUp,
      name: 'Bump Bot',
      nametr: 'Bump Bot',
      desc: 'Boost token rankings on Pump.fun trending page automatically',
      desctr: 'Pump.fun trend sayfasında token sıralamasını otomatik yükselt',
      available: false,
      badge: language === 'en' ? 'COMING SOON' : 'ÇOK YAKINDA'
    }
  ];

  const features = [
    {
      icon: Zap,
      title: t('landing.feature_fast_title'),
      desc: t('landing.feature_fast_desc')
    },
    {
      icon: Shield,
      title: t('landing.feature_secure_title'),
      desc: t('landing.feature_secure_desc')
    },
    {
      icon: Clock,
      title: t('landing.feature_monitoring_title'),
      desc: t('landing.feature_monitoring_desc')
    },
    {
      icon: Crosshair,
      title: t('landing.feature_filters_title'),
      desc: t('landing.feature_filters_desc')
    }
  ];

  const steps = [
    {
      number: '01',
      title: t('landing.step1_title'),
      desc: t('landing.step1_desc')
    },
    {
      number: '02',
      title: t('landing.step2_title'),
      desc: t('landing.step2_desc')
    },
    {
      number: '03',
      title: t('landing.step3_title'),
      desc: t('landing.step3_desc')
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
                <span className="text-solana-green">PUMP</span>
                <span className="text-white">SNIPER</span>
              </span>
            </div>
            <div className="flex items-center gap-4">
              <LanguageToggle />
              {connected ? (
                <Button 
                  data-testid="dashboard-btn"
                  onClick={() => navigate('/dashboard')} 
                  className="bg-solana-green text-black hover:shadow-neon-green font-mono font-bold uppercase tracking-wide"
                >
                  {t('landing.start_sniping')}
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
                {t('landing.badge')}
              </Badge>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-heading font-bold leading-tight">
                <span className="glow-green text-solana-green">{t('landing.hero_title_1')}</span>
                <br />
                <span className="text-white">{t('landing.hero_title_2')}</span>
                <br />
                <span className="glow-purple text-solana-purple">{t('landing.hero_title_3')}</span>
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed font-body">
                {t('landing.hero_desc')}
              </p>
              <div className="flex items-center gap-6">
                <div className="bg-charcoal border border-solana-green/30 rounded-lg p-4">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-3xl font-heading font-bold text-solana-green">
                      {stats.totalTokens.toLocaleString()}
                    </span>
                    <span className="text-muted-foreground font-mono text-sm">
                      {language === 'en' ? 'tokens today' : 'token bugün'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-heading font-bold text-white">{stats.successfulTokens}</span>
                    <span className="text-xs text-muted-foreground font-mono">
                      {language === 'en' ? 'made 10x+' : 'tanesi 10x yaptı'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-4">
                {connected ? (
                  <Button 
                    data-testid="hero-dashboard-btn"
                    size="lg" 
                    onClick={() => navigate('/dashboard')} 
                    className="bg-solana-green text-black hover:shadow-neon-green font-mono font-bold uppercase tracking-wide px-8 py-6 text-lg"
                  >
                    {t('landing.start_sniping')}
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
                className="rounded-lg border border-solana-green/30 shadow-neon-green"
              />
              <div className="absolute -bottom-6 -right-6 bg-charcoal border border-solana-green/30 p-4 rounded-lg">
                <div className="flex items-center gap-2">
                  <Crosshair className="w-5 h-5 text-solana-green animate-pulse" />
                  <span className="font-mono text-sm text-white">{t('landing.monitoring_247')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bots Section - NEW */}
      <section className="py-20 px-6 border-t border-white/5">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-heading font-bold mb-4 text-white">
              {language === 'en' ? 'Trading Bots' : 'Trading Botları'}
            </h2>
            <p className="text-xl text-muted-foreground font-body max-w-2xl mx-auto">
              {language === 'en' ? 'Powerful automation tools for Pump.fun ecosystem' : 'Pump.fun ekosistemi için güçlü otomasyon araçları'}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {bots.map((bot, idx) => {
              const Icon = bot.icon;
              return (
                <Card
                  key={idx}
                  data-testid={`bot-card-${idx}`}
                  className={`p-8 relative overflow-hidden ${
                    bot.available 
                      ? 'bg-charcoal border border-solana-green/30 card-hover cursor-pointer' 
                      : 'bg-charcoal/50 border border-white/10'
                  }`}
                  onClick={() => bot.available && navigate('/bots')}
                >
                  <div className="absolute top-4 right-4">
                    <Badge className={bot.available 
                      ? 'bg-solana-green/20 text-solana-green border-solana-green/30 animate-pulse' 
                      : 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30'
                    }>
                      {bot.badge}
                    </Badge>
                  </div>
                  <div className="flex items-start gap-4 mb-4">
                    <div className={`p-3 rounded-sm ${bot.available ? 'bg-solana-green/10 border border-solana-green/30' : 'bg-muted/10 border border-muted/30'}`}>
                      <Icon className={`w-6 h-6 ${bot.available ? 'text-solana-green' : 'text-muted-foreground'}`} />
                    </div>
                    <div>
                      <h3 className={`text-2xl font-heading font-bold mb-2 ${bot.available ? 'text-white' : 'text-muted-foreground'}`}>
                        {language === 'en' ? bot.name : bot.nametr}
                      </h3>
                      <p className="text-muted-foreground font-body">
                        {language === 'en' ? bot.desc : bot.desctr}
                      </p>
                    </div>
                  </div>
                  {bot.available && (
                    <Button className="w-full mt-4 bg-solana-green text-black hover:shadow-neon-green font-mono font-bold uppercase">
                      {language === 'en' ? 'Start Now' : 'Hemen Başla'}
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  )}
                  {!bot.available && (
                    <div className="mt-4 text-center">
                      <p className="text-sm text-yellow-500 font-mono">
                        {language === 'en' ? 'Under Development' : 'Geliştiriliyor'}
                      </p>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 border-t border-white/5">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-heading font-bold mb-4 text-white">
              {t('landing.why_title')} <span className="text-solana-green">PumpSniper</span>?
            </h2>
            <p className="text-xl text-muted-foreground font-body max-w-2xl mx-auto">
              {t('landing.why_subtitle')}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <Card
                  key={idx}
                  data-testid={`feature-card-${idx}`}
                  className="bg-charcoal border border-white/10 p-6 card-hover"
                >
                  <div className="p-3 rounded-sm bg-solana-green/10 border border-solana-green/30 w-fit mb-4">
                    <Icon className="w-6 h-6 text-solana-green" />
                  </div>
                  <h3 className="text-xl font-heading font-semibold mb-2 text-white">{feature.title}</h3>
                  <p className="text-muted-foreground font-body text-sm">{feature.desc}</p>
                </Card>
              );
            })}          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6 border-t border-white/5">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-heading font-bold mb-4 text-white">
              {t('landing.how_title')}
            </h2>
            <p className="text-xl text-muted-foreground font-body">
              {t('landing.how_subtitle')}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {steps.map((step, idx) => (
              <div key={idx} data-testid={`step-${idx}`} className="relative">
                <Card className="bg-charcoal border border-white/10 p-8 h-full">
                  <div className="text-6xl font-heading font-bold text-solana-green/20 mb-4">
                    {step.number}
                  </div>
                  <h3 className="text-2xl font-heading font-bold text-white mb-3">{step.title}</h3>
                  <p className="text-muted-foreground font-body">{step.desc}</p>
                </Card>
                {idx < steps.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                    <ArrowRight className="w-8 h-8 text-solana-green" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 border-t border-white/5">
        <div className="container mx-auto text-center">
          <div className="max-w-3xl mx-auto space-y-8">
            <h2 className="text-4xl sm:text-5xl font-heading font-bold text-white">
              {language === 'en' ? (
                <>
                  {t('landing.cta_title')} <span className="text-solana-green glow-green">100x</span>?
                </>
              ) : (
                <>
                  Bir Sonraki <span className="text-solana-green glow-green">100x</span> İçin Hazır mısın?
                </>
              )}
            </h2>
            <p className="text-xl text-muted-foreground font-body">
              {t('landing.cta_subtitle')}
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
          <p>{t('landing.footer')}</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
