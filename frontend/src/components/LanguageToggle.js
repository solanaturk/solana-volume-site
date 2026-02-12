import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { Globe } from 'lucide-react';

export const LanguageToggle = () => {
  const { language, toggleLanguage } = useLanguage();

  return (
    <Button
      data-testid="language-toggle"
      variant="ghost"
      size="sm"
      onClick={toggleLanguage}
      className="font-mono font-bold uppercase"
    >
      <Globe className="w-4 h-4 mr-2" />
      {language === 'en' ? '🇹🇷 TR' : '🇬🇧 EN'}
    </Button>
  );
};
