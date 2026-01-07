import { useEffect, useCallback } from 'react';
import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { Vector3D } from '@/engine/Vector3D';
import { SurgicalInstrument } from '@/engine/GestureRecognizer';

const INSTRUMENT_KEYS: Record<string, SurgicalInstrument> = {
  'f1': 'endoscope',
  'f2': 'doppler',
  'f3': 'suction',
  'f4': 'bipolar',
  'f5': 'scissors',
  'f6': 'dissector',
  'f7': 'drill'
};

export function KeyboardGameControls() {
  const { gameState, currentLevel, updateEndoscope, setScopeAngle, setInstrument } = useNeuroSim();

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (gameState !== 'playing') return;

    const moveSpeed = 0.05;
    const depthSpeed = 0.02;
    
    let dx = 0, dy = 0, dz = 0;

    switch (e.key.toLowerCase()) {
      case 'w':
      case 'arrowup':
        dy = moveSpeed;
        break;
      case 's':
      case 'arrowdown':
        dy = -moveSpeed;
        break;
      case 'a':
      case 'arrowleft':
        dx = -moveSpeed;
        break;
      case 'd':
      case 'arrowright':
        dx = moveSpeed;
        break;
      case 'q':
        dz = depthSpeed;
        break;
      case 'e':
        dz = -depthSpeed;
        break;
      case '1':
        setScopeAngle(0);
        return;
      case '2':
        setScopeAngle(30);
        return;
      case '3':
        setScopeAngle(45);
        return;
      case '4':
        setScopeAngle(70);
        return;
      default:
        break;
    }

    const keyLower = e.key.toLowerCase();
    if (INSTRUMENT_KEYS[keyLower]) {
      const instrument = INSTRUMENT_KEYS[keyLower];
      if (instrument === 'drill' && currentLevel !== 2) {
        return;
      }
      e.preventDefault();
      setInstrument(instrument);
      return;
    }

    if (dx === 0 && dy === 0 && dz === 0) return;

    const currentState = useNeuroSim.getState().endoscopeState;
    const newPosition = new Vector3D(
      currentState.tipPosition.x + dx,
      currentState.tipPosition.y + dy,
      currentState.tipPosition.z
    );

    const handInput = {
      position: newPosition,
      rotation: 0,
      pinchDistance: 0.5 - dz,
      confidence: 0.9
    };

    updateEndoscope(handInput);
  }, [gameState, currentLevel, updateEndoscope, setScopeAngle, setInstrument]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return null;
}

export function ControlsHelp() {
  return (
    <div className="glass-panel p-4 rounded-xl">
      <h3 className="text-sm font-semibold text-slate-300 mb-3 uppercase tracking-wider">
        Keyboard Controls
      </h3>
      <div className="text-xs text-slate-400 space-y-2">
        <div className="flex justify-between">
          <span>Move Up/Down/Left/Right</span>
          <span className="text-cyan-400">W/A/S/D or Arrows</span>
        </div>
        <div className="flex justify-between">
          <span>Advance/Retract Scope</span>
          <span className="text-cyan-400">Q/E</span>
        </div>
        <div className="flex justify-between">
          <span>Scope Angles</span>
          <span className="text-cyan-400">1/2/3/4</span>
        </div>
        <div className="flex justify-between">
          <span>Pause</span>
          <span className="text-cyan-400">ESC</span>
        </div>
        <div className="border-t border-slate-700 my-2 pt-2">
          <div className="text-slate-300 font-medium mb-1">Instruments</div>
        </div>
        <div className="flex justify-between">
          <span>Endoscope</span>
          <span className="text-cyan-400">F1</span>
        </div>
        <div className="flex justify-between">
          <span>Doppler</span>
          <span className="text-red-400">F2</span>
        </div>
        <div className="flex justify-between">
          <span>Suction</span>
          <span className="text-teal-400">F3</span>
        </div>
        <div className="flex justify-between">
          <span>Bipolar</span>
          <span className="text-yellow-400">F4</span>
        </div>
        <div className="flex justify-between">
          <span>Scissors</span>
          <span className="text-lime-400">F5</span>
        </div>
        <div className="flex justify-between">
          <span>Dissector</span>
          <span className="text-purple-400">F6</span>
        </div>
        <div className="flex justify-between">
          <span>Drill (L2)</span>
          <span className="text-orange-400">F7</span>
        </div>
      </div>
    </div>
  );
}
