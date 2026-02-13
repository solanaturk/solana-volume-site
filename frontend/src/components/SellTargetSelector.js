import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

export const SellTargetSelector = ({ value, onChange, language }) => {
  const targets = [
    { value: '1.5', label: '1.5x', desc: language === 'en' ? '+50% profit' : '%50 kar' },
    { value: '2', label: '2x', desc: language === 'en' ? '+100% profit' : '%100 kar' },
    { value: '3', label: '3x', desc: language === 'en' ? '+200% profit' : '%200 kar' },
    { value: '5', label: '5x', desc: language === 'en' ? '+400% profit' : '%400 kar' },
    { value: '10', label: '10x', desc: language === 'en' ? '+900% profit' : '%900 kar' },
  ];

  return (
    <div>
      <Label className="text-white font-mono uppercase text-sm">
        {language === 'en' ? 'Sell Target' : 'Satış Hedefi'}
      </Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger data-testid="sell-target-select" className="bg-black border-white/20 text-white font-mono">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {targets.map((target) => (
            <SelectItem key={target.value} value={target.value}>
              <div className="flex items-center gap-3">
                <span className="font-heading font-bold text-solana-green">{target.label}</span>
                <span className="text-xs text-muted-foreground">({target.desc})</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-xs text-muted-foreground mt-1 font-body">
        {language === 'en' 
          ? 'Automatically sell when profit target is reached' 
          : 'Kar hedefine ulaşıldığında otomatik sat'}
      </p>
    </div>
  );
};
