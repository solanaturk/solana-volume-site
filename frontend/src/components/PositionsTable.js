import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

export const PositionsTable = ({ positions, onSell, language }) => {
  if (positions.length === 0) {
    return (
      <Card className="bg-charcoal border border-white/10 p-8 text-center">
        <DollarSign className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
        <p className="text-muted-foreground font-body">
          {language === 'en' ? 'No active positions' : 'Aktif pozisyon yok'}
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {positions.map((position, idx) => {
        const isProfitable = position.profit_loss_sol > 0;
        const targetReached = position.profit_loss_percent >= (position.target_multiplier - 1) * 100;
        
        return (
          <Card
            key={position.id}
            data-testid={`position-${idx}`}
            className={`bg-charcoal border p-4 ${targetReached ? 'border-solana-green shadow-neon-green' : 'border-white/10'}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-heading font-bold text-white">{position.token_symbol}</span>
                  <span className="text-xs font-mono text-muted-foreground">
                    {position.token_address.slice(0, 4)}...{position.token_address.slice(-4)}
                  </span>
                  {targetReached && (
                    <Badge className="bg-solana-green/20 text-solana-green border-solana-green/30 animate-pulse text-xs">
                      {language === 'en' ? 'TARGET HIT!' : 'HEDEF!'}
                    </Badge>
                  )}
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground font-mono">
                      {language === 'en' ? 'Bought' : 'Alım'}
                    </p>
                    <p className="font-mono font-bold text-white">{position.buy_amount_sol.toFixed(4)} SOL</p>
                  </div>
                  
                  <div>
                    <p className="text-xs text-muted-foreground font-mono">
                      {language === 'en' ? 'Current' : 'Güncel'}
                    </p>
                    <p className="font-mono font-bold text-white">
                      {(position.tokens_received * position.current_price_sol).toFixed(4)} SOL
                    </p>
                  </div>
                  
                  <div>
                    <p className="text-xs text-muted-foreground font-mono">P/L</p>
                    <div className="flex items-center gap-1">
                      {isProfitable ? (
                        <TrendingUp className="w-3 h-3 text-solana-green" />
                      ) : (
                        <TrendingDown className="w-3 h-3 text-red-500" />
                      )}
                      <span className={`font-mono font-bold ${isProfitable ? 'text-solana-green' : 'text-red-500'}`}>
                        {isProfitable ? '+' : ''}{position.profit_loss_sol.toFixed(4)} SOL
                      </span>
                    </div>
                    <p className={`text-xs font-mono ${isProfitable ? 'text-solana-green' : 'text-red-500'}`}>
                      {isProfitable ? '+' : ''}{position.profit_loss_percent.toFixed(1)}%
                    </p>
                  </div>
                  
                  <div>
                    <p className="text-xs text-muted-foreground font-mono">
                      {language === 'en' ? 'Target' : 'Hedef'}
                    </p>
                    <p className="font-heading font-bold text-solana-purple">{position.target_multiplier}x</p>
                  </div>
                </div>
              </div>
              
              <Button
                data-testid={`sell-btn-${idx}`}
                size="sm"
                onClick={() => onSell(position)}
                className="bg-solana-green text-black hover:shadow-neon-green font-mono font-bold uppercase ml-4"
              >
                {language === 'en' ? 'Sell' : 'Sat'}
              </Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
};
