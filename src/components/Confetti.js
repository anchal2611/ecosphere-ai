// Confetti Component for EcoSphere AI
'use client';

import { useEffect } from 'react';
import { useAppState } from '../context/AppState';

export default function Confetti() {
  const { triggerConfettiEvent } = useAppState();

  useEffect(() => {
    if (triggerConfettiEvent) {
      // Dynamic import to prevent SSR build issues
      import('canvas-confetti').then((confettiModule) => {
        const confetti = confettiModule.default;
        
        const duration = 1.5 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

        function randomInRange(min, max) {
          return Math.random() * (max - min) + min;
        }

        const interval = setInterval(function() {
          const timeLeft = animationEnd - Date.now();

          if (timeLeft <= 0) {
            return clearInterval(interval);
          }

          const particleCount = 40 * (timeLeft / duration);
          
          // Spray from left and right edges
          confetti({
            ...defaults,
            particleCount,
            colors: ['#10b981', '#0ea5e9', '#0d9488', '#34d399', '#67e8f9'],
            origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
          });
          confetti({
            ...defaults,
            particleCount,
            colors: ['#10b981', '#0ea5e9', '#0d9488', '#34d399', '#67e8f9'],
            origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
          });
        }, 200);

        return () => clearInterval(interval);
      });
    }
  }, [triggerConfettiEvent]);

  return null;
}
