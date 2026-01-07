import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, Circle, Target } from 'lucide-react';

export function ObjectivePanel() {
  const { currentLevel, levels, score } = useNeuroSim();
  const level = levels.find(l => l.id === currentLevel);

  if (!level) return null;

  const completedCount = level.objectives.filter(o => o.completed).length;
  const totalProgress = (completedCount / level.objectives.length) * 100;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="glass-panel p-4 rounded-xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Target size={18} className="text-cyan-400" />
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
            Objectives
          </h3>
        </div>
        <div className="text-sm font-mono text-cyan-400">
          {formatTime(score.timeElapsed)}
        </div>
      </div>

      <div className="mb-4">
        <div className="flex justify-between text-xs text-slate-400 mb-1">
          <span>Overall Progress</span>
          <span>{completedCount}/{level.objectives.length}</span>
        </div>
        <Progress value={totalProgress} className="h-2 bg-slate-700" />
      </div>

      <div className="space-y-3">
        {level.objectives.map((objective) => (
          <div 
            key={objective.id}
            className={`p-3 rounded-lg border transition-all ${
              objective.completed
                ? 'bg-green-500/10 border-green-500/30'
                : 'bg-slate-800/50 border-slate-700'
            }`}
          >
            <div className="flex items-start gap-3">
              {objective.completed ? (
                <CheckCircle2 size={18} className="text-green-400 mt-0.5 flex-shrink-0" />
              ) : (
                <Circle size={18} className="text-slate-500 mt-0.5 flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className={`text-sm font-medium ${
                  objective.completed ? 'text-green-400' : 'text-slate-200'
                }`}>
                  {objective.title}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  {objective.description}
                </div>
                {!objective.completed && (
                  <div className="mt-2">
                    <Progress 
                      value={objective.progress} 
                      className="h-1 bg-slate-700"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
