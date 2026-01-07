import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { GestureRecognizer, SurgicalInstrument } from '@/engine/GestureRecognizer';
import { useMemo } from 'react';

const gestureRecognizer = new GestureRecognizer();

const INSTRUMENT_CONFIG: Record<SurgicalInstrument, { 
  name: string; 
  icon: string; 
  color: string; 
  gesture: string;
  description: string;
}> = {
  endoscope: {
    name: 'Endoscope',
    icon: '🔬',
    color: '#00ffff',
    gesture: 'Neutral',
    description: 'Camera navigation'
  },
  doppler: {
    name: 'Micro-Doppler',
    icon: '📡',
    color: '#ff6b6b',
    gesture: 'Point ☝️',
    description: 'Vascular detection'
  },
  suction: {
    name: 'Suction',
    icon: '💨',
    color: '#4ecdc4',
    gesture: 'Open Palm 🖐️',
    description: 'Fluid aspiration'
  },
  bipolar: {
    name: 'Bipolar',
    icon: '⚡',
    color: '#ffd93d',
    gesture: 'Fist ✊',
    description: 'Cauterization'
  },
  scissors: {
    name: 'Micro-Scissors',
    icon: '✂️',
    color: '#c7f464',
    gesture: 'Two-Finger Pinch ✌️',
    description: 'Tissue cutting'
  },
  dissector: {
    name: 'Dissector',
    icon: '🔧',
    color: '#a29bfe',
    gesture: 'Pinch 🤏',
    description: 'Blunt dissection'
  },
  drill: {
    name: 'Bone Drill',
    icon: '🔩',
    color: '#ff9f43',
    gesture: 'F7 Key',
    description: 'Bone removal (L2)'
  }
};

export function InstrumentIndicator() {
  const { currentInstrument, currentGesture, pinchStrength, currentLevel } = useNeuroSim();
  
  const config = INSTRUMENT_CONFIG[currentInstrument];
  
  const forceBarWidth = useMemo(() => {
    if (currentInstrument === 'scissors' || currentInstrument === 'dissector') {
      return `${pinchStrength * 100}%`;
    }
    return '0%';
  }, [currentInstrument, pinchStrength]);

  const showForceBar = currentInstrument === 'scissors' || currentInstrument === 'dissector';

  return (
    <div className="glass-panel rounded-xl p-3 min-w-[200px]">
      <div className="flex items-center gap-3 mb-2">
        <div 
          className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
          style={{ 
            backgroundColor: `${config.color}20`,
            border: `2px solid ${config.color}`,
            boxShadow: `0 0 15px ${config.color}40`
          }}
        >
          {config.icon}
        </div>
        
        <div className="flex-1">
          <div 
            className="font-bold text-sm"
            style={{ color: config.color }}
          >
            {config.name}
          </div>
          <div className="text-xs text-slate-400">
            {config.description}
          </div>
        </div>
      </div>
      
      <div className="text-xs text-slate-500 flex items-center justify-between">
        <span>Gesture: {config.gesture}</span>
        {currentGesture !== 'none' && (
          <span className="text-green-400">Active</span>
        )}
      </div>
      
      {showForceBar && (
        <div className="mt-2">
          <div className="flex justify-between text-xs text-slate-400 mb-1">
            <span>Force Applied</span>
            <span>{Math.round(pinchStrength * 100)}%</span>
          </div>
          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full transition-all duration-100 rounded-full"
              style={{ 
                width: forceBarWidth,
                backgroundColor: config.color,
                boxShadow: pinchStrength > 0.5 ? `0 0 8px ${config.color}` : 'none'
              }}
            />
          </div>
        </div>
      )}
      
      <div className="mt-3 pt-2 border-t border-slate-700">
        <div className="text-xs text-slate-500 mb-2">Quick Switch</div>
        <div className="flex gap-1 flex-wrap">
          {Object.entries(INSTRUMENT_CONFIG)
            .filter(([key]) => key !== 'drill' || currentLevel === 2)
            .map(([key, val]) => (
            <button
              key={key}
              onClick={() => useNeuroSim.getState().setInstrument(key as SurgicalInstrument)}
              className={`px-2 py-1 rounded text-xs transition-all ${
                currentInstrument === key 
                  ? 'bg-slate-600'
                  : 'bg-slate-800 hover:bg-slate-700'
              }`}
              style={{ 
                borderColor: currentInstrument === key ? val.color : 'transparent',
                borderWidth: '1px',
                boxShadow: currentInstrument === key ? `0 0 6px ${val.color}40` : 'none'
              }}
              title={`${val.gesture}`}
            >
              {val.icon}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CompactInstrumentIndicator() {
  const { currentInstrument, pinchStrength } = useNeuroSim();
  const config = INSTRUMENT_CONFIG[currentInstrument];
  const showForce = currentInstrument === 'scissors' || currentInstrument === 'dissector';

  return (
    <div 
      className="flex items-center gap-2 px-3 py-2 rounded-lg glass-panel"
      style={{ borderLeft: `3px solid ${config.color}` }}
    >
      <span className="text-lg">{config.icon}</span>
      <span className="text-sm font-medium" style={{ color: config.color }}>
        {config.name}
      </span>
      {showForce && pinchStrength > 0 && (
        <div className="w-12 h-1.5 bg-slate-700 rounded-full overflow-hidden">
          <div 
            className="h-full rounded-full"
            style={{ 
              width: `${pinchStrength * 100}%`,
              backgroundColor: config.color 
            }}
          />
        </div>
      )}
    </div>
  );
}
