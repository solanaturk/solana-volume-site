import { useEffect, useRef } from 'react';

export const CandleChart = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    let candles = [];
    let animationPhase = 'sideways'; // sideways or explosion
    let phaseTimer = 0;
    let basePrice = 150;
    let candleIndex = 0;

    const generateCandle = (phase) => {
      const x = candleIndex * 15;
      
      if (phase === 'sideways') {
        // Small movements, mixed red/green
        const change = (Math.random() - 0.5) * 10; // Small changes
        const open = basePrice;
        const close = basePrice + change;
        const high = Math.max(open, close) + Math.random() * 3;
        const low = Math.min(open, close) - Math.random() * 3;
        basePrice = close;
        
        return { open, close, high, low, x, isGreen: close > open };
      } else {
        // Explosive upward movement - big green candles
        const change = Math.random() * 30 + 20; // Big upward moves
        const open = basePrice;
        const close = basePrice + change;
        const high = close + Math.random() * 5;
        const low = open - Math.random() * 2;
        basePrice = close;
        
        return { open, close, high, low, x, isGreen: true };
      }
    };

    // Initialize with sideways candles
    for (let i = 0; i < 35; i++) {
      candleIndex = i;
      candles.push(generateCandle('sideways'));
    }

    let animationFrame;

    const drawCandle = (candle, offsetX) => {
      const x = candle.x - offsetX;
      if (x < -20 || x > width) return;
      
      // Scale to fit canvas
      const minPrice = Math.min(...candles.map(c => c.low));
      const maxPrice = Math.max(...candles.map(c => c.high));
      const priceRange = maxPrice - minPrice;
      const scale = (height - 100) / priceRange;
      const bottom = height - 50;
      
      const openY = bottom - ((candle.open - minPrice) * scale);
      const closeY = bottom - ((candle.close - minPrice) * scale);
      const highY = bottom - ((candle.high - minPrice) * scale);
      const lowY = bottom - ((candle.low - minPrice) * scale);
      
      // Draw wick
      ctx.strokeStyle = candle.isGreen ? 'rgba(34, 197, 94, 0.8)' : 'rgba(239, 68, 68, 0.8)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 6, highY);
      ctx.lineTo(x + 6, lowY);
      ctx.stroke();
      
      // Draw body
      const bodyHeight = Math.abs(closeY - openY) || 2;
      ctx.fillStyle = candle.isGreen 
        ? 'rgba(34, 197, 94, 0.9)' 
        : 'rgba(239, 68, 68, 0.9)';
      ctx.fillRect(x + 2, Math.min(openY, closeY), 9, bodyHeight);
      
      // Glow for big green candles
      if (candle.isGreen && bodyHeight > 20) {
        ctx.shadowColor = '#22c55e';
        ctx.shadowBlur = 15;
        ctx.fillStyle = 'rgba(34, 197, 94, 0.4)';
        ctx.fillRect(x, Math.min(openY, closeY) - 2, 13, bodyHeight + 4);
        ctx.shadowBlur = 0;
      }
    };

    let offset = 0;
    let frameCount = 0;

    const animate = () => {
      frameCount++;
      
      // Clear with fade effect
      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.fillRect(0, 0, width, height);
      
      // Phase management
      phaseTimer++;
      
      if (animationPhase === 'sideways' && phaseTimer > 180) {
        // Switch to explosion after 3 seconds
        animationPhase = 'explosion';
        phaseTimer = 0;
      } else if (animationPhase === 'explosion' && phaseTimer > 120) {
        // Reset after explosion
        animationPhase = 'sideways';
        phaseTimer = 0;
        candles = [];
        candleIndex = 0;
        basePrice = 150;
        
        // Regenerate sideways candles
        for (let i = 0; i < 35; i++) {
          candleIndex = i;
          candles.push(generateCandle('sideways'));
        }
        offset = 0;
      }
      
      // Move chart left slowly
      if (animationPhase === 'sideways') {
        offset += 0.3;
      } else {
        offset += 0.8; // Faster during explosion
      }
      
      // Add new candle
      if (offset > 15) {
        offset = 0;
        candleIndex++;
        candles.push(generateCandle(animationPhase));
        
        // Remove old candles
        if (candles.length > 50) {
          candles.shift();
          candles.forEach(c => c.x -= 15);
          candleIndex--;
        }
      }
      
      // Draw grid
      ctx.strokeStyle = 'rgba(228, 158, 0, 0.08)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 5; i++) {
        const y = (height / 5) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      
      // Draw all candles
      candles.forEach(candle => drawCandle(candle, offset));
      
      // Draw performance indicator
      if (animationPhase === 'explosion') {
        const gain = Math.min(400, ((basePrice - 150) / 150) * 100);
        ctx.fillStyle = '#22c55e';
        ctx.font = 'bold 32px "Unbounded"';
        ctx.textAlign = 'right';
        ctx.fillText(`+${gain.toFixed(0)}%`, width - 20, height - 60);
        ctx.font = '14px "JetBrains Mono"';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.fillText('PUMPING', width - 20, height - 35);
      }
      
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
    <div className="relative w-full h-full flex items-center justify-center bg-black rounded-lg">
      <canvas
        ref={canvasRef}
        width={600}
        height={400}
        className="w-full h-full"
      />
    </div>
  );
};
