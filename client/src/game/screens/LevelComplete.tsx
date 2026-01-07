import { useState } from 'react';
import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { Button } from '@/components/ui/button';
import { Trophy, Star, Clock, Target, AlertTriangle, ArrowRight, Home, RotateCcw, PlayCircle, Hand } from 'lucide-react';
import { ProcedureReplay } from '../components/ProcedureReplay';

const GRADE_COLORS = {
  'A': 'text-green-400',
  'B': 'text-blue-400',
  'C': 'text-yellow-400',
  'D': 'text-orange-400',
  'F': 'text-red-400'
};

const GRADE_MESSAGES = {
  'A': 'Outstanding performance! Surgical excellence.',
  'B': 'Good work. Minor areas for improvement.',
  'C': 'Satisfactory. Continue practicing.',
  'D': 'Needs improvement. Review the procedure.',
  'F': 'Failed. Critical errors were made.'
};

export function LevelComplete() {
  const { score, currentLevel, levels, setGameState, startLevel, selectLevel, replayFrames } = useNeuroSim();
  const level = levels.find(l => l.id === currentLevel);
  const nextLevel = levels.find(l => l.id === currentLevel + 1);
  const [showReplay, setShowReplay] = useState(false);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const completedObjectives = level?.objectives.filter(o => o.completed).length || 0;
  const totalObjectives = level?.objectives.length || 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="glass-panel p-8 rounded-2xl max-w-lg w-full animate-fade-in my-4">
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg shadow-yellow-500/30">
            <Trophy size={40} className="text-white" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">
            Level Complete!
          </h2>
          <p className="text-slate-400">
            {level?.title}
          </p>
        </div>

        <div className="text-center mb-8">
          <div className={`text-8xl font-bold ${GRADE_COLORS[score.grade]} mb-2`}>
            {score.grade}
          </div>
          <p className="text-slate-300">
            {GRADE_MESSAGES[score.grade]}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
              <Clock size={16} />
              <span>Time</span>
            </div>
            <div className="text-2xl font-bold text-white">
              {formatTime(score.timeElapsed)}
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
              <Star size={16} />
              <span>Efficiency</span>
            </div>
            <div className="text-2xl font-bold text-cyan-400">
              {Math.round(score.efficiency)}%
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
              <Target size={16} />
              <span>Objectives</span>
            </div>
            <div className="text-2xl font-bold text-white">
              {completedObjectives}/{totalObjectives}
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
              <AlertTriangle size={16} />
              <span>Collisions</span>
            </div>
            <div className={`text-2xl font-bold ${score.collisions === 0 ? 'text-green-400' : 'text-orange-400'}`}>
              {score.collisions}
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700 col-span-2">
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
              <Hand size={16} />
              <span>Hand Steadiness</span>
            </div>
            <div className="flex items-center justify-between">
              <div className={`text-2xl font-bold ${score.steadiness >= 80 ? 'text-green-400' : score.steadiness >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                {Math.round(score.steadiness)}%
              </div>
              <div className="text-sm text-slate-400">
                {score.steadiness >= 80 ? 'Excellent control' : score.steadiness >= 50 ? 'Moderate tremor' : 'Excessive movement'}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {nextLevel && nextLevel.unlocked && (
            <Button
              onClick={() => selectLevel(nextLevel.id)}
              className="w-full h-14 text-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 shadow-lg shadow-cyan-500/30"
            >
              <ArrowRight className="mr-2" size={24} />
              Next Level: {nextLevel.title}
            </Button>
          )}

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={startLevel}
              className="flex-1 h-12 border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <RotateCcw className="mr-2" size={20} />
              Retry
            </Button>

            {replayFrames.length > 0 && (
              <Button
                variant="outline"
                onClick={() => setShowReplay(true)}
                className="flex-1 h-12 border-cyan-600 text-cyan-300 hover:bg-cyan-800/30 hover:text-white"
              >
                <PlayCircle className="mr-2" size={20} />
                Review
              </Button>
            )}
          </div>

          <Button
            variant="ghost"
            onClick={() => setGameState('menu')}
            className="w-full h-12 text-slate-400 hover:text-white hover:bg-slate-800/50"
          >
            <Home className="mr-2" size={20} />
            Back to Menu
          </Button>
        </div>
      </div>
      
      {showReplay && <ProcedureReplay onClose={() => setShowReplay(false)} />}
    </div>
  );
}
