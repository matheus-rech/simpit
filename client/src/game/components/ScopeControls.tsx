import { useState, useEffect } from 'react';
import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { Progress } from '@/components/ui/progress';
import { Hand, Crosshair, Move, Radio, Bandage } from 'lucide-react';

const SCOPE_ANGLES = [0, 30, 45, 70];

export function ScopeControls() {
  const { scopeAngle, setScopeAngle, endoscopeState, handConfidence, markDopplerUsed, applyHemostasis, isBleedingActive: checkBleedingActive, vitals, currentLevel } = useNeuroSim();
  const [dopplerActive, setDopplerActive] = useState(false);
  const [hemostasisApplied, setHemostasisApplied] = useState(false);
  
  const hasBloodLoss = vitals.bloodLoss > 50;
  const metricsBleedingActive = checkBleedingActive();
  const showBleedingUI = hasBloodLoss || metricsBleedingActive;
  const depth = endoscopeState.insertionDepth;
  const maxDepth = 12;

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-400';
    if (confidence >= 0.6) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getConfidenceLabel = (confidence: number) => {
    if (confidence >= 0.8) return 'Excellent';
    if (confidence >= 0.6) return 'Good';
    if (confidence >= 0.4) return 'Fair';
    return 'Poor';
  };

  return (
    <div className="glass-panel p-4 rounded-xl space-y-4">
      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
        Scope Controls
      </h3>

      <div>
        <div className="flex justify-between text-xs text-slate-400 mb-2">
          <span>Scope Angle</span>
          <span>{scopeAngle}°</span>
        </div>
        <div className="flex gap-2">
          {SCOPE_ANGLES.map((angle) => (
            <button
              key={angle}
              onClick={() => setScopeAngle(angle)}
              className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                scopeAngle === angle
                  ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/30'
                  : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
              }`}
            >
              {angle}°
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex justify-between text-xs text-slate-400 mb-2">
          <span>Insertion Depth</span>
          <span>{depth.toFixed(1)} cm</span>
        </div>
        <div className="relative">
          <Progress value={(depth / maxDepth) * 100} className="h-3 bg-slate-700" />
          <div className="flex justify-between text-xs text-slate-500 mt-1">
            <span>0 cm</span>
            <span className="text-cyan-400">Target: 9 cm</span>
            <span>{maxDepth} cm</span>
          </div>
        </div>
      </div>

      <div>
        <div className="flex justify-between text-xs text-slate-400 mb-2">
          <span>Hand Tracking</span>
          <span className={getConfidenceColor(handConfidence)}>
            {getConfidenceLabel(handConfidence)}
          </span>
        </div>
        <Progress 
          value={handConfidence * 100} 
          className="h-2 bg-slate-700"
        />
      </div>

      <div className="space-y-3">
        <div>
          <div className="flex justify-between text-xs text-slate-400 mb-2">
            <span>Micro-Doppler</span>
            <span className={dopplerActive ? 'text-cyan-400' : 'text-slate-500'}>
              {dopplerActive ? 'Active' : 'Standby'}
            </span>
          </div>
          <button
            onClick={() => {
              setDopplerActive(true);
              markDopplerUsed();
              setTimeout(() => setDopplerActive(false), 3000);
            }}
            className={`w-full py-2 px-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
              dopplerActive
                ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/30 animate-pulse'
                : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600/50'
            }`}
          >
            <Radio size={16} />
            {dopplerActive ? 'Scanning ICA...' : 'Activate Doppler'}
          </button>
        </div>

        {(showBleedingUI || currentLevel >= 3) && (
          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-2">
              <span>Hemostasis</span>
              <span className={hemostasisApplied ? 'text-green-400' : metricsBleedingActive ? 'text-red-400 animate-pulse' : hasBloodLoss ? 'text-yellow-400' : 'text-slate-500'}>
                {hemostasisApplied ? 'Applied' : metricsBleedingActive ? 'ACTIVE BLEED' : hasBloodLoss ? 'Blood Loss Detected' : 'Standby'}
              </span>
            </div>
            <button
              onClick={() => {
                const resolved = applyHemostasis();
                if (resolved || metricsBleedingActive) {
                  setHemostasisApplied(true);
                  setTimeout(() => setHemostasisApplied(false), 5000);
                }
              }}
              disabled={hemostasisApplied || (!metricsBleedingActive && !hasBloodLoss)}
              className={`w-full py-2 px-3 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                hemostasisApplied
                  ? 'bg-green-600 text-white shadow-lg shadow-green-500/30'
                  : metricsBleedingActive
                    ? 'bg-red-600 text-white shadow-lg shadow-red-500/30 animate-pulse hover:bg-red-700'
                    : hasBloodLoss
                      ? 'bg-yellow-600 text-white shadow-lg shadow-yellow-500/30 hover:bg-yellow-700'
                      : 'bg-slate-700/50 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Bandage size={16} />
              {hemostasisApplied ? 'Packing Applied' : metricsBleedingActive ? 'Apply Packing NOW' : hasBloodLoss ? 'Apply Packing' : 'No Active Bleed'}
            </button>
            <div className="text-xs text-slate-500 mt-1 text-center">
              {metricsBleedingActive ? 'Apply immediately to control bleeding - timer running!' : hasBloodLoss ? 'Control bleeding to minimize blood loss' : 'Use for venous or arterial bleeding'}
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-around pt-2 border-t border-slate-700">
        <div className="flex flex-col items-center text-xs text-slate-400">
          <Hand size={18} className="mb-1 text-cyan-400" />
          <span>Pinch</span>
        </div>
        <div className="flex flex-col items-center text-xs text-slate-400">
          <Crosshair size={18} className="mb-1 text-cyan-400" />
          <span>Point</span>
        </div>
        <div className="flex flex-col items-center text-xs text-slate-400">
          <Move size={18} className="mb-1 text-cyan-400" />
          <span>Move</span>
        </div>
      </div>
    </div>
  );
}
