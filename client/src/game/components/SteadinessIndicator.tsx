import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { Hand, AlertTriangle } from 'lucide-react';

export function SteadinessIndicator() {
  const { tremorData, score } = useNeuroSim();
  
  const getColor = (steadiness: number) => {
    if (steadiness >= 80) return 'text-green-400';
    if (steadiness >= 50) return 'text-yellow-400';
    return 'text-red-400';
  };
  
  const getBarColor = (steadiness: number) => {
    if (steadiness >= 80) return 'bg-green-500';
    if (steadiness >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  };
  
  const getStatusText = (steadiness: number) => {
    if (steadiness >= 90) return 'Excellent';
    if (steadiness >= 75) return 'Good';
    if (steadiness >= 50) return 'Moderate';
    if (steadiness >= 25) return 'Poor';
    return 'Excessive Tremor';
  };

  return (
    <div className="glass-panel p-4 rounded-xl">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
          <Hand size={16} />
          Hand Steadiness
        </h3>
        {tremorData.isExcessive && (
          <div className="flex items-center gap-1 text-red-400 text-xs animate-pulse">
            <AlertTriangle size={14} />
            <span>Tremor</span>
          </div>
        )}
      </div>
      
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className={`text-2xl font-bold ${getColor(score.steadiness)}`}>
            {Math.round(score.steadiness)}%
          </span>
          <span className={`text-sm ${getColor(score.steadiness)}`}>
            {getStatusText(score.steadiness)}
          </span>
        </div>
        
        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
          <div 
            className={`h-full transition-all duration-300 ${getBarColor(score.steadiness)}`}
            style={{ width: `${score.steadiness}%` }}
          />
        </div>
        
        <div className="text-xs text-slate-500">
          Economy of motion is critical near the cavernous sinus
        </div>
      </div>
    </div>
  );
}
