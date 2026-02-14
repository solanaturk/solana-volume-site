import { useEffect, useRef } from 'react';

export const CandleChart = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Candle data (price movements)
    const candles = [];
    let basePrice = 100;
    
    // Generate initial candles
    for (let i = 0; i < 30; i++) {
      const trend = Math.random() > 0.3 ? 1 : -1; // 70% chance to go up
      const change = Math.random() * 15 * trend;
      const open = basePrice;
      const close = basePrice + change;
      const high = Math.max(open, close) + Math.random() * 5;
      const low = Math.min(open, close) - Math.random() * 3;
      
      candles.push({ open, close, high, low, x: i * 20 });
      basePrice = close;
    }

    let animationFrame;
    let offset = 0;

    const drawCandle = (candle, alpha = 1) => {
      const x = candle.x - offset;
      const isGreen = candle.close > candle.open;
      
      // Scale prices to fit canvas
      const scale = height / (Math.max(...candles.map(c => c.high)) * 1.2);
      const bottom = height - 50;
      
      const openY = bottom - (candle.open * scale);
      const closeY = bottom - (candle.close * scale);
      const highY = bottom - (candle.high * scale);
      const lowY = bottom - (candle.low * scale);
      
      // Draw wick (thin line)
      ctx.strokeStyle = `rgba(228, 158, 0, ${alpha * 0.6})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 5, highY);
      ctx.lineTo(x + 5, lowY);
      ctx.stroke();
      
      // Draw body (rectangle)
      ctx.fillStyle = isGreen 
        ? `rgba(228, 158, 0, ${alpha})` 
        : `rgba(100, 100, 100, ${alpha})`;
      ctx.fillRect(
        x, 
        Math.min(openY, closeY), 
        10, 
        Math.abs(closeY - openY) || 2
      );
      
      // Glow effect for green candles
      if (isGreen && alpha > 0.5) {
        ctx.shadowColor = '#E49E00';
        ctx.shadowBlur = 10;
        ctx.fillStyle = `rgba(228, 158, 0, ${alpha * 0.3})`;
        ctx.fillRect(
          x - 2, 
          Math.min(openY, closeY) - 2, 
          14, 
          Math.abs(closeY - openY) + 4
        );
        ctx.shadowBlur = 0;
      }
    };

    const animate = () => {
      // Clear canvas
      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.fillRect(0, 0, width, height);
      
      // Move candles left
      offset += 0.5;
      
      // Add new candle when needed
      if (offset > 20) {
        offset = 0;
        const lastCandle = candles[candles.length - 1];
        const trend = Math.random() > 0.25 ? 1 : -1; // 75% up
        const change = Math.random() * 20 * trend;
        const open = lastCandle.close;
        const close = open + change;
        const high = Math.max(open, close) + Math.random() * 8;
        const low = Math.min(open, close) - Math.random() * 3;
        
        candles.push({ 
          open, 
          close, 
          high, 
          low, 
          x: candles[candles.length - 1].x + 20 
        });
        
        // Remove old candles
        if (candles.length > 40) {
          candles.shift();
        }
      }
      
      // Draw all candles
      candles.forEach((candle, i) => {
        const alpha = Math.min(1, (candle.x - offset) / 100);
        if (candle.x - offset > -20 && candle.x - offset < width) {
          drawCandle(candle, alpha);
        }
      });
      
      // Draw grid lines
      ctx.strokeStyle = 'rgba(228, 158, 0, 0.1)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        const y = (height / 5) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      
      // Draw trend line
      ctx.strokeStyle = 'rgba(228, 158, 0, 0.3)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const scale = height / (Math.max(...candles.map(c => c.high)) * 1.2);
      const bottom = height - 50;
      
      candles.forEach((candle, i) => {
        const x = candle.x - offset;
        const y = bottom - (candle.close * scale);
        if (i === 0) {
          ctx.moveTo(x + 5, y);
        } else {
          ctx.lineTo(x + 5, y);
        }
      });
      ctx.stroke();
      
      animationFrame = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <canvas
        ref={canvasRef}
        width={600}
        height={400}
        className="w-full h-full"
        style={{ maxWidth: '600px', maxHeight: '400px' }}
      />
      <div className="absolute bottom-4 right-4 text-right">
        <div className="text-4xl font-heading font-bold text-brand-gold">
          +247%
        </div>
        <div className="text-sm font-mono text-muted-foreground">
          24h Performance
        </div>
      </div>
    </div>
  );
};
