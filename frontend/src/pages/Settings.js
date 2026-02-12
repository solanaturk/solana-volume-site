import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/contexts/LanguageContext';
import { LanguageToggle } from '@/components/LanguageToggle';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { Sparkles, User, Bell, Shield, Mail } from 'lucide-react';

const Settings = () => {
  const navigate = useNavigate();
  const { connected } = useWallet();
  const { t } = useLanguage();
  const [settings, setSettings] = useState({
    emailNotifications: true,
    tradeAlerts: true,
    botStatusAlerts: false,
    twoFactorAuth: false,
    email: ''
  });

  const handleSave = () => {
    toast.success('Settings saved successfully!');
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
                <Button variant="ghost" className="font-mono" onClick={() => navigate('/wallets')}>Wallets</Button>
                <Button variant="ghost" className="font-mono" onClick={() => navigate('/analytics')}>Analytics</Button>
              </div>
            </div>
            <WalletMultiButton data-testid="wallet-button" />
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-6 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-4xl font-heading font-bold text-white mb-2">Settings</h1>
          <p className="text-muted-foreground font-body">Manage your account preferences and security</p>
        </div>

        <div className="space-y-6">
          {/* Profile Settings */}
          <Card className="bg-charcoal border border-white/10 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-sm bg-solana-green/10 border border-solana-green/30">
                <User className="w-5 h-5 text-solana-green" />
              </div>
              <h2 className="text-2xl font-heading font-bold text-white">Profile</h2>
            </div>
            <div className="space-y-4">
              <div>
                <Label htmlFor="email" className="text-white font-mono uppercase text-sm">Email</Label>
                <Input
                  id="email"
                  data-testid="email-input"
                  type="email"
                  value={settings.email}
                  onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                  className="bg-black border-white/20 text-white font-mono"
                  placeholder="your@email.com"
                />
              </div>
            </div>
          </Card>

          {/* Notification Settings */}
          <Card className="bg-charcoal border border-white/10 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-sm bg-solana-purple/10 border border-solana-purple/30">
                <Bell className="w-5 h-5 text-solana-purple" />
              </div>
              <h2 className="text-2xl font-heading font-bold text-white">Notifications</h2>
            </div>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-body font-medium">Email Notifications</p>
                  <p className="text-sm text-muted-foreground font-body">Receive email updates about your account</p>
                </div>
                <Switch
                  data-testid="email-notifications-switch"
                  checked={settings.emailNotifications}
                  onCheckedChange={(checked) => setSettings({ ...settings, emailNotifications: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-body font-medium">Trade Alerts</p>
                  <p className="text-sm text-muted-foreground font-body">Get notified about completed trades</p>
                </div>
                <Switch
                  data-testid="trade-alerts-switch"
                  checked={settings.tradeAlerts}
                  onCheckedChange={(checked) => setSettings({ ...settings, tradeAlerts: checked })}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-body font-medium">Bot Status Alerts</p>
                  <p className="text-sm text-muted-foreground font-body">Receive alerts when bots start/stop</p>
                </div>
                <Switch
                  data-testid="bot-status-alerts-switch"
                  checked={settings.botStatusAlerts}
                  onCheckedChange={(checked) => setSettings({ ...settings, botStatusAlerts: checked })}
                />
              </div>
            </div>
          </Card>

          {/* Security Settings */}
          <Card className="bg-charcoal border border-white/10 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-sm bg-solana-green/10 border border-solana-green/30">
                <Shield className="w-5 h-5 text-solana-green" />
              </div>
              <h2 className="text-2xl font-heading font-bold text-white">Security</h2>
            </div>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-body font-medium">Two-Factor Authentication</p>
                  <p className="text-sm text-muted-foreground font-body">Add an extra layer of security</p>
                </div>
                <Switch
                  data-testid="2fa-switch"
                  checked={settings.twoFactorAuth}
                  onCheckedChange={(checked) => setSettings({ ...settings, twoFactorAuth: checked })}
                />
              </div>
            </div>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button 
              data-testid="save-settings-btn"
              onClick={handleSave}
              className="bg-solana-green text-black hover:shadow-neon-green font-mono font-bold uppercase px-8"
            >
              Save Changes
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Settings;
