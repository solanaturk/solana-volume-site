import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { useState, useEffect } from 'react';
import { LAMPORTS_PER_SOL } from '@solana/web3.js';
import { Wallet } from 'lucide-react';

export const WalletBalance = () => {
  const { publicKey } = useWallet();
  const { connection } = useConnection();
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (publicKey) {
      fetchBalance();
      const interval = setInterval(fetchBalance, 10000);
      return () => clearInterval(interval);
    }
  }, [publicKey]);

  const fetchBalance = async () => {
    if (!publicKey) return;
    try {
      const balance = await connection.getBalance(publicKey);
      setBalance(balance / LAMPORTS_PER_SOL);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching balance:', error);
      setLoading(false);
    }
  };

  if (!publicKey) return null;

  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-charcoal border border-solana-green/30 rounded-lg">
      <Wallet className="w-4 h-4 text-solana-green" />
      <div className="flex flex-col">
        <span className="text-xs text-muted-foreground font-mono">Balance</span>
        <span className="text-sm font-heading font-bold text-solana-green">
          {loading ? '...' : `${balance.toFixed(4)} SOL`}
        </span>
      </div>
    </div>
  );
};
