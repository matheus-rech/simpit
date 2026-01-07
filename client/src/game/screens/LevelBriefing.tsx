import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Play, Target, Clock, AlertTriangle } from 'lucide-react';

const DIFFICULTY_COLORS = {
  'Beginner': 'text-green-400',
  'Intermediate': 'text-yellow-400',
  'Advanced': 'text-orange-400',
  'Expert': 'text-red-400'
};

export function LevelBriefing() {
  const { currentLevel, levels, startLevel, setGameState } = useNeuroSim();
  const level = levels.find(l => l.id === currentLevel);

  if (!level) return null;

  return (
    <div className="h-screen overflow-y-auto bg-gradient-to-b from-slate-900 via-[#0a0e27] to-slate-900 p-3">
      <div className="glass-panel p-4 rounded-xl max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setGameState('menu')}
            className="text-slate-400 hover:text-white h-8 w-8"
          >
            <ArrowLeft size={20} />
          </Button>
          <div>
            <span className="text-cyan-400 font-mono text-xs">
              Level {level.id.toString().padStart(2, '0')}
            </span>
            <h1 className="text-xl font-bold text-white">{level.title}</h1>
          </div>
        </div>

        <p className="text-slate-300 mb-3 text-sm leading-relaxed">
          {level.description}
        </p>

        <div className="flex items-center gap-3 mb-4">
          <span className={`text-xs px-2 py-0.5 rounded-full border ${DIFFICULTY_COLORS[level.difficulty]} border-current/30 bg-current/10`}>
            {level.difficulty}
          </span>
          <div className="flex items-center gap-1 text-slate-400 text-xs">
            <Clock size={14} />
            <span>Target: 2 min</span>
          </div>
        </div>

        <div className="mb-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-white mb-2">
            <Target size={16} className="text-cyan-400" />
            Objectives
          </h3>
          <div className="space-y-2">
            {level.objectives.map((objective) => (
              <div
                key={objective.id}
                className="flex items-start gap-2 p-2 rounded-lg bg-slate-800/50 border border-slate-700"
              >
                <div className="w-4 h-4 rounded-full border-2 border-cyan-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
                </div>
                <div>
                  <h4 className="font-medium text-white text-sm">{objective.title}</h4>
                  <p className="text-xs text-slate-400">{objective.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30 mb-4">
          <div className="flex items-start gap-2">
            <AlertTriangle size={16} className="text-yellow-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-yellow-400 text-sm">Safety Reminder</h4>
              <p className="text-xs text-slate-300">
                Avoid critical structures. Carotid artery injury ends the procedure.
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            onClick={startLevel}
            className="flex-1 h-10 text-sm bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 shadow-lg shadow-cyan-500/30"
          >
            <Play className="mr-2" size={18} />
            Begin Procedure
          </Button>
          <Button
            variant="outline"
            onClick={() => setGameState('menu')}
            className="h-10 text-sm border-slate-600 text-slate-300 hover:bg-slate-800"
          >
            Back
          </Button>
        </div>
      </div>
    </div>
  );
}
