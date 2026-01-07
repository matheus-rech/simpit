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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-900 via-[#0a0e27] to-slate-900 p-6">
      <div className="glass-panel p-8 rounded-2xl max-w-2xl w-full">
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setGameState('menu')}
            className="text-slate-400 hover:text-white"
          >
            <ArrowLeft size={24} />
          </Button>
          <div>
            <span className="text-cyan-400 font-mono text-sm">
              Level {level.id.toString().padStart(2, '0')}
            </span>
            <h1 className="text-3xl font-bold text-white">{level.title}</h1>
          </div>
        </div>

        <p className="text-slate-300 mb-6 text-lg leading-relaxed">
          {level.description}
        </p>

        <div className="flex items-center gap-4 mb-8">
          <span className={`text-sm px-3 py-1 rounded-full border ${DIFFICULTY_COLORS[level.difficulty]} border-current/30 bg-current/10`}>
            {level.difficulty}
          </span>
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <Clock size={16} />
            <span>Target: 2 minutes</span>
          </div>
        </div>

        <div className="mb-8">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-white mb-4">
            <Target size={20} className="text-cyan-400" />
            Objectives
          </h3>
          <div className="space-y-3">
            {level.objectives.map((objective) => (
              <div
                key={objective.id}
                className="flex items-start gap-3 p-4 rounded-lg bg-slate-800/50 border border-slate-700"
              >
                <div className="w-6 h-6 rounded-full border-2 border-cyan-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <div className="w-2 h-2 rounded-full bg-cyan-500" />
                </div>
                <div>
                  <h4 className="font-medium text-white">{objective.title}</h4>
                  <p className="text-sm text-slate-400">{objective.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/30 mb-8">
          <div className="flex items-start gap-3">
            <AlertTriangle size={20} className="text-yellow-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-yellow-400">Safety Reminder</h4>
              <p className="text-sm text-slate-300">
                Avoid contact with critical structures. Carotid artery injury is catastrophic and will end the procedure.
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <Button
            onClick={startLevel}
            className="flex-1 h-14 text-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 shadow-lg shadow-cyan-500/30"
          >
            <Play className="mr-2" size={24} />
            Begin Procedure
          </Button>
          <Button
            variant="outline"
            onClick={() => setGameState('menu')}
            className="border-slate-600 text-slate-300 hover:bg-slate-800"
          >
            Back to Menu
          </Button>
        </div>
      </div>
    </div>
  );
}
