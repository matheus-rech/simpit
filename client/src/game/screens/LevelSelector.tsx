import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Lock, Star, CheckCircle2 } from 'lucide-react';

const DIFFICULTY_COLORS = {
  'Beginner': 'text-green-400 bg-green-500/10 border-green-500/30',
  'Intermediate': 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
  'Advanced': 'text-orange-400 bg-orange-500/10 border-orange-500/30',
  'Expert': 'text-red-400 bg-red-500/10 border-red-500/30'
};

export function LevelSelector() {
  const { levels, selectLevel, setGameState } = useNeuroSim();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-[#0a0e27] to-slate-900 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setGameState('menu')}
            className="text-slate-400 hover:text-white"
          >
            <ArrowLeft size={24} />
          </Button>
          <h1 className="text-3xl font-bold text-white">Select Level</h1>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {levels.map((level) => (
            <button
              key={level.id}
              onClick={() => level.unlocked && selectLevel(level.id)}
              disabled={!level.unlocked}
              className={`relative p-6 rounded-xl border text-left transition-all ${
                level.unlocked
                  ? 'glass-panel border-slate-700 hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/10 cursor-pointer'
                  : 'bg-slate-900/50 border-slate-800 cursor-not-allowed opacity-60'
              }`}
            >
              {!level.unlocked && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 rounded-xl">
                  <Lock size={32} className="text-slate-600" />
                </div>
              )}

              {level.completed && (
                <div className="absolute top-4 right-4">
                  <CheckCircle2 size={24} className="text-green-400" />
                </div>
              )}

              <div className="mb-3">
                <span className="text-2xl font-bold text-cyan-400">
                  {level.id.toString().padStart(2, '0')}
                </span>
              </div>

              <h3 className="text-lg font-semibold text-white mb-2">
                {level.title}
              </h3>

              <p className="text-sm text-slate-400 mb-4 line-clamp-2">
                {level.description}
              </p>

              <div className="flex items-center justify-between">
                <span className={`text-xs px-2 py-1 rounded border ${DIFFICULTY_COLORS[level.difficulty]}`}>
                  {level.difficulty}
                </span>

                {level.bestScore > 0 && (
                  <div className="flex items-center gap-1 text-yellow-400">
                    <Star size={14} fill="currentColor" />
                    <span className="text-xs font-medium">{level.bestScore}</span>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-slate-700">
                <p className="text-xs text-slate-500 mb-2">Objectives:</p>
                <ul className="space-y-1">
                  {level.objectives.slice(0, 3).map((obj) => (
                    <li key={obj.id} className="text-xs text-slate-400 flex items-center gap-2">
                      <span className="w-1 h-1 rounded-full bg-cyan-400" />
                      {obj.title}
                    </li>
                  ))}
                </ul>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
