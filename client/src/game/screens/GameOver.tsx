import { useNeuroSim } from '@/lib/stores/useNeuroSim';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Clock, Target, RotateCcw, Home, BookOpen } from 'lucide-react';

const LEARNING_POINTS = [
  'Always maintain slow, controlled movements near critical structures.',
  'The carotid arteries are lateral to the sella turcica - never approach from the sides.',
  'Use the 30° endoscope to identify the sphenoid ostium before advancing.',
  'If you encounter unexpected bleeding, immediately retract and reassess.',
  'Anatomical landmarks should be confirmed at each stage of the approach.',
  'The optic nerves are superolateral - protect them during resection.',
  'ICG fluorescence can help identify residual tumor and vascular structures.'
];

export function GameOver() {
  const { score, currentLevel, levels, setGameState, startLevel } = useNeuroSim();
  const level = levels.find(l => l.id === currentLevel);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const randomLearningPoints = LEARNING_POINTS
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="glass-panel p-8 rounded-2xl max-w-lg w-full animate-fade-in my-4">
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center shadow-lg shadow-red-500/30 animate-pulse">
            <AlertTriangle size={40} className="text-white" />
          </div>
          <h2 className="text-3xl font-bold text-red-400 mb-2">
            Procedure Terminated
          </h2>
          <p className="text-slate-400">
            {level?.title} - Critical Error
          </p>
        </div>

        <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 mb-6">
          <h3 className="text-red-400 font-semibold mb-2">What Happened:</h3>
          <p className="text-slate-300 text-sm">
            {score.fatalCollisions > 0 
              ? 'A critical anatomical structure was injured, resulting in catastrophic hemorrhage. The procedure had to be immediately aborted.'
              : 'Multiple complications accumulated, making it unsafe to continue the procedure.'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
              <Clock size={16} />
              <span>Time Elapsed</span>
            </div>
            <div className="text-xl font-bold text-white">
              {formatTime(score.timeElapsed)}
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
            <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
              <Target size={16} />
              <span>Total Collisions</span>
            </div>
            <div className="text-xl font-bold text-red-400">
              {score.collisions}
            </div>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <BookOpen size={18} className="text-cyan-400" />
            <h3 className="font-semibold text-white">Learning Points</h3>
          </div>
          <ul className="space-y-2">
            {randomLearningPoints.map((point, index) => (
              <li 
                key={index}
                className="flex items-start gap-2 text-sm text-slate-300"
              >
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center flex-shrink-0 text-xs">
                  {index + 1}
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <Button
            onClick={startLevel}
            className="w-full h-14 text-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 shadow-lg shadow-cyan-500/30"
          >
            <RotateCcw className="mr-2" size={24} />
            Try Again
          </Button>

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
    </div>
  );
}
