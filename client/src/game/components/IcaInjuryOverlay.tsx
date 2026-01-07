import { useEffect, useState } from 'react';
import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { audioService } from '@/services/audioService';

export function IcaInjuryOverlay() {
  const { icaInjuryActive } = useNeuroSim();
  const [bloodDrops, setBloodDrops] = useState<Array<{ id: number; x: number; y: number; size: number; delay: number }>>([]);
  
  useEffect(() => {
    if (icaInjuryActive) {
      audioService.play('warning', 1.0);
      
      const drops = Array.from({ length: 30 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: 10 + Math.random() * 40,
        delay: Math.random() * 0.5
      }));
      setBloodDrops(drops);
    } else {
      setBloodDrops([]);
    }
  }, [icaInjuryActive]);

  if (!icaInjuryActive) return null;

  return (
    <div className="fixed inset-0 z-50 pointer-events-none overflow-hidden">
      <div className="absolute inset-0 bg-red-900/60 animate-pulse" />
      
      <div 
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(circle at center, transparent 0%, rgba(139, 0, 0, 0.8) 100%)',
          animation: 'pulse 0.3s ease-in-out infinite alternate'
        }}
      />
      
      {bloodDrops.map((drop) => (
        <div
          key={drop.id}
          className="absolute rounded-full"
          style={{
            left: `${drop.x}%`,
            top: `${drop.y}%`,
            width: `${drop.size}px`,
            height: `${drop.size}px`,
            background: 'radial-gradient(circle at 30% 30%, #ff3333, #8b0000)',
            boxShadow: '0 4px 8px rgba(139, 0, 0, 0.5)',
            animation: `bloodDrip 1s ease-in ${drop.delay}s forwards`,
            opacity: 0
          }}
        />
      ))}
      
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center animate-bounce">
          <div className="text-6xl font-bold text-red-500 drop-shadow-[0_0_20px_rgba(255,0,0,0.8)] mb-4">
            CAROTID INJURY
          </div>
          <div className="text-2xl text-red-300">
            Catastrophic Hemorrhage - Abort Procedure
          </div>
        </div>
      </div>
      
      <div 
        className="absolute inset-0 border-8 border-red-600"
        style={{ animation: 'pulse 0.2s ease-in-out infinite alternate' }}
      />
      
      <style>{`
        @keyframes bloodDrip {
          0% {
            opacity: 0;
            transform: translateY(-20px) scale(0.5);
          }
          50% {
            opacity: 1;
            transform: translateY(50px) scale(1);
          }
          100% {
            opacity: 0.8;
            transform: translateY(150px) scale(1.2);
          }
        }
        
        @keyframes pulse {
          from { opacity: 0.6; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
